/* Visualisierungen Kapitel 3, Merkmalerkennung */
(function () {
  "use strict";
  const { M, fmt } = MV;

  /* ---------- Bildverarbeitung ---------- */
  const SOBEL = { x: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], y: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]] };
  const PREWITT = { x: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], y: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]] };

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);

  /** 3×3-Kernel auflegen wie OpenCV (Korrelation), Rand wird wiederholt. */
  function conv3(img, w, h, K) {
    const out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let s = 0;
        for (let j = -1; j <= 1; j++) {
          const yy = cl(y + j, 0, h - 1);
          for (let i = -1; i <= 1; i++) s += K[j + 1][i + 1] * img[yy * w + cl(x + i, 0, w - 1)];
        }
        out[y * w + x] = s;
      }
    }
    return out;
  }

  function gradient(img, w, h, K) {
    const gx = conv3(img, w, h, K.x), gy = conv3(img, w, h, K.y);
    const mag = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) mag[i] = Math.hypot(gx[i], gy[i]);
    return { gx, gy, mag };
  }

  function gaussKernel(sigma) {
    const r = Math.max(1, Math.ceil(3 * sigma));
    const k = [];
    let s = 0;
    for (let i = -r; i <= r; i++) { const v = Math.exp(-i * i / (2 * sigma * sigma)); k.push(v); s += v; }
    return k.map((v) => v / s);
  }

  function blur(img, w, h, sigma) {
    if (sigma <= 0) return Float32Array.from(img);
    const k = gaussKernel(sigma), r = (k.length - 1) / 2;
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0;
      for (let i = -r; i <= r; i++) s += k[i + r] * img[y * w + cl(x + i, 0, w - 1)];
      tmp[y * w + x] = s;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0;
      for (let i = -r; i <= r; i++) s += k[i + r] * tmp[cl(y + i, 0, h - 1) * w + x];
      out[y * w + x] = s;
    }
    return out;
  }

  /** Nachbar entlang der Gradientenrichtung, Winkel auf 0°, 45°, 90°, 135° gerundet (y nach unten). */
  function nmsDir(gx, gy) {
    let a = Math.atan2(gy, gx) * 180 / Math.PI;
    if (a < 0) a += 180;
    if (a < 22.5 || a >= 157.5) return [1, 0];
    if (a < 67.5) return [1, 1];
    if (a < 112.5) return [0, 1];
    return [-1, 1];
  }

  function nms(g, w, h) {
    const out = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, m = g.mag[i];
      if (m === 0) continue;
      const d = nmsDir(g.gx[i], g.gy[i]);
      const p = g.mag[i + d[1] * w + d[0]], q = g.mag[i - d[1] * w - d[0]];
      if (m > p && m >= q) out[i] = m;
    }
    return out;
  }

  /** 0 nichts, 1 schwach ohne Verbindung, 2 schwach mit Verbindung, 3 stark. */
  function hysteresis(n, w, h, lo, hi) {
    const lab = new Uint8Array(w * h);
    const stack = [];
    for (let i = 0; i < w * h; i++) {
      if (n[i] <= 0) continue;
      if (n[i] >= hi) { lab[i] = 3; stack.push(i); } else if (n[i] >= lo) lab[i] = 1;
    }
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i - x) / w;
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
        const xx = x + k, yy = y + j;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const q = yy * w + xx;
        if (lab[q] === 1) { lab[q] = 2; stack.push(q); }
      }
    }
    return lab;
  }

  /** Akkumulator im θ-r-Raum, θ in [0, π). */
  function houghLines(pts, nT, rMax, dr) {
    const nR = Math.round(2 * rMax / dr) + 1;
    const acc = new Uint16Array(nT * nR);
    pts.forEach((p) => {
      for (let t = 0; t < nT; t++) {
        const th = t * Math.PI / nT;
        const ri = Math.round((p.x * Math.cos(th) + p.y * Math.sin(th) + rMax) / dr);
        if (ri >= 0 && ri < nR) acc[t * nR + ri]++;
      }
    });
    return { acc, nT, nR, rMax, dr };
  }

  function houghPeaks(H, thr) {
    const out = [];
    for (let t = 0; t < H.nT; t++) for (let r = 0; r < H.nR; r++) {
      const v = H.acc[t * H.nR + r];
      if (v < thr) continue;
      let best = true;
      for (let a = -4; a <= 4 && best; a++) for (let b = -3; b <= 3; b++) {
        const tt = t + a, rr = r + b;
        if (tt < 0 || rr < 0 || tt >= H.nT || rr >= H.nR || (a === 0 && b === 0)) continue;
        const u = H.acc[tt * H.nR + rr];
        if (u > v || (u === v && tt * H.nR + rr < t * H.nR + r)) { best = false; break; }
      }
      if (!best) continue;
      let t1 = t;
      while (t1 + 1 < H.nT && H.acc[(t1 + 1) * H.nR + r] === v) t1++;
      const tm = Math.round((t + t1) / 2);
      out.push({ t: tm, r, v, th: tm * Math.PI / H.nT, rr: r * H.dr - H.rMax });
    }
    return out.sort((a, b) => b.v - a.v);
  }

  /** Akkumulator im a-b-Raum für Kreise mit bekanntem Radius. */
  function houghCircles(pts, rad, a0, b0, n, cell) {
    const acc = new Uint16Array(n * n);
    pts.forEach((p) => {
      const seen = new Set();
      const steps = 1440;
      for (let s = 0; s < steps; s++) {
        const ph = 2 * Math.PI * s / steps;
        const ai = Math.round((p.x + rad * Math.cos(ph) - a0) / cell);
        const bi = Math.round((p.y + rad * Math.sin(ph) - b0) / cell);
        if (ai < 0 || bi < 0 || ai >= n || bi >= n) continue;
        seen.add(bi * n + ai);
      }
      seen.forEach((i) => { acc[i]++; });
    });
    let best = 0, bi = 0;
    for (let i = 0; i < acc.length; i++) if (acc[i] > best) { best = acc[i]; bi = i; }
    return { acc, best, a: a0 + (bi % n) * cell, b: b0 + Math.floor(bi / n) * cell };
  }

  /** r(x, y) = Σ (T(x', y') − I(x + x', y + y'))² für alle Positionen. */
  function ssdMap(img, W, H, tpl, tw, th) {
    const mw = W - tw + 1, mh = H - th + 1, map = new Float64Array(mw * mh);
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
      let s = 0;
      for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) {
        const d = tpl[j * tw + i] - img[(y + j) * W + x + i];
        s += d * d;
      }
      map[y * mw + x] = s;
    }
    return { map, mw, mh };
  }

  function minmax(a) {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < a.length; i++) { if (a[i] < lo) lo = a[i]; if (a[i] > hi) hi = a[i]; }
    return [lo, hi];
  }

  function gaussRnd(rnd) {
    const u = Math.max(rnd(), 1e-9), w = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w);
  }

  MV.k3 = { SOBEL, PREWITT, conv3, gradient, gaussKernel, blur, nmsDir, nms, hysteresis, houghLines, houghPeaks, houghCircles, ssdMap };

  /* ---------- Zeichenhilfen ---------- */
  function rgb(col) {
    if (col && col[0] === "#") {
      let h = col.slice(1);
      if (h.length === 3) h = h.split("").map((ch) => ch + ch).join("");
      const n = parseInt(h, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const m = (col || "").match(/\d+(\.\d+)?/g);
    return m ? m.slice(0, 3).map(Number) : [128, 128, 128];
  }
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (a, al) => `rgba(${Math.round(a[0])},${Math.round(a[1])},${Math.round(a[2])},${al === undefined ? 1 : al})`;

  function hsv(h, s, v) {
    const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    const r = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][((i % 6) + 6) % 6];
    return r.map((x) => x * 255);
  }

  /** Pixelbild blockig zeichnen. pix(i) liefert [r, g, b]. */
  function blit(ctx, w, h, x0, y0, s, pix) {
    const off = document.createElement("canvas");
    off.width = w; off.height = h;
    const o = off.getContext("2d");
    const id = o.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const c = pix(i);
      id.data[4 * i] = c[0]; id.data[4 * i + 1] = c[1]; id.data[4 * i + 2] = c[2]; id.data[4 * i + 3] = 255;
    }
    o.putImageData(id, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, x0, y0, w * s, h * s);
    ctx.restore();
  }
  function gray(data, lo, hi) {
    const d = hi - lo || 1;
    return (i) => { const v = cl((data[i] - lo) / d * 255, 0, 255); return [v, v, v]; };
  }
  function frame(ctx, x, y, w, h, c) {
    ctx.save(); ctx.strokeStyle = c.border; ctx.lineWidth = 1; ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1); ctx.restore();
  }
  function label(ctx, s, x, y, c, o) {
    MV.text(ctx, s, x, y, Object.assign({ size: 12, color: c.muted, bold: true }, o || {}));
  }
  function rect(ctx, x, y, w, h, color, lw, dash) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw || 2; if (dash) ctx.setLineDash(dash); ctx.strokeRect(x, y, w, h); ctx.restore();
  }

  /* ---------- Differenzen am 1D-Profil ---------- */
  MV.viz("k3-profil", function (v) {
    const N = 16;
    const PRESETS = {
      stufe: Array.from({ length: N }, (_, i) => (i < 8 ? 20 : 220)),
      rampe: Array.from({ length: N }, (_, i) => (i < 5 ? 20 : i > 10 ? 220 : 20 + (i - 5) * 40)),
      linie: Array.from({ length: N }, (_, i) => (i === 8 ? 230 : 30)),
      rauschen: Array.from({ length: N }, (_, i) => cl(Math.round((i < 8 ? 40 : 200) + 18 * Math.sin(i * 2.7) + 9 * Math.cos(i * 5.1)), 0, 255))
    };
    let f = PRESETS.stufe.slice();
    let sel = 8;
    let editing = false;
    const show = { b: true, f: true, c: true };
    const D = {
      b: (i) => (i >= 1 ? f[i] - f[i - 1] : null),
      f: (i) => (i <= N - 2 ? f[i] - f[i + 1] : null),
      c: (i) => (i >= 1 && i <= N - 2 ? f[i + 1] - f[i - 1] : null)
    };
    const top = { x: 64, y: 22, w: 556, h: 140 };
    const bot = { x: 64, y: 210, w: 556, h: 150 };
    const cv = MV.canvas(v.stage, {
      width: 640, height: 400, label: "Intensitätsprofil und Differenzen",
      draw(ctx, w, h, c) {
        const P = MV.plot(ctx, Object.assign({ xmin: -0.5, xmax: N - 0.5, ymin: 0, ymax: 255, xticks: [], yticks: [0, 64, 128, 192, 255], ylabel: "f(x)" }, top), c);
        for (let i = 0; i < N; i++) {
          const x0 = P.X(i - 0.38), x1 = P.X(i + 0.38);
          const g = f[i];
          ctx.fillStyle = `rgb(${g},${g},${g})`;
          ctx.fillRect(x0, P.Y(f[i]), x1 - x0, P.Y(0) - P.Y(f[i]));
          rect(ctx, x0, P.Y(f[i]), x1 - x0, P.Y(0) - P.Y(f[i]), i === sel ? c.accent : c.muted, i === sel ? 2.5 : 1);
        }
        const Q = MV.plot(ctx, Object.assign({ xmin: -0.5, xmax: N - 0.5, ymin: -260, ymax: 260, xticks: Array.from({ length: N }, (_, i) => i), yticks: [-255, -128, 0, 128, 255], xlabel: "Pixelposition x", ylabel: "Differenz" }, bot), c);
        MV.line(ctx, [[Q.X(-0.5), Q.Y(0)], [Q.X(N - 0.5), Q.Y(0)]], c.muted, 1);
        ctx.fillStyle = c.accent;
        ctx.globalAlpha = 0.08;
        ctx.fillRect(Q.X(sel - 0.5), bot.y, Q.X(sel + 0.5) - Q.X(sel - 0.5), bot.h);
        ctx.fillRect(P.X(sel - 0.5), top.y, P.X(sel + 0.5) - P.X(sel - 0.5), top.h);
        ctx.globalAlpha = 1;
        const series = [["b", c.s1, -0.27], ["f", c.s2, 0], ["c", c.s3, 0.27]];
        series.forEach(([k, col, off]) => {
          if (!show[k]) return;
          for (let i = 0; i < N; i++) {
            const d = D[k](i);
            if (d === null) continue;
            ctx.fillStyle = col;
            const x0 = Q.X(i + off - 0.12), x1 = Q.X(i + off + 0.12);
            ctx.fillRect(x0, Math.min(Q.Y(d), Q.Y(0)), x1 - x0, Math.abs(Q.Y(d) - Q.Y(0)));
          }
        });
        MV.text(ctx, "■ 1. f(x) − f(x−1)", 70, 200, { size: 12, color: show.b ? c.s1 : c.grid, bold: true });
        MV.text(ctx, "■ 2. f(x) − f(x+1)", 250, 200, { size: 12, color: show.f ? c.s2 : c.grid, bold: true });
        MV.text(ctx, "■ 3. f(x+1) − f(x−1)", 430, 200, { size: 12, color: show.c ? c.s3 : c.grid, bold: true });
        label(ctx, "Profil ziehen, um Grauwerte zu ändern", 620, 16, c, { align: "right", bold: false, size: 11 });
      }
    });
    function info() {
      const g = (i) => (i < 0 || i >= N ? "–" : String(f[i]));
      const d = (k) => { const x = D[k](sel); return x === null ? "– (Rand)" : fmt(x, 0); };
      v.readout.textContent =
        `x = ${sel}:  f(x−1) = ${g(sel - 1)},  f(x) = ${g(sel)},  f(x+1) = ${g(sel + 1)}\n` +
        `1. f(x) − f(x−1) = ${d("b")}    2. f(x) − f(x+1) = ${d("f")}    3. f(x+1) − f(x−1) = ${d("c")}`;
    }
    const xi = (px) => cl(Math.round(-0.5 + (px - top.x) / top.w * N), 0, N - 1);
    const setVal = (p) => { f[sel] = Math.round(cl((top.y + top.h - p.y) / top.h * 255, 0, 255)); };
    MV.drag(cv, {
      down(p) {
        if (p.x < top.x || p.x > top.x + top.w) return false;
        sel = xi(p.x);
        editing = p.y >= top.y - 6 && p.y <= top.y + top.h + 6;
        if (editing) setVal(p);
        cv.draw(); info();
        return true;
      },
      move(p) {
        sel = xi(p.x);
        if (editing) setVal(p);
        cv.draw(); info();
      }
    });
    MV.select(v.controls, {
      label: "Profil", value: "stufe",
      options: [["stufe", "Stufe (Hell-Dunkel-Übergang)"], ["rampe", "Rampe (weicher Übergang)"], ["linie", "dünne helle Linie"], ["rauschen", "Stufe mit Rauschen"]],
      onchange(val) { f = PRESETS[val].slice(); cv.draw(); info(); }
    });
    MV.checkbox(v.controls, { label: "1. rückwärts", value: true, onchange(x) { show.b = x; cv.draw(); } });
    MV.checkbox(v.controls, { label: "2. Folie: f(x) − f(x+1)", value: true, onchange(x) { show.f = x; cv.draw(); } });
    MV.checkbox(v.controls, { label: "3. zentral", value: true, onchange(x) { show.c = x; cv.draw(); } });
    info();
  });

  /* ---------- Sobel auf einem kleinen Bild ---------- */
  MV.viz("k3-sobel", function (v) {
    const N = 24, S = 6, GAP = 14;
    let shape = "quadrat", kern = "sobel", noise = false;
    let sel = { x: 12, y: 6 };
    let img, G;
    const inside = {
      quadrat: (u, w) => u >= 6 && u <= 18 && w >= 7 && w <= 19,
      kreis: (u, w) => (u - 12) * (u - 12) + (w - 12) * (w - 12) <= 56,
      schraeg: (u, w) => w > 0.6 * u + 5
    };
    function build() {
      img = new Float32Array(N * N);
      const rnd = M.rng(11);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        let cov = 0;
        for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (inside[shape](x + (a + 0.5) / 4, y + (b + 0.5) / 4)) cov++;
        const n = noise ? 14 * gaussRnd(rnd) : 0;
        img[y * N + x] = Math.round(cl(30 + 190 * cov / 16 + n, 0, 255));
      }
      G = gradient(img, N, N, kern === "sobel" ? SOBEL : PREWITT);
    }
    const px = (k) => 14 + k * (N * S + GAP);
    const py = 36;
    const cv = MV.canvas(v.stage, {
      width: 640, height: 200, label: "Sobel-Gradienten",
      draw(ctx, w, h, c) {
        const gxr = minmax(G.gx), gyr = minmax(G.gy), mr = minmax(G.mag);
        const panels = [
          ["Original I", gray(img, 0, 255)],
          ["Gx (normalisiert)", gray(G.gx, gxr[0], gxr[1])],
          ["Gy (normalisiert)", gray(G.gy, gyr[0], gyr[1])],
          ["|G| = √(Gx² + Gy²)", gray(G.mag, 0, mr[1])]
        ];
        panels.forEach(([t, pix], k) => {
          blit(ctx, N, N, px(k), py, S, pix);
          frame(ctx, px(k), py, N * S, N * S, c);
          label(ctx, t, px(k), py - 10, c);
          rect(ctx, px(k) + sel.x * S, py + sel.y * S, S, S, c.s2, 2);
        });
        rect(ctx, px(0) + (sel.x - 1) * S, py + (sel.y - 1) * S, 3 * S, 3 * S, c.accent, 1.5, [3, 2]);
        const i = sel.y * N + sel.x;
        if (G.mag[i] > 1e-6) {
          const len = 40, a = Math.atan2(G.gy[i], G.gx[i]);
          const cx = px(3) + (sel.x + 0.5) * S, cy = py + (sel.y + 0.5) * S;
          MV.arrow(ctx, cx, cy, cx + len * Math.cos(a), cy + len * Math.sin(a), c.s4, 2.5, 8);
        }
      }
    });
    function info() {
      const g = (x, y) => img[cl(y, 0, N - 1) * N + cl(x, 0, N - 1)];
      const K = kern === "sobel" ? SOBEL : PREWITT;
      const rows = [];
      for (let j = -1; j <= 1; j++) rows.push("   " + [-1, 0, 1].map((i) => String(g(sel.x + i, sel.y + j)).padStart(4)).join(" "));
      const i = sel.y * N + sel.x, gx = G.gx[i], gy = G.gy[i];
      const lit = M.deg(Math.atan2(gy, gx)), fol = M.deg(Math.atan2(gx, gy));
      v.readout.textContent =
        `Pixel (x, y) = (${sel.x}, ${sel.y}), Umgebung 3×3:\n${rows.join("\n")}\n` +
        `Kernel: ${kern === "sobel" ? "Sobel 1-2-1" : "Folie F8, 1-1-1"}    Gx = Σ Kx·I = ${fmt(gx, 0)}    Gy = Σ Ky·I = ${fmt(gy, 0)}\n` +
        `|G| = √(Gx² + Gy²) = ${fmt(G.mag[i], 1)}    θ = atan2(Gy, Gx) = ${fmt(lit, 1)}°    (Folie: atan2(Gx, Gy) = ${fmt(fol, 1)}°)`;
    }
    MV.drag(cv, {
      down(p) {
        for (let k = 0; k < 4; k++) {
          const x = Math.floor((p.x - px(k)) / S), y = Math.floor((p.y - py) / S);
          if (x >= 0 && x < N && y >= 0 && y < N) { sel = { x, y }; cv.draw(); info(); return true; }
        }
        return false;
      },
      move(p) { this.down(p); }
    });
    MV.select(v.controls, {
      label: "Bild", value: "quadrat",
      options: [["quadrat", "helles Quadrat"], ["kreis", "heller Kreis"], ["schraeg", "schräge Kante"]],
      onchange(x) { shape = x; build(); cv.draw(); info(); }
    });
    MV.select(v.controls, {
      label: "Kernel", value: "sobel",
      options: [["sobel", "Sobel (1-2-1), F9"], ["prewitt", "1-1-1, F8"]],
      onchange(x) { kern = x; build(); cv.draw(); info(); }
    });
    MV.checkbox(v.controls, { label: "Rauschen", value: false, onchange(x) { noise = x; build(); cv.draw(); info(); } });
    build();
    info();
  });

  /* ---------- Canny Schritt für Schritt ---------- */
  function cannyScene(noiseAmp) {
    const W = 72, H = 48, SS = 4;
    const img = new Float32Array(W * H);
    const rnd = M.rng(7);
    const val = (u, w) => {
      if ((u - 63) * (u - 63) + (w - 15) * (w - 15) <= 42) return 92;
      if (u >= 6 && u <= 22 && w >= 8 && w <= 40) return 190;
      if (u >= 28 && u <= 52 && w <= 42 && w >= 42 - (u - 28) * 34 / 24) return 50 + 150 * (u - 28) / 24;
      return 50;
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0;
      for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) s += val(x + (a + 0.5) / SS, y + (b + 0.5) / SS);
      img[y * W + x] = s / (SS * SS) + noiseAmp * gaussRnd(rnd);
    }
    return { img, W, H };
  }
  MV.k3.cannyScene = cannyScene;

  MV.viz("k3-canny", function (v) {
    const STEPS = ["1 · Original (verrauscht)", "2 · Gauß-Glättung", "3 · Gradientenbetrag (Sobel)", "4 · Gradientenrichtung θ", "5 · Non-Maximum Suppression", "6 · Hysterese mit minVal, maxVal"];
    let step = 0, noiseAmp = 12, sigma = 1.4, lo = 50, hi = 120;
    let sel = { x: 22, y: 24 };
    let R = null;
    const S = 5, X0 = 12, Y0 = 34;
    function compute() {
      const sc = cannyScene(noiseAmp);
      const sm = blur(sc.img, sc.W, sc.H, sigma);
      const g = gradient(sm, sc.W, sc.H, SOBEL);
      const n = nms(g, sc.W, sc.H);
      R = { W: sc.W, H: sc.H, img: sc.img, sm, g, n };
      thresh();
    }
    function thresh() { R.lab = hysteresis(R.n, R.W, R.H, lo, hi); }
    const cv = MV.canvas(v.stage, {
      width: 640, height: 300, label: "Canny-Kantendetektor",
      draw(ctx, w, h, c) {
        const { W, H } = R;
        const mmax = minmax(R.g.mag)[1];
        let pix;
        if (step === 0) pix = gray(R.img, 0, 255);
        else if (step === 1) pix = gray(R.sm, 0, 255);
        else if (step === 2) pix = gray(R.g.mag, 0, mmax);
        else if (step === 3) pix = (i) => hsv(((Math.atan2(R.g.gy[i], R.g.gx[i]) + Math.PI) % Math.PI) / Math.PI, 0.85, Math.min(1, R.g.mag[i] / (0.6 * mmax)));
        else if (step === 4) pix = gray(R.n, 0, mmax);
        else {
          const sCol = [255, 255, 255], wCol = rgb(c.s4), dCol = mix([0, 0, 0], rgb(c.s2), 0.55);
          pix = (i) => (R.lab[i] === 3 ? sCol : R.lab[i] === 2 ? wCol : R.lab[i] === 1 ? dCol : [0, 0, 0]);
        }
        blit(ctx, W, H, X0, Y0, S, pix);
        frame(ctx, X0, Y0, W * S, H * S, c);
        label(ctx, STEPS[step], X0, Y0 - 12, c, { color: c.text, size: 13 });
        if (step >= 2 && step <= 4) rect(ctx, X0 + sel.x * S - 1, Y0 + sel.y * S - 1, S + 2, S + 2, c.s2, 2);
        const PX = 392;
        if (step <= 1) drawKernel(ctx, PX, c);
        else if (step <= 4) drawNms(ctx, PX, c);
        else drawHist(ctx, PX, c);
      }
    });
    function drawKernel(ctx, PX, c) {
      label(ctx, step === 0 ? "Rauschen stört die Ableitung" : "Gauß-Kernel (1D-Schnitt), σ = " + fmt(sigma, 1), PX, 22, c);
      const k = gaussKernel(sigma), r = (k.length - 1) / 2;
      const P = MV.plot(ctx, { x: PX + 30, y: 40, w: 200, h: 130, xmin: -r - 0.5, xmax: r + 0.5, ymin: 0, ymax: Math.max(0.3, k[r] * 1.1), xticks: [-r, 0, r], yticks: [0], ydigits: 1, xlabel: "Abstand in Pixel" }, c);
      k.forEach((val, i) => {
        ctx.fillStyle = step === 0 ? c.grid : c.accent;
        ctx.fillRect(P.X(i - r - 0.35), P.Y(val), P.X(i - r + 0.35) - P.X(i - r - 0.35), P.Y(0) - P.Y(val));
      });
      const t = step === 0 ? ["Ableitungen verstärken das Rauschen.", "Deshalb zuerst glätten:", "I_smoothed = K_gauss ∗ I"] : ["Diskrete Faltung mit dem Bild.", "Größeres σ: weniger Rauschen,", "aber verwaschenere Kanten."];
      t.forEach((s, i) => MV.text(ctx, s, PX, 222 + i * 18, { size: 12, color: c.text }));
    }
    function drawNms(ctx, PX, c) {
      const { W } = R;
      label(ctx, "NMS am markierten Pixel A (Bild anklicken)", PX, 22, c);
      const i0 = sel.y * W + sel.x;
      const d = nmsDir(R.g.gx[i0], R.g.gy[i0]);
      const cs = 52, gx0 = PX + 40, gy0 = 38;
      const mmax = minmax(R.g.mag)[1];
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
        const x = cl(sel.x + k, 0, R.W - 1), y = cl(sel.y + j, 0, R.H - 1);
        const m = R.g.mag[y * W + x];
        const g = cl(m / mmax * 255, 0, 255);
        ctx.fillStyle = `rgb(${g},${g},${g})`;
        ctx.fillRect(gx0 + (k + 1) * cs, gy0 + (j + 1) * cs, cs - 2, cs - 2);
        let tag = "";
        if (j === 0 && k === 0) tag = "A";
        else if (k === d[0] && j === d[1]) tag = "B";
        else if (k === -d[0] && j === -d[1]) tag = "C";
        const tc = g > 140 ? "#000" : "#fff";
        MV.text(ctx, fmt(m, 0), gx0 + (k + 1) * cs + cs / 2 - 1, gy0 + (j + 1) * cs + cs / 2 + 12, { size: 11, color: tc, align: "center" });
        if (tag) {
          MV.text(ctx, tag, gx0 + (k + 1) * cs + cs / 2 - 1, gy0 + (j + 1) * cs + 18, { size: 14, color: tag === "A" ? c.s3 : c.s2, bold: true, align: "center" });
          rect(ctx, gx0 + (k + 1) * cs, gy0 + (j + 1) * cs, cs - 2, cs - 2, tag === "A" ? c.s3 : c.s2, 2);
        }
      }
      const a = Math.atan2(R.g.gy[i0], R.g.gx[i0]);
      const cx = gx0 + 1.5 * cs - 1, cy = gy0 + 1.5 * cs - 1;
      MV.arrow(ctx, cx - 70 * Math.cos(a), cy - 70 * Math.sin(a), cx + 76 * Math.cos(a), cy + 76 * Math.sin(a), c.s4, 2, 9);
      const mA = R.g.mag[i0];
      const mB = R.g.mag[cl(sel.y + d[1], 0, R.H - 1) * W + cl(sel.x + d[0], 0, W - 1)];
      const mC = R.g.mag[cl(sel.y - d[1], 0, R.H - 1) * W + cl(sel.x - d[0], 0, W - 1)];
      const keep = R.n[i0] > 0;
      const lines = [
        `Gradientenrichtung θ = ${fmt(M.deg(a), 0)}°, gerundet auf ${[0, 45, 90, 135][[[1, 0], [1, 1], [0, 1], [-1, 1]].findIndex((e) => e[0] === d[0] && e[1] === d[1])]}°`,
        `A = ${fmt(mA, 0)},  B = ${fmt(mB, 0)},  C = ${fmt(mC, 0)}`,
        keep ? "A ist Maximum entlang des Gradienten: A bleibt." : "B oder C ist höher: A wird auf 0 gesetzt."
      ];
      lines.forEach((s, i) => MV.text(ctx, s, PX, 222 + i * 19, { size: 12, color: i === 2 ? (keep ? c.ok : c.bad) : c.text, bold: i === 2 }));
    }
    function drawHist(ctx, PX, c) {
      label(ctx, "Beträge nach NMS mit den Schwellwerten", PX, 22, c);
      const vals = [];
      for (let i = 0; i < R.n.length; i++) if (R.n[i] > 0) vals.push(R.n[i]);
      const vmax = Math.max(300, ...vals);
      const nb = 40, bins = new Array(nb).fill(0);
      vals.forEach((x) => { bins[Math.min(nb - 1, Math.floor(x / vmax * nb))]++; });
      const bmax = Math.max(...bins);
      const P = MV.plot(ctx, { x: PX + 34, y: 40, w: 200, h: 120, xmin: 0, xmax: vmax, ymin: 0, ymax: bmax * 1.05, xticks: [0, Math.round(vmax / 2), Math.round(vmax)], yticks: [0], xlabel: "Gradientenbetrag", ylabel: "Anzahl", ylabelOffset: 22 }, c);
      bins.forEach((n, b) => {
        const mid = (b + 0.5) / nb * vmax;
        ctx.fillStyle = mid >= hi ? c.text : mid >= lo ? c.s4 : c.s2;
        ctx.fillRect(P.X(b / nb * vmax) + 0.5, P.Y(n), P.X(vmax / nb) - P.X(0) - 1, P.Y(0) - P.Y(n));
      });
      [[lo, "minVal", c.s2], [hi, "maxVal", c.s1]].forEach(([x, t, col]) => {
        if (x > vmax) return;
        MV.line(ctx, [[P.X(x), 40], [P.X(x), 160]], col, 2);
        MV.text(ctx, t, P.X(x) + 3, 52 + (t === "maxVal" ? 14 : 0), { size: 11, color: col, bold: true });
      });
      let ns = 0, nw = 0, nd = 0;
      R.lab.forEach((l) => { if (l === 3) ns++; else if (l === 2) nw++; else if (l === 1) nd++; });
      const leg = [["■ stark (≥ maxVal): sichere Kante", c.text, ns], ["■ schwach, mit starker Kante verbunden", c.s4, nw], ["■ schwach, ohne Verbindung: verworfen", c.s2, nd], ["  unter minVal: verworfen", c.muted, null]];
      leg.forEach(([t, col, n], i) => MV.text(ctx, t + (n === null ? "" : "  (" + n + ")"), PX, 210 + i * 19, { size: 12, color: col, bold: i < 3 }));
    }
    function info() {
      v.readout.textContent = `Schritt ${STEPS[step]}    σ = ${fmt(sigma, 1)}    minVal = ${lo}    maxVal = ${hi}`;
    }
    MV.drag(cv, {
      down(p) {
        const x = Math.floor((p.x - X0) / S), y = Math.floor((p.y - Y0) / S);
        if (x < 1 || y < 1 || x >= R.W - 1 || y >= R.H - 1) return false;
        sel = { x, y };
        cv.draw();
        return true;
      },
      move(p) { this.down(p); }
    });
    const stepSel = MV.select(v.controls, {
      label: "Schritt", value: "0",
      options: STEPS.map((s, i) => [String(i), s]),
      onchange(x) { step = Number(x); cv.draw(); info(); }
    });
    MV.button(v.controls, "◀", () => { step = Math.max(0, step - 1); stepSel.set(String(step)); cv.draw(); info(); });
    MV.button(v.controls, "▶", () => { step = Math.min(5, step + 1); stepSel.set(String(step)); cv.draw(); info(); });
    let acc = 0;
    const anim = MV.loop((dt) => {
      acc += dt;
      if (acc < 1.3) return;
      acc = 0;
      step = (step + 1) % 6;
      stepSel.set(String(step)); cv.draw(); info();
    });
    MV.button(v.controls, "▶ Ablauf", function () {
      if (anim.running) { anim.stop(); this.textContent = "▶ Ablauf"; } else { acc = 0; anim.start(); this.textContent = "❚❚ Pause"; }
    }, "primary");
    MV.slider(v.controls, { label: "Rauschen", min: 0, max: 30, step: 1, value: noiseAmp, digits: 0, oninput(x) { noiseAmp = x; compute(); cv.draw(); } });
    MV.slider(v.controls, { label: "σ Gauß", min: 0.5, max: 3, step: 0.1, value: sigma, digits: 1, oninput(x) { sigma = x; compute(); cv.draw(); info(); } });
    const loS = MV.slider(v.controls, { label: "minVal", min: 0, max: 400, step: 5, value: lo, digits: 0, oninput(x) { lo = x; if (lo > hi) { hi = lo; hiS.set(hi); } thresh(); cv.draw(); info(); } });
    const hiS = MV.slider(v.controls, { label: "maxVal", min: 0, max: 400, step: 5, value: hi, digits: 0, oninput(x) { hi = x; if (hi < lo) { lo = hi; loS.set(lo); } thresh(); cv.draw(); info(); } });
    compute();
    info();
  });

  /* ---------- Hough-Linien ---------- */
  MV.viz("k3-hough", function (v) {
    const PRESETS = {
      folie: [[1, 1], [2, 2], [3, 3]],
      zwei: [[0.5, 1], [1.5, 1.5], [2.5, 2], [3.5, 2.5], [4.5, 3], [1, 5], [2, 4], [3, 3], [4, 2], [5, 1]],
      ausreisser: [[0.5, 4.5], [1.5, 4], [2.5, 3.5], [3.5, 3], [4.5, 2.5], [5.5, 2], [1, 1], [4, 5], [2.5, 0.5], [5, 4.5]],
      leer: []
    };
    let pts = PRESETS.folie.map(([x, y]) => ({ x, y }));
    let thr = 3, hover = null, dragI = -1, moved = false;
    const D = 6, RMAX = 8.6, NT = 180, DR = 0.2;
    const A = { x: 46, y: 22, w: 250, h: 250 };
    const B = { x: 372, y: 22, w: 250, h: 250 };
    let H = null, peaks = [];
    function compute() { H = houghLines(pts, NT, RMAX, DR); peaks = houghPeaks(H, Math.max(2, thr)); }
    const cols = (c) => [c.s1, c.s2, c.s3, c.s4, c.s5];
    function lineSeg(P, th, r) {
      const cx = r * Math.cos(th), cy = r * Math.sin(th), dx = -Math.sin(th), dy = Math.cos(th);
      return [[P.X(cx - 20 * dx), P.Y(cy - 20 * dy)], [P.X(cx + 20 * dx), P.Y(cy + 20 * dy)]];
    }
    const cv = MV.canvas(v.stage, {
      width: 640, height: 320, label: "Hough-Transformation für Linien",
      draw(ctx, w, h, c) {
        const P = MV.plot(ctx, Object.assign({ xmin: 0, xmax: D, ymin: 0, ymax: D, xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 1, 2, 3, 4, 5, 6], xlabel: "x", ylabel: "y", ylabelOffset: 28 }, A), c);
        label(ctx, "2D-Raum (Klick: Punkt setzen oder löschen)", A.x, 14, c);
        const Q = MV.plot(ctx, Object.assign({ xmin: 0, xmax: Math.PI, ymin: -RMAX, ymax: RMAX, xticks: [0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4, Math.PI], yticks: [-8, -4, 0, 4, 8], xfmt: (t) => ["0", "π/4", "π/2", "3π/4", "π"][Math.round(t / (Math.PI / 4))], xlabel: "θ", ylabel: "r", ylabelOffset: 28 }, B), c);
        label(ctx, "Hough-Raum θ–r (Akkumulator)", B.x, 14, c);
        let amax = 1;
        for (let i = 0; i < H.acc.length; i++) if (H.acc[i] > amax) amax = H.acc[i];
        const ac = rgb(c.accent);
        for (let t = 0; t < NT; t++) for (let r = 0; r < H.nR; r++) {
          const n = H.acc[t * H.nR + r];
          if (n < 2) continue;
          ctx.fillStyle = css(ac, 0.15 + 0.85 * n / amax);
          const th = t * Math.PI / NT, rr = r * DR - RMAX;
          ctx.fillRect(Q.X(th), Q.Y(rr + DR / 2), Q.X(Math.PI / NT) - Q.X(0) + 0.6, Q.Y(0) - Q.Y(DR) + 0.6);
        }
        Q.clip();
        pts.forEach((p, k) => {
          const arr = [];
          for (let t = 0; t <= 200; t++) { const th = t * Math.PI / 200; arr.push([Q.X(th), Q.Y(p.x * Math.cos(th) + p.y * Math.sin(th))]); }
          MV.line(ctx, arr, cols(c)[k % 5], 1.4);
        });
        Q.unclip();
        P.clip();
        const shown = peaks.filter((pk) => pk.v >= thr).slice(0, 6);
        shown.forEach((pk, i) => MV.line(ctx, lineSeg(P, pk.th, pk.rr), c.text, i === 0 ? 2.5 : 1.6, i === 0 ? null : [6, 4]));
        if (hover) MV.line(ctx, lineSeg(P, hover.th, hover.r), c.s4, 1.5, [3, 3]);
        P.unclip();
        pts.forEach((p, k) => MV.circle(ctx, P.X(p.x), P.Y(p.y), 5.5, cols(c)[k % 5], c.bg, 1.5));
        shown.forEach((pk, i) => MV.circle(ctx, Q.X(pk.th), Q.Y(pk.rr), i === 0 ? 8 : 6, null, c.s2, 2.5));
        if (hover) MV.circle(ctx, Q.X(hover.th), Q.Y(hover.r), 4, c.s4);
      }
    });
    function info() {
      const pk = peaks[0];
      let s = `${pts.length} Punkte. Jeder Punkt ergibt im Hough-Raum die Kurve r = x·cos θ + y·sin θ.\n`;
      if (pk && pk.v >= thr) {
        const sn = Math.sin(pk.th), cs = Math.cos(pk.th);
        s += `Maximum: θ = ${fmt(M.deg(pk.th), 0)}° (${fmt(pk.th, 3)} rad), r = ${fmt(pk.rr, 2)}, ${pk.v} Stimmen\n`;
        s += Math.abs(sn) < 1e-6 ? `Rücktransformation: senkrechte Linie x = r / cos θ = ${fmt(pk.rr / cs, 2)}` :
          `Rücktransformation: y = −(cos θ / sin θ)·x + r / sin θ = ${fmt(-cs / sn, 2)}·x + ${fmt(pk.rr / sn, 2)}`;
      } else s += `Kein Maximum mit mindestens ${thr} Stimmen.`;
      if (hover) s += `\nZeiger im Hough-Raum: θ = ${fmt(M.deg(hover.th), 0)}°, r = ${fmt(hover.r, 2)}, ${hover.n} Stimmen (orange Linie)`;
      v.readout.textContent = s;
    }
    const toImg = (p) => ({ x: (p.x - A.x) / A.w * D, y: (A.y + A.h - p.y) / A.h * D });
    MV.drag(cv, {
      down(p) {
        if (p.x >= A.x && p.x <= A.x + A.w && p.y >= A.y && p.y <= A.y + A.h) {
          const q = toImg(p);
          dragI = pts.findIndex((t) => Math.hypot((t.x - q.x) / D * A.w, (t.y - q.y) / D * A.h) < 9);
          moved = false;
          if (dragI < 0) {
            pts.push({ x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10 });
            dragI = pts.length - 1;
            moved = true;
            compute(); cv.draw(); info();
          }
          return true;
        }
        return false;
      },
      move(p) {
        if (dragI < 0) return;
        const q = toImg(p);
        pts[dragI] = { x: Math.round(cl(q.x, 0, D) * 10) / 10, y: Math.round(cl(q.y, 0, D) * 10) / 10 };
        moved = true;
        compute(); cv.draw(); info();
      },
      up() {
        if (dragI >= 0 && !moved) { pts.splice(dragI, 1); compute(); cv.draw(); info(); }
        dragI = -1;
      },
      hover(p) {
        if (p.x >= B.x && p.x <= B.x + B.w && p.y >= B.y && p.y <= B.y + B.h) {
          const th = (p.x - B.x) / B.w * Math.PI, r = RMAX - (p.y - B.y) / B.h * 2 * RMAX;
          const t = cl(Math.round(th / Math.PI * NT), 0, NT - 1), ri = cl(Math.round((r + RMAX) / DR), 0, H.nR - 1);
          hover = { th, r, n: H.acc[t * H.nR + ri] };
        } else if (!hover) return;
        else hover = null;
        cv.draw(); info();
      }
    });
    MV.select(v.controls, {
      label: "Beispiel", value: "folie",
      options: [["folie", "Folie F22: (1,1), (2,2), (3,3)"], ["zwei", "zwei Linien"], ["ausreisser", "Linie mit Ausreißern"], ["leer", "leer"]],
      onchange(x) { pts = PRESETS[x].map(([a, b]) => ({ x: a, y: b })); compute(); cv.draw(); info(); }
    });
    MV.slider(v.controls, { label: "Mindeststimmen", min: 2, max: 8, step: 1, value: thr, digits: 0, oninput(x) { thr = x; compute(); cv.draw(); info(); } });
    compute();
    info();
  });

  /* ---------- Hough-Kreise ---------- */
  MV.viz("k3-houghkreis", function (v) {
    const PRESETS = {
      folie: { r: 1, p: [[0, 2], [2, 2], [1, 3], [1, 1]] },
      acht: { r: 1.5, p: Array.from({ length: 8 }, (_, i) => [1.6 + 1.5 * Math.cos(i * Math.PI / 4 + 0.3) + 0.05 * Math.sin(i * 7), 2.4 + 1.5 * Math.sin(i * Math.PI / 4 + 0.3) + 0.05 * Math.cos(i * 5)]) }
    };
    let pts = PRESETS.folie.p.map(([x, y]) => ({ x, y }));
    let rad = 1, seq = false, dragI = -1, moved = false;
    const X0 = -1, X1 = 4, Y0 = 0, Y1 = 5, CELL = 0.05, NC = Math.round((X1 - X0) / CELL) + 1;
    const A = { x: 44, y: 22, w: 250, h: 250 };
    const B = { x: 372, y: 22, w: 250, h: 250 };
    let res = null;
    function compute() { res = houghCircles(pts, rad, X0, Y0, NC, CELL); }
    const cols = (c) => [c.s1, c.s2, c.s3, c.s5, c.s4];
    const ticks = [-1, 0, 1, 2, 3, 4];
    const cv = MV.canvas(v.stage, {
      width: 640, height: 320, label: "Hough-Transformation für Kreise",
      draw(ctx, w, h, c) {
        const P = MV.plot(ctx, Object.assign({ xmin: X0, xmax: X1, ymin: Y0, ymax: Y1, xticks: ticks, yticks: [0, 1, 2, 3, 4, 5], xlabel: "x", ylabel: "y", ylabelOffset: 26 }, A), c);
        label(ctx, "2D-Raum (Klick: Punkt setzen oder löschen)", A.x, 14, c);
        const Q = MV.plot(ctx, Object.assign({ xmin: X0, xmax: X1, ymin: Y0, ymax: Y1, xticks: ticks, yticks: [0, 1, 2, 3, 4, 5], xlabel: "a", ylabel: "b", ylabelOffset: 26 }, B), c);
        label(ctx, "Hough-Raum a–b bei Radius r = " + fmt(rad, 2), B.x, 14, c);
        const ac = rgb(c.accent);
        for (let i = 0; i < res.acc.length; i++) {
          const n = res.acc[i];
          if (n < 2) continue;
          const a = X0 + (i % NC) * CELL, b = Y0 + Math.floor(i / NC) * CELL;
          ctx.fillStyle = css(ac, 0.25 + 0.75 * n / Math.max(2, res.best));
          ctx.fillRect(Q.X(a - CELL), Q.Y(b + CELL), Q.X(2 * CELL) - Q.X(0), Q.Y(0) - Q.Y(2 * CELL));
        }
        Q.clip();
        pts.forEach((p, k) => {
          const col = cols(c)[k % 5];
          if (seq) {
            for (let b = Y0; b <= Y1 + 1e-9; b += 0.1) {
              const d = rad * rad - (p.y - b) * (p.y - b);
              if (d < 0) continue;
              [p.x - Math.sqrt(d), p.x + Math.sqrt(d)].forEach((a) => MV.circle(ctx, Q.X(a), Q.Y(b), 2.2, col));
            }
          } else {
            ctx.beginPath();
            ctx.ellipse(Q.X(p.x), Q.Y(p.y), Q.X(rad) - Q.X(0), Q.Y(0) - Q.Y(rad), 0, 0, 2 * Math.PI);
            ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke();
          }
        });
        Q.unclip();
        if (res.best >= 2) MV.circle(ctx, Q.X(res.a), Q.Y(res.b), 8, null, c.text, 2.5);
        P.clip();
        if (res.best >= 3) {
          ctx.beginPath();
          ctx.ellipse(P.X(res.a), P.Y(res.b), P.X(rad) - P.X(0), P.Y(0) - P.Y(rad), 0, 0, 2 * Math.PI);
          ctx.setLineDash([6, 4]); ctx.strokeStyle = c.text; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
          MV.circle(ctx, P.X(res.a), P.Y(res.b), 3, c.text);
        }
        P.unclip();
        pts.forEach((p, k) => MV.circle(ctx, P.X(p.x), P.Y(p.y), 5.5, cols(c)[k % 5], c.bg, 1.5));
      }
    });
    function info() {
      v.readout.textContent =
        `${pts.length} Punkte. Jeder Punkt (x, y) ergibt im a–b-Raum den Kreis (x − a)² + (y − b)² = r² um sich selbst.\n` +
        `Häufigster Schnittpunkt: (a, b) = (${fmt(res.a, 2)}, ${fmt(res.b, 2)}) mit ${res.best} von ${pts.length} Kreisen` +
        (res.best === pts.length && pts.length >= 3 ? "  →  alle schneiden sich: Mittelpunkt gefunden" : "  →  kein gemeinsamer Schnittpunkt, Radius passt nicht");
    }
    const toImg = (p) => ({ x: X0 + (p.x - A.x) / A.w * (X1 - X0), y: Y1 - (p.y - A.y) / A.h * (Y1 - Y0) });
    MV.drag(cv, {
      down(p) {
        if (p.x < A.x || p.x > A.x + A.w || p.y < A.y || p.y > A.y + A.h) return false;
        const q = toImg(p);
        dragI = pts.findIndex((t) => Math.hypot(t.x - q.x, t.y - q.y) / (X1 - X0) * A.w < 9);
        moved = false;
        if (dragI < 0) { pts.push({ x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10 }); dragI = pts.length - 1; moved = true; compute(); cv.draw(); info(); }
        return true;
      },
      move(p) {
        if (dragI < 0) return;
        const q = toImg(p);
        pts[dragI] = { x: Math.round(cl(q.x, X0, X1) * 10) / 10, y: Math.round(cl(q.y, Y0, Y1) * 10) / 10 };
        moved = true; compute(); cv.draw(); info();
      },
      up() {
        if (dragI >= 0 && !moved) { pts.splice(dragI, 1); compute(); cv.draw(); info(); }
        dragI = -1;
      }
    });
    const rS = MV.slider(v.controls, { label: "Radius r", min: 0.3, max: 2.5, step: 0.05, value: rad, digits: 2, oninput(x) { rad = x; compute(); cv.draw(); info(); } });
    MV.select(v.controls, {
      label: "Beispiel", value: "folie",
      options: [["folie", "Folie F26: 4 Punkte"], ["acht", "8 verrauschte Punkte"]],
      onchange(x) { pts = PRESETS[x].p.map(([a, b]) => ({ x: a, y: b })); rad = PRESETS[x].r; rS.set(rad); compute(); cv.draw(); info(); }
    });
    MV.checkbox(v.controls, { label: "Folienweg: b-Sequenz annehmen, a berechnen", value: false, onchange(x) { seq = x; cv.draw(); } });
    compute();
    info();
  });

  /* ---------- Template Matching ---------- */
  function glyph(name, u, w) {
    // u, w in [0, 10)
    const inR = (x0, y0, x1, y1) => u >= x0 && u < x1 && w >= y0 && w < y1;
    if (name === "F") return inR(2, 1.5, 4, 8.5) || inR(2, 1.5, 8, 3.5) || inR(2, 4.5, 6.5, 6.3);
    if (name === "E") return inR(2, 1.5, 4, 8.5) || inR(2, 1.5, 8, 3.5) || inR(2, 4.5, 6.5, 6.3) || inR(2, 6.5, 8, 8.5);
    return inR(4, 1.5, 6, 8.5) || inR(1.5, 4, 8.5, 6);
  }
  function tmScene(opts) {
    const W = 64, H = 40, SS = 3;
    const img = new Float32Array(W * H);
    const rnd = M.rng(5);
    const objs = [{ g: "plus", x: 24, y: 4, phi: 0 }, { g: "E", x: 8, y: 23, phi: 0 }];
    if (!opts.remove) objs.push({ g: "F", x: 44, y: 16, phi: M.rad(opts.phi || 0) });
    const bgv = (u, w) => 110 + 28 * Math.sin(0.35 * u + 0.2 * w) + 20 * Math.cos(0.27 * w - 0.15 * u);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0;
      for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) {
        const u = x + (a + 0.5) / SS, w = y + (b + 0.5) / SS;
        let val = bgv(u, w);
        for (const o of objs) {
          const du = u - (o.x + 5), dw = w - (o.y + 5);
          const cu = Math.cos(-o.phi) * du - Math.sin(-o.phi) * dw + 5, cw = Math.sin(-o.phi) * du + Math.cos(-o.phi) * dw + 5;
          if (cu >= 0 && cu < 10 && cw >= 0 && cw < 10) val = glyph(o.g, cu, cw) ? 235 : 35;
        }
        s += val;
      }
      img[y * W + x] = s / (SS * SS) + 3 * gaussRnd(rnd);
    }
    return { img, W, H };
  }
  MV.k3.tmScene = tmScene;

  MV.viz("k3-template", function (v) {
    const TW = 10;
    const orig = tmScene({ remove: false, phi: 0 });
    const tpl = new Float32Array(TW * TW);
    for (let j = 0; j < TW; j++) for (let i = 0; i < TW; i++) tpl[j * TW + i] = orig.img[(16 + j) * orig.W + 44 + i];
    let remove = false, phi = 0, hov = null;
    let sc, R, best;
    const S = 4, IX = 12, IY = 34, MX = 360, MY = 34;
    function compute() {
      sc = tmScene({ remove, phi });
      R = ssdMap(sc.img, sc.W, sc.H, tpl, TW, TW);
      best = 0;
      for (let i = 1; i < R.map.length; i++) if (R.map[i] < R.map[best]) best = i;
    }
    const cv = MV.canvas(v.stage, {
      width: 640, height: 230, label: "Template Matching mit quadratischem Fehler",
      draw(ctx, w, h, c) {
        blit(ctx, sc.W, sc.H, IX, IY, S, gray(sc.img, 0, 255));
        frame(ctx, IX, IY, sc.W * S, sc.H * S, c);
        label(ctx, "Bild I", IX, IY - 10, c);
        blit(ctx, TW, TW, 282, IY + 20, 6, gray(tpl, 0, 255));
        frame(ctx, 282, IY + 20, TW * 6, TW * 6, c);
        label(ctx, "Template T", 282, IY + 10, c);
        const [lo, hi] = minmax(R.map);
        const bg = rgb(c.bg), ac = rgb(c.accent);
        blit(ctx, R.mw, R.mh, MX, MY, S, (i) => mix(bg, ac, Math.pow(1 - (R.map[i] - lo) / (hi - lo || 1), 4)));
        frame(ctx, MX, MY, R.mw * S, R.mh * S, c);
        label(ctx, "r(x, y), hell = kleiner Fehler", MX, MY - 10, c);
        const bx = best % R.mw, by = Math.floor(best / R.mw);
        MV.circle(ctx, MX + (bx + 0.5) * S, MY + (by + 0.5) * S, 7, null, c.s2, 2.5);
        rect(ctx, IX + bx * S, IY + by * S, TW * S, TW * S, c.s2, 2.5);
        if (!remove) rect(ctx, IX + 44 * S - 2, IY + 16 * S - 2, TW * S + 4, TW * S + 4, c.s3, 1.5, [4, 3]);
        if (hov) {
          rect(ctx, IX + hov.x * S, IY + hov.y * S, TW * S, TW * S, c.s4, 1.5);
          rect(ctx, MX + hov.x * S, MY + hov.y * S, S, S, c.s4, 1.5);
        }
        MV.text(ctx, "rot: Minimum von r", MX, MY + R.mh * S + 18, { size: 11, color: c.s2 });
        MV.text(ctx, "grün gestrichelt: echtes Objekt", MX + 110, MY + R.mh * S + 18, { size: 11, color: c.s3 });
      }
    });
    function info() {
      const bx = best % R.mw, by = Math.floor(best / R.mw);
      let s = `Minimum r = ${fmt(R.map[best], 0)} bei (x, y) = (${bx}, ${by})`;
      s += remove ? "    Objekt fehlt, trotzdem gibt es ein Minimum." : `    an der echten Position (44, 16): r = ${fmt(R.map[16 * R.mw + 44], 0)}`;
      if (!remove && (bx !== 44 || by !== 16)) s += "\nDer beste Treffer liegt nicht mehr am Objekt.";
      if (hov) s += `\nZeiger: r(${hov.x}, ${hov.y}) = ${fmt(R.map[hov.y * R.mw + hov.x], 0)}`;
      v.readout.textContent = s;
    }
    MV.drag(cv, {
      down() { return false; },
      hover(p) {
        let x = Math.floor((p.x - MX) / S), y = Math.floor((p.y - MY) / S);
        if (!(x >= 0 && y >= 0 && x < R.mw && y < R.mh)) {
          x = Math.floor((p.x - IX) / S) - 5; y = Math.floor((p.y - IY) / S) - 5;
          if (!(p.x >= IX && p.x < IX + sc.W * S && p.y >= IY && p.y < IY + sc.H * S)) { if (hov) { hov = null; cv.draw(); info(); } return; }
          x = cl(x, 0, R.mw - 1); y = cl(y, 0, R.mh - 1);
        }
        hov = { x, y }; cv.draw(); info();
      }
    });
    MV.checkbox(v.controls, { label: "Objekt entfernen", value: false, onchange(x) { remove = x; compute(); cv.draw(); info(); } });
    MV.slider(v.controls, { label: "Objekt drehen", min: 0, max: 180, step: 5, value: 0, digits: 0, unit: "°", oninput(x) { phi = x; compute(); cv.draw(); info(); } });
    compute();
    info();
  });
})();
