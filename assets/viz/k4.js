/* Visualisierungen Kapitel 4, Merkmalverarbeitung */
(function () {
  "use strict";
  const { M, fmt } = MV;

  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);

  /* ---------- Bildverarbeitung ---------- */
  function gaussKernel(sigma) {
    const r = Math.max(1, Math.ceil(3 * sigma));
    const k = [];
    let s = 0;
    for (let i = -r; i <= r; i++) { const v = Math.exp(-i * i / (2 * sigma * sigma)); k.push(v); s += v; }
    return k.map((v) => v / s);
  }
  function blur(img, w, h, sigma) {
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

  /** Sobel geteilt durch 8, also Ableitung pro Pixel. */
  function sobel8(img, w, h) {
    const ix = new Float32Array(w * h), iy = new Float32Array(w * h);
    const g = (x, y) => img[cl(y, 0, h - 1) * w + cl(x, 0, w - 1)];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      ix[y * w + x] = (g(x + 1, y - 1) + 2 * g(x + 1, y) + g(x + 1, y + 1) - g(x - 1, y - 1) - 2 * g(x - 1, y) - g(x - 1, y + 1)) / 8;
      iy[y * w + x] = (g(x - 1, y + 1) + 2 * g(x, y + 1) + g(x + 1, y + 1) - g(x - 1, y - 1) - 2 * g(x, y - 1) - g(x + 1, y - 1)) / 8;
    }
    return { ix, iy };
  }

  /** Strukturmatrix M über ein quadratisches Fenster. */
  function structure(G, w, cx, cy, n) {
    const r = (n - 1) / 2;
    let a = 0, b = 0, c = 0;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
      const i = y * w + x, gx = G.ix[i], gy = G.iy[i];
      a += gx * gx; b += gx * gy; c += gy * gy;
    }
    return [[a, b], [b, c]];
  }

  /** Eigenwerte und Eigenvektor zu λ1 einer symmetrischen 2×2-Matrix, λ1 ≥ λ2. */
  function eig2(Mx) {
    const a = Mx[0][0], b = Mx[0][1], c = Mx[1][1];
    const m = (a + c) / 2, d = Math.sqrt(((a - c) / 2) * ((a - c) / 2) + b * b);
    const l1 = m + d, l2 = m - d;
    const ang = 0.5 * Math.atan2(2 * b, a - c);
    return { l1, l2, ang };
  }

  const harrisFolie = (l1, l2, k) => l1 * l2 - k * (l1 - l2) * (l1 - l2);
  const harrisLit = (l1, l2, k) => l1 * l2 - k * (l1 + l2) * (l1 + l2);

  /** f(Δx, Δy) = Σ (I(x', y') − I(Δx + x', Δy + y'))² für ganzzahlige Verschiebungen. */
  function shiftError(img, w, h, cx, cy, n, dx, dy) {
    const r = (n - 1) / 2;
    let s = 0;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
      const d = img[y * w + x] - img[cl(y + dy, 0, h - 1) * w + cl(x + dx, 0, w - 1)];
      s += d * d;
    }
    return s;
  }

  function harrisScene() {
    const W = 96, H = 64, SS = 4;
    const img = new Float32Array(W * H);
    const rnd = M.rng(3);
    const val = (u, w) => {
      if (u >= 10 && u <= 40 && w >= 14) return 0.8;
      if (Math.abs(u - 72) + Math.abs(w - 34) <= 17) return 0.8;
      return 0.2;
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let s = 0;
      for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) s += val(x + (a + 0.5) / SS, y + (b + 0.5) / SS);
      img[y * W + x] = s / (SS * SS) + 0.01 * (rnd() - 0.5);
    }
    return { img, W, H };
  }

  /* SIFT: Pyramide, Differenzen, Extrema */
  function siftBase() {
    const N = 64, SS = 3;
    const blobs = [[16, 17, 2.4, 0.45], [45, 19, 5, -0.4], [22, 46, 7, 0.35], [49, 48, 1.7, -0.5], [36, 33, 3.4, 0.3], [9, 31, 1.6, 0.4]];
    const img = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let s = 0;
      for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) {
        const u = x + (a + 0.5) / SS, w = y + (b + 0.5) / SS;
        let v = 0.45;
        if (u >= 54 && u <= 62 && w >= 4 && w <= 12) v = 0.85;
        for (const [bx, by, bs, ba] of blobs) v += ba * Math.exp(-((u - bx) * (u - bx) + (w - by) * (w - by)) / (2 * bs * bs));
        s += v;
      }
      img[y * N + x] = s / (SS * SS);
    }
    return { img, N };
  }

  function siftPyramid(base, N, nOct, sigma0) {
    const S = 3, k = Math.pow(2, 1 / S);
    const oct = [];
    let b = base, n = N;
    for (let o = 0; o < nOct; o++) {
      const L = [];
      for (let i = 0; i < S + 3; i++) L.push(blur(b, n, n, sigma0 * Math.pow(k, i)));
      const D = [];
      for (let i = 0; i < S + 2; i++) {
        const d = new Float32Array(n * n);
        for (let j = 0; j < n * n; j++) d[j] = L[i + 1][j] - L[i][j];
        D.push(d);
      }
      oct.push({ n, L, D });
      const bb = blur(b, n, n, 1);
      const m = n / 2, nb = new Float32Array(m * m);
      for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) nb[y * m + x] = bb[2 * y * n + 2 * x];
      b = nb; n = m;
    }
    return oct;
  }

  /** Extrema über 26 Nachbarn in den inneren Differenzbildern. */
  function siftExtrema(oct) {
    const out = [];
    oct.forEach((O, o) => {
      const n = O.n;
      for (let l = 1; l < O.D.length - 1; l++) {
        for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
          const v = O.D[l][y * n + x];
          let isMax = true, isMin = true;
          for (let dl = -1; dl <= 1; dl++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            if (!dl && !dy && !dx) continue;
            const u = O.D[l + dl][(y + dy) * n + x + dx];
            if (u >= v) isMax = false;
            if (u <= v) isMin = false;
          }
          if (isMax || isMin) out.push({ o, l, x, y, v, max: isMax });
        }
      }
    });
    return out;
  }

  /* Deskriptor */
  function patchFn(u, v) {
    return 0.5 + 0.35 * Math.exp(-((u - 4) * (u - 4) + (v + 3) * (v + 3)) / 18) - 0.3 * Math.exp(-((u + 5) * (u + 5) + (v - 5) * (v - 5)) / 12) +
      0.4 * Math.tanh((u + 0.3 * v - 5) / 2.5) + 0.12 * Math.exp(-((u + 6) * (u + 6) + (v + 7) * (v + 7)) / 6);
  }
  const PN = 33, PC = 16;
  function renderPatch(phi) {
    const img = new Float32Array(PN * PN), SS = 4, c = Math.cos(-phi), s = Math.sin(-phi);
    for (let y = 0; y < PN; y++) for (let x = 0; x < PN; x++) {
      let acc = 0;
      for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) {
        const du = x - PC + (a + 0.5) / SS - 0.5, dv = y - PC + (b + 0.5) / SS - 0.5;
        acc += patchFn(c * du - s * dv, s * du + c * dv);
      }
      img[y * PN + x] = acc / (SS * SS);
    }
    return img;
  }
  function patchGrad(img) {
    const gx = new Float32Array(PN * PN), gy = new Float32Array(PN * PN);
    for (let y = 1; y < PN - 1; y++) for (let x = 1; x < PN - 1; x++) {
      gx[y * PN + x] = (img[y * PN + x + 1] - img[y * PN + x - 1]) / 2;
      gy[y * PN + x] = (img[(y + 1) * PN + x] - img[(y - 1) * PN + x]) / 2;
    }
    return { gx, gy };
  }
  /** Orientierungshistogramm mit 36 Bins, Hauptrichtung mit Parabel verfeinert. */
  function orientation(G) {
    const hist = new Array(36).fill(0);
    for (let y = 1; y < PN - 1; y++) for (let x = 1; x < PN - 1; x++) {
      const dx = x - PC, dy = y - PC, r2 = dx * dx + dy * dy;
      if (r2 > 144) continue;
      const i = y * PN + x, m = Math.hypot(G.gx[i], G.gy[i]);
      let a = Math.atan2(G.gy[i], G.gx[i]);
      if (a < 0) a += 2 * Math.PI;
      const f = a / (2 * Math.PI) * 36 - 0.5, b0 = Math.floor(f), t = f - b0;
      const wgt = m * Math.exp(-r2 / (2 * 36));
      hist[(b0 + 36) % 36] += wgt * (1 - t);
      hist[(b0 + 1) % 36] += wgt * t;
    }
    let k = 0;
    for (let i = 1; i < 36; i++) if (hist[i] > hist[k]) k = i;
    const l = hist[(k + 35) % 36], c = hist[k], r = hist[(k + 1) % 36];
    const off = 0.5 * (l - r) / (l - 2 * c + r || 1e-12);
    return { hist, best: k, theta: ((k + 0.5 + off) / 36) * 2 * Math.PI };
  }
  function bilinear(a, x, y) {
    const x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0;
    const g = (xx, yy) => a[cl(yy, 0, PN - 1) * PN + cl(xx, 0, PN - 1)];
    return (1 - ty) * ((1 - tx) * g(x0, y0) + tx * g(x0 + 1, y0)) + ty * ((1 - tx) * g(x0, y0 + 1) + tx * g(x0 + 1, y0 + 1));
  }
  /** 4×4 Zellen zu je 8 Bins, Gitter um θ gedreht. */
  function descriptor(G, theta) {
    const d = new Array(128).fill(0), c = Math.cos(theta), s = Math.sin(theta);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
      const u = i - 7.5, v = j - 7.5;
      const x = PC + c * u - s * v, y = PC + s * u + c * v;
      const gx = bilinear(G.gx, x, y), gy = bilinear(G.gy, x, y);
      const m = Math.hypot(gx, gy) * Math.exp(-(u * u + v * v) / (2 * 64));
      let a = Math.atan2(gy, gx) - theta;
      a = ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const f = a / (2 * Math.PI) * 8, b0 = Math.floor(f), t = f - b0;
      const cell = Math.floor(j / 4) * 4 + Math.floor(i / 4);
      d[cell * 8 + (b0 % 8)] += m * (1 - t);
      d[cell * 8 + ((b0 + 1) % 8)] += m * t;
    }
    const norm = (arr) => { const n = Math.hypot(...arr) || 1; return arr.map((x) => x / n); };
    return norm(norm(d).map((x) => Math.min(x, 0.2)));
  }
  const ed = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) * (x - b[i]), 0));

  MV.k4 = { blur, sobel8, structure, eig2, harrisFolie, harrisLit, shiftError, harrisScene, siftBase, siftPyramid, siftExtrema, renderPatch, patchGrad, orientation, descriptor, ed };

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

  /* Gemeinsamer Zustand für Fenster und λ-Ebene */
  const shared = { l1: null, l2: null, lmin: 0.3, k: 0.04, listeners: [] };
  function publish() { shared.listeners.forEach((f) => f()); }
  function classify(l1, l2, t) {
    if (l1 > t && l2 > t) return "Ecke";
    if (l1 > t || l2 > t) return "Kante";
    return "Fläche";
  }

  /* ---------- Harris-Suchfenster ---------- */
  MV.viz("k4-harris", function (v) {
    const sc = harrisScene();
    const G = sobel8(sc.img, sc.W, sc.H);
    const PRE = { flaeche: [50, 54], kante: [10, 40], ecke: [10, 14], schraeg: [80, 25], verdreht: [72, 17] };
    let pos = { x: 10, y: 14 }, n = 9;
    const S = 4, X0 = 10, Y0 = 30, RX = 412;
    const SH = 4;
    let cur = null;
    function compute() {
      const r = (n - 1) / 2;
      pos.x = cl(pos.x, r + SH, sc.W - 1 - r - SH);
      pos.y = cl(pos.y, r + SH, sc.H - 1 - r - SH);
      const Mx = structure(G, sc.W, pos.x, pos.y, n);
      const e = eig2(Mx);
      const fx = [], fa = [];
      for (let dy = -SH; dy <= SH; dy++) for (let dx = -SH; dx <= SH; dx++) {
        fx.push(shiftError(sc.img, sc.W, sc.H, pos.x, pos.y, n, dx, dy));
        fa.push(Mx[0][0] * dx * dx + 2 * Mx[0][1] * dx * dy + Mx[1][1] * dy * dy);
      }
      let sx = 0, sy = 0;
      for (let y = pos.y - r; y <= pos.y + r; y++) for (let x = pos.x - r; x <= pos.x + r; x++) { sx += G.ix[y * sc.W + x] ** 2; sy += G.iy[y * sc.W + x] ** 2; }
      cur = { Mx, e, fx, fa, sx, sy };
      shared.l1 = e.l1; shared.l2 = e.l2;
    }
    const cv = MV.canvas(v.stage, {
      width: 640, height: 330, label: "Harris-Suchfenster",
      draw(ctx, w, h, c) {
        blit(ctx, sc.W, sc.H, X0, Y0, S, gray(sc.img, 0, 1));
        frame(ctx, X0, Y0, sc.W * S, sc.H * S, c);
        label(ctx, "Bild mit Suchfenster W (ziehen)", X0, Y0 - 12, c);
        const r = (n - 1) / 2;
        const cls = classify(cur.e.l1, cur.e.l2, shared.lmin);
        const col = cls === "Ecke" ? c.s3 : cls === "Kante" ? c.s4 : c.s1;
        ctx.fillStyle = col; ctx.globalAlpha = 0.18;
        ctx.fillRect(X0 + (pos.x - r) * S, Y0 + (pos.y - r) * S, n * S, n * S);
        ctx.globalAlpha = 1;
        rect(ctx, X0 + (pos.x - r) * S, Y0 + (pos.y - r) * S, n * S, n * S, col, 2.5);
        MV.text(ctx, cls, X0 + (pos.x + r + 1) * S + 2, Y0 + (pos.y - r) * S + 12, { size: 13, color: col, bold: true });
        // Streudiagramm
        const P = MV.plot(ctx, { x: RX + 20, y: 30, w: 190, h: 150, xmin: -0.35, xmax: 0.35, ymin: -0.28, ymax: 0.28, xticks: [-0.3, 0, 0.3], yticks: [-0.2, 0, 0.2], xdigits: 1, ydigits: 1 }, c);
        label(ctx, "Gradienten (Ix, Iy) im Fenster", RX, 20, c);
        MV.text(ctx, "Ix", RX + 214, 180, { size: 11, color: c.muted });
        MV.text(ctx, "Iy", RX + 4, 36, { size: 11, color: c.muted });
        P.clip();
        MV.line(ctx, [[P.X(0), 30], [P.X(0), 180]], c.muted, 1);
        MV.line(ctx, [[RX + 20, P.Y(0)], [RX + 210, P.Y(0)]], c.muted, 1);
        for (let y = pos.y - r; y <= pos.y + r; y++) for (let x = pos.x - r; x <= pos.x + r; x++) {
          const i = y * sc.W + x;
          MV.circle(ctx, P.X(G.ix[i]), P.Y(G.iy[i]), 2.2, c.s1);
        }
        const N2 = n * n, a = cur.e.ang;
        const ax1 = 2 * Math.sqrt(Math.max(cur.e.l1, 0) / N2), ax2 = 2 * Math.sqrt(Math.max(cur.e.l2, 0) / N2);
        ctx.save();
        ctx.translate(P.X(0), P.Y(0));
        ctx.rotate(-a);
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(0.5, ax1 * (P.X(1) - P.X(0))), Math.max(0.5, ax2 * (P.X(1) - P.X(0))), 0, 0, 2 * Math.PI);
        ctx.strokeStyle = c.s2; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
        P.unclip();
        // f(Δx, Δy)
        const fmax = Math.max(...cur.fx) || 1;
        const bg = rgb(c.bg), ac = rgb(c.accent);
        const cs = 11, hy = 222;
        [[cur.fx, "f exakt, Gl. (1)", RX + 2], [cur.fa, "Näherung, Gl. (4)", RX + 116]].forEach(([arr, t, hx]) => {
          label(ctx, t, hx, hy - 8, c, { size: 11 });
          arr.forEach((val, i) => {
            const gx = i % (2 * SH + 1), gy = Math.floor(i / (2 * SH + 1));
            ctx.fillStyle = css(mix(bg, ac, Math.min(1, val / fmax)));
            ctx.fillRect(hx + gx * cs, hy + gy * cs, cs - 1, cs - 1);
          });
          rect(ctx, hx + SH * cs - 0.5, hy + SH * cs - 0.5, cs, cs, c.s2, 1);
        });
        MV.text(ctx, "Verschiebung Δx, Δy von −4 bis 4", RX + 2, hy + 9 * cs + 16, { size: 11, color: c.muted });
      }
    });
    function info() {
      const { Mx, e, sx, sy } = cur;
      const t = shared.lmin;
      const big = (x) => (x > t ? "groß" : "klein");
      const naive = sx > t && sy > t;
      v.readout.textContent =
        `M = [ ${fmt(Mx[0][0], 3)}  ${fmt(Mx[0][1], 3)}  |  ${fmt(Mx[1][0], 3)}  ${fmt(Mx[1][1], 3)} ]    (Zeile 1: ΣIx², ΣIxIy  |  Zeile 2: ΣIxIy, ΣIy²)\n` +
        `λ1 = ${fmt(e.l1, 3)} (${big(e.l1)}),  λ2 = ${fmt(e.l2, 3)} (${big(e.l2)})  →  ${classify(e.l1, e.l2, t)}    (Schwelle ${fmt(t, 2)} aus der λ-Ebene)\n` +
        `Naiver Test »ΣIx² und ΣIy² beide groß«: ${naive ? "Ecke" : "keine Ecke"}` + (naive && classify(e.l1, e.l2, t) !== "Ecke" ? "  ← falsch, verdrehte Kante" : "");
    }
    function upd() { compute(); cv.draw(); info(); publish(); }
    let grab = false;
    MV.drag(cv, {
      down(p) {
        const x = Math.round((p.x - X0) / S - 0.5), y = Math.round((p.y - Y0) / S - 0.5);
        if (x < 0 || y < 0 || x >= sc.W || y >= sc.H) return false;
        grab = true; pos = { x, y }; upd();
        return true;
      },
      move(p) { if (grab) { pos = { x: Math.round((p.x - X0) / S - 0.5), y: Math.round((p.y - Y0) / S - 0.5) }; upd(); } },
      up() { grab = false; }
    });
    const presetSel = MV.select(v.controls, {
      label: "Fenster setzen", value: "ecke",
      options: [["flaeche", "Fläche"], ["kante", "Kante"], ["ecke", "Ecke"], ["schraeg", "verdrehte Kante (45°)"], ["verdreht", "verdrehte Ecke"]],
      onchange(x) { pos = { x: PRE[x][0], y: PRE[x][1] }; upd(); }
    });
    void presetSel;
    MV.slider(v.controls, { label: "Fenstergröße", min: 5, max: 15, step: 2, value: n, digits: 0, unit: "px", oninput(x) { n = x; upd(); } });
    shared.listeners.push(() => { cv.draw(); info(); });
    compute();
    info();
  });

  /* ---------- λ1-λ2-Ebene ---------- */
  MV.viz("k4-lambda", function (v) {
    let method = "folie", rthr = 0.05, probe = null;
    const LM = 2;
    const A = { x: 52, y: 14, w: 300, h: 300 };
    const R = (l1, l2) => (method === "lit" ? harrisLit(l1, l2, shared.k) : harrisFolie(l1, l2, shared.k));
    function cls(l1, l2) {
      if (method === "st") return classify(l1, l2, shared.lmin);
      const r = R(l1, l2);
      return r > rthr ? "Ecke" : r < -rthr ? "Kante" : "Fläche";
    }
    const cv = MV.canvas(v.stage, {
      width: 640, height: 360, label: "Eigenwertebene",
      draw(ctx, w, h, c) {
        const P = MV.plot(ctx, Object.assign({ xmin: 0, xmax: LM, ymin: 0, ymax: LM, xticks: [0, 0.5, 1, 1.5, 2], yticks: [0, 0.5, 1, 1.5, 2], xdigits: 1, ydigits: 1, xlabel: "λ1", ylabel: "λ2", ylabelOffset: 32, grid: false }, A), c);
        const colOf = { Ecke: rgb(c.s3), Kante: rgb(c.s4), "Fläche": rgb(c.muted) };
        const nC = 100, cw = A.w / nC;
        for (let i = 0; i < nC; i++) for (let j = 0; j < nC; j++) {
          const l1 = (i + 0.5) / nC * LM, l2 = (j + 0.5) / nC * LM;
          ctx.fillStyle = css(colOf[cls(l1, l2)], 0.35);
          ctx.fillRect(A.x + i * cw, A.y + A.h - (j + 1) * cw, cw + 0.5, cw + 0.5);
        }
        if (method !== "st") {
          const levels = [-4, -2, -1, 1, 2, 4, 8].map((m) => m * rthr);
          const nn = 160;
          levels.forEach((lev) => {
            ctx.fillStyle = Math.abs(lev) === rthr ? c.text : c.muted;
            for (let i = 0; i < nn; i++) for (let j = 0; j < nn; j++) {
              const l1 = i / nn * LM, l2 = j / nn * LM, d = LM / nn;
              const r0 = R(l1, l2) - lev, r1 = R(l1 + d, l2) - lev, r2 = R(l1, l2 + d) - lev;
              if (r0 * r1 < 0) ctx.fillRect(P.X(l1 + d * r0 / (r0 - r1)) - 0.7, P.Y(l2) - 0.7, 1.4, 1.4);
              if (r0 * r2 < 0) ctx.fillRect(P.X(l1) - 0.7, P.Y(l2 + d * r0 / (r0 - r2)) - 0.7, 1.4, 1.4);
            }
          });
        } else {
          MV.line(ctx, [[P.X(shared.lmin), A.y], [P.X(shared.lmin), A.y + A.h]], c.text, 1.5, [5, 4]);
          MV.line(ctx, [[A.x, P.Y(shared.lmin)], [A.x + A.w, P.Y(shared.lmin)]], c.text, 1.5, [5, 4]);
          MV.text(ctx, "λmin", P.X(shared.lmin) + 4, A.y + A.h - 6, { size: 11, color: c.text });
        }
        MV.line(ctx, [[P.X(0), P.Y(0)], [P.X(LM), P.Y(LM)]], c.grid, 1, [2, 4]);
        const pts = [];
        if (shared.l1 !== null) pts.push([Math.max(shared.l1, shared.l2), Math.min(shared.l1, shared.l2), c.s2, "Fenster"]);
        if (probe) pts.push([probe[0], probe[1], c.s5, "Klick"]);
        pts.forEach(([a, b, col, t]) => {
          const x = P.X(Math.min(a, LM)), y = P.Y(Math.min(b, LM));
          MV.circle(ctx, x, y, 6, col, c.bg, 2);
          MV.text(ctx, t + (a > LM || b > LM ? " (außerhalb)" : ""), x + 8, y - 6, { size: 11, color: col, bold: true });
        });
        const LX = 380;
        label(ctx, { folie: "Harris, Formel der Folie F12", lit: "Harris, Formel der Literatur", st: "Shi-Tomasi, Good Features to Track" }[method], LX, 26, c, { color: c.text, size: 13 });
        const lines = method === "st" ? ["min(λ1, λ2) > λmin  →  Ecke", "nur ein λ > λmin  →  Kante", "beide ≤ λmin  →  Fläche"] :
          [method === "folie" ? "R = λ1λ2 − k(λ1 − λ2)²" : "R = λ1λ2 − k(λ1 + λ2)²", method === "folie" ? "" : "  = det M − k·(spur M)²", "R > Schwelle  →  Ecke", "R < −Schwelle  →  Kante", "sonst  →  Fläche", "Linien: Höhenlinien von R"];
        lines.filter(Boolean).forEach((s, i) => MV.text(ctx, s, LX, 52 + i * 19, { size: 12, color: c.text }));
        [["■ Ecke", c.s3], ["■ Kante", c.s4], ["■ Fläche", c.muted]].forEach(([t, col], i) => MV.text(ctx, t, LX + i * 76, 196, { size: 12, color: col, bold: true }));
      }
    });
    function info() {
      const pts = [];
      if (shared.l1 !== null) pts.push(["Fenster", Math.max(shared.l1, shared.l2), Math.min(shared.l1, shared.l2)]);
      if (probe) pts.push(["Klick", probe[0], probe[1]]);
      v.readout.textContent = pts.map(([t, a, b]) =>
        `${t}: λ1 = ${fmt(a, 3)}, λ2 = ${fmt(b, 3)}   R_Folie = ${fmt(harrisFolie(a, b, shared.k), 3)}   R_Literatur = ${fmt(harrisLit(a, b, shared.k), 3)}   min(λ1, λ2) = ${fmt(b, 3)}   →  ${cls(a, b)}`).join("\n");
    }
    MV.drag(cv, {
      down(p) {
        if (p.x < A.x || p.x > A.x + A.w || p.y < A.y || p.y > A.y + A.h) return false;
        probe = [(p.x - A.x) / A.w * LM, (A.y + A.h - p.y) / A.h * LM];
        cv.draw(); info();
        return true;
      },
      move(p) { this.down(p); }
    });
    MV.select(v.controls, {
      label: "Verfahren", value: "folie",
      options: [["folie", "Harris (Folie F12)"], ["lit", "Harris (Literatur)"], ["st", "Shi-Tomasi (F13)"]],
      onchange(x) { method = x; cv.draw(); info(); }
    });
    MV.slider(v.controls, { label: "k", min: 0.02, max: 0.25, step: 0.01, value: shared.k, digits: 2, oninput(x) { shared.k = x; cv.draw(); info(); } });
    MV.slider(v.controls, { label: "Schwelle für R", min: 0.01, max: 0.5, step: 0.01, value: rthr, digits: 2, oninput(x) { rthr = x; cv.draw(); info(); } });
    MV.slider(v.controls, { label: "λmin (auch Fensterklasse)", min: 0.05, max: 1.5, step: 0.05, value: shared.lmin, digits: 2, oninput(x) { shared.lmin = x; publish(); } });
    shared.listeners.push(() => { cv.draw(); info(); });
    info();
  });

  /* ---------- SIFT-Pyramide und Extrema ---------- */
  MV.viz("k4-sift", function (v) {
    const base = siftBase();
    const oct = siftPyramid(base.img, base.N, 3, 1.6);
    const ext = siftExtrema(oct);
    let stage = 0, thr = 0.02, sel = 0;
    const SC = 1.1, CW = 76, X0 = 12, PX = 470;
    const STAGES = ["1 · Gauß-Pyramide: Oktaven, mehrmals verwischt", "2 · Differenz benachbarter Bilder", "3 · Extrema über 26 Nachbarn"];
    const rowY = [62, 148, 200];
    const kept = (e) => Math.abs(e.v) >= thr;
    function sorted() { return ext.slice().sort((a, b) => a.o - b.o || a.l - b.l); }
    let list = sorted();
    const cv = MV.canvas(v.stage, {
      width: 640, height: 330, label: "SIFT-Pyramide",
      draw(ctx, w, h, c) {
        label(ctx, STAGES[stage], X0, 16, c, { color: c.text, size: 13 });
        const yel = "#e5b800", red = "#e0262b";
        oct.forEach((O, o) => {
          const imgs = stage === 0 ? O.L : O.D;
          MV.text(ctx, "Oktave " + (o + 1), X0, rowY[o] - 6, { size: 11, color: c.muted });
          imgs.forEach((im, i) => {
            const x = X0 + i * CW, y = rowY[o];
            const pix = stage === 0 ? gray(im, 0, 1) : gray(im, -0.06, 0.06);
            blit(ctx, O.n, O.n, x, y, SC, pix);
            const outer = stage === 2 && (i === 0 || i === imgs.length - 1);
            if (outer) { ctx.fillStyle = c.bg; ctx.globalAlpha = 0.6; ctx.fillRect(x, y, O.n * SC, O.n * SC); ctx.globalAlpha = 1; }
            frame(ctx, x, y, O.n * SC, O.n * SC, c);
            if (stage === 0 && o === 0) MV.text(ctx, "σ" + (i ? "·k" + (i > 1 ? "^" + i : "") : ""), x, y - 6 - 10, { size: 10, color: c.muted });
          });
          if (stage === 1) {
            for (let i = 0; i < imgs.length; i++) MV.text(ctx, "L" + (i + 1) + "−L" + i, X0 + i * CW, rowY[0] - 16, { size: 10, color: c.muted });
          }
        });
        if (stage === 2) {
          MV.text(ctx, "äußere Bilder: nur Nachbarn", X0, rowY[0] - 16, { size: 10, color: c.muted });
          ext.forEach((e, idx) => {
            const O = oct[e.o];
            const x = X0 + e.l * CW + (e.x + 0.5) * SC, y = rowY[e.o] + (e.y + 0.5) * SC;
            MV.circle(ctx, x, y, e.o === 0 ? 2.6 : 2, kept(e) ? red : yel, null);
            if (list[sel] === e) {
              for (let dl = -1; dl <= 1; dl++) rect(ctx, X0 + (e.l + dl) * CW + (e.x - 1) * SC - 1, rowY[e.o] + (e.y - 1) * SC - 1, 3 * SC + 2, 3 * SC + 2, c.accent, 1.5);
              MV.circle(ctx, x, y, 6, null, c.accent, 2);
            }
            void idx; void O;
          });
          drawCube(ctx, c, yel, red);
        } else {
          const t = stage === 0 ? ["Basis: hochskaliertes Bild.", "Jede Oktave wird mehrmals", "mit wachsendem σ verwischt.", "Danach halbe Auflösung:", "Objekt »weiter weg«."] :
            ["Je zwei benachbarte Bilder", "einer Oktave werden", "subtrahiert. Grau = 0.", "Aus 6 Bildern werden 5.", "Hell und dunkel: Blobs", "passender Größe."];
          t.forEach((s, i) => MV.text(ctx, s, PX, 60 + i * 19, { size: 12, color: c.text }));
        }
      }
    });
    function drawCube(ctx, c, yel, red) {
      const e = list[sel];
      if (!e) { MV.text(ctx, "keine Extrema", PX, 60, { size: 12, color: c.muted }); return; }
      const O = oct[e.o], n = O.n, cs = 20;
      label(ctx, "3×3×3-Umgebung (Werte ×1000)", PX, 34, c);
      [-1, 0, 1].forEach((dl, g) => {
        const gy = 46 + g * 74;
        MV.text(ctx, dl === 0 ? "Kandidat" : dl < 0 ? "Bild davor" : "Bild danach", PX + 70, gy + 34, { size: 11, color: c.muted });
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const val = O.D[e.l + dl][(e.y + dy) * n + e.x + dx];
          const gv = cl(128 + val / 0.06 * 127, 0, 255);
          ctx.fillStyle = `rgb(${gv},${gv},${gv})`;
          const x = PX + (dx + 1) * cs, y = gy + (dy + 1) * cs;
          ctx.fillRect(x, y, cs - 1, cs - 1);
          MV.text(ctx, String(Math.round(val * 1000)), x + cs / 2, y + 14, { size: 9, color: gv > 140 ? "#000" : "#fff", align: "center" });
        }
        if (dl === 0) rect(ctx, PX + cs, gy + cs, cs - 1, cs - 1, c.accent, 2);
      });
      const k = kept(e);
      const s = [`${e.max ? "Maximum" : "Minimum"} aller 26 Nachbarn`, `|D| = ${fmt(Math.abs(e.v) * 1000, 1)}·10⁻³`, k ? "über Schwelle: bleibt (rot)" : "unter Schwelle: verworfen (gelb)"];
      s.forEach((t, i) => MV.text(ctx, t, PX, 280 + i * 17, { size: 11.5, color: i === 2 ? (k ? red : c.warn) : c.text, bold: i === 2 }));
    }
    function info() {
      const nk = ext.filter(kept).length;
      v.readout.textContent = `Bilder pro Oktave: 6 verwischt → 5 Differenzen → Extremsuche in den 3 inneren.\n` +
        `Extrema gesamt: ${ext.length}, davon über der Schwelle (rot): ${nk}, darunter (gelb): ${ext.length - nk}` +
        (stage === 2 && list[sel] ? `\nGewählt: Oktave ${list[sel].o + 1}, Differenzbild ${list[sel].l + 1}, Pixel (${list[sel].x}, ${list[sel].y})` : "");
    }
    MV.drag(cv, {
      down(p) {
        if (stage !== 2) return false;
        let best = -1, bd = 12;
        list.forEach((e, i) => {
          const x = X0 + e.l * CW + (e.x + 0.5) * SC, y = rowY[e.o] + (e.y + 0.5) * SC;
          const d = Math.hypot(p.x - x, p.y - y);
          if (d < bd) { bd = d; best = i; }
        });
        if (best < 0) return false;
        sel = best; cv.draw(); info();
        return true;
      }
    });
    const stageSel = MV.select(v.controls, { label: "Schritt", value: "0", options: STAGES.map((s, i) => [String(i), s]), onchange(x) { stage = Number(x); cv.draw(); info(); } });
    let acc = 0;
    const anim = MV.loop((dt) => {
      acc += dt;
      if (acc < (stage < 2 ? 1.6 : 0.9)) return;
      acc = 0;
      if (stage < 2) { stage++; stageSel.set(String(stage)); } else sel = (sel + 1) % list.length;
      cv.draw(); info();
    });
    MV.button(v.controls, "▶ Animation", function () {
      if (anim.running) { anim.stop(); this.textContent = "▶ Animation"; } else { acc = 0; anim.start(); this.textContent = "❚❚ Pause"; }
    }, "primary");
    MV.slider(v.controls, { label: "Schwelle |D|", min: 0, max: 0.06, step: 0.002, value: thr, fmt: (x) => fmt(x * 1000, 0) + "·10⁻³", oninput(x) { thr = x; cv.draw(); info(); } });
    info();
  });

  /* ---------- SIFT-Deskriptor ---------- */
  MV.viz("k4-deskriptor", function (v) {
    const ref = (() => { const G = patchGrad(renderPatch(0)); return descriptor(G, orientation(G).theta); })();
    const refRaw = (() => descriptor(patchGrad(renderPatch(0)), 0))();
    let phi = 0, align = true;
    let img, G, ori, desc;
    function compute() {
      img = renderPatch(M.rad(phi));
      G = patchGrad(img);
      ori = orientation(G);
      desc = descriptor(G, align ? ori.theta : 0);
    }
    const S = 5, PX0 = 14, PY0 = 30;
    const cv = MV.canvas(v.stage, {
      width: 640, height: 390, label: "SIFT-Deskriptor",
      draw(ctx, w, h, c) {
        blit(ctx, PN, PN, PX0, PY0, S, gray(img, 0.1, 0.95));
        frame(ctx, PX0, PY0, PN * S, PN * S, c);
        label(ctx, "Bildbereich um das Feature", PX0, PY0 - 12, c);
        const cx = PX0 + (PC + 0.5) * S, cy = PY0 + (PC + 0.5) * S;
        ctx.beginPath(); ctx.arc(cx, cy, 12 * S, 0, 2 * Math.PI); ctx.strokeStyle = c.s3; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
        const th = align ? ori.theta : 0;
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(th);
        ctx.strokeStyle = c.accent; ctx.lineWidth = 1.3;
        for (let i = 0; i <= 4; i++) {
          ctx.beginPath(); ctx.moveTo(-8 * S + i * 4 * S, -8 * S); ctx.lineTo(-8 * S + i * 4 * S, 8 * S); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-8 * S, -8 * S + i * 4 * S); ctx.lineTo(8 * S, -8 * S + i * 4 * S); ctx.stroke();
        }
        ctx.restore();
        MV.arrow(ctx, cx, cy, cx + 13 * S * Math.cos(ori.theta), cy + 13 * S * Math.sin(ori.theta), c.s2, 2.5, 10);
        // Orientierungshistogramm
        const hx = 290, hy = 115, R0 = 14, RL = 70;
        label(ctx, "Orientierungshistogramm", 214, PY0 - 12, c);
        const hm = Math.max(...ori.hist);
        ori.hist.forEach((val, i) => {
          const a0 = i / 36 * 2 * Math.PI, a1 = (i + 1) / 36 * 2 * Math.PI, rr = R0 + RL * val / hm;
          ctx.beginPath(); ctx.moveTo(hx + R0 * Math.cos(a0), hy + R0 * Math.sin(a0));
          ctx.arc(hx, hy, rr, a0, a1); ctx.arc(hx, hy, R0, a1, a0, true); ctx.closePath();
          ctx.fillStyle = i === ori.best ? c.s2 : c.s1; ctx.globalAlpha = i === ori.best ? 1 : 0.55; ctx.fill(); ctx.globalAlpha = 1;
        });
        ctx.beginPath(); ctx.arc(hx, hy, R0 + RL, 0, 2 * Math.PI); ctx.strokeStyle = c.grid; ctx.lineWidth = 1; ctx.stroke();
        MV.text(ctx, "Hauptrichtung " + fmt(M.deg(ori.theta), 0) + "°", hx, hy + RL + 30, { size: 12, color: c.s2, bold: true, align: "center" });
        // 4×4 Zellen mit 8 Bins
        const GX = 420, GY = 30, CS = 46;
        label(ctx, "4 × 4 Histogramme zu 8 Bins", GX, GY - 12, c);
        const dm = Math.max(...desc, 1e-9);
        for (let cj = 0; cj < 4; cj++) for (let ci = 0; ci < 4; ci++) {
          const x0 = GX + ci * CS, y0 = GY + cj * CS;
          ctx.strokeStyle = c.border; ctx.lineWidth = 1; ctx.strokeRect(x0, y0, CS, CS);
          const ccx = x0 + CS / 2, ccy = y0 + CS / 2;
          for (let b = 0; b < 8; b++) {
            const val = desc[(cj * 4 + ci) * 8 + b], a = b / 8 * 2 * Math.PI;
            const L = val / dm * (CS / 2 - 3);
            if (L > 0.5) MV.line(ctx, [[ccx, ccy], [ccx + L * Math.cos(a), ccy + L * Math.sin(a)]], c.accent, 2);
          }
        }
        MV.text(ctx, "in Hauptrichtung ausgerichtet", GX, GY + 4 * CS + 16, { size: 11, color: c.muted });
        // 128er-Vektor
        const BX = 40, BY = 262, BW = 590, BH = 90;
        label(ctx, "Deskriptor als Vektor, Länge 4·4·8 = 128", BX - 26, BY - 12, c);
        const ym = 0.3;
        const P = MV.plot(ctx, { x: BX, y: BY, w: BW, h: BH, xmin: 0, xmax: 128, ymin: 0, ymax: ym, xticks: [0, 32, 64, 96, 128], yticks: [0, 0.2], ydigits: 1, grid: false }, c);
        const comp = align ? ref : refRaw;
        for (let i = 0; i < 128; i++) {
          const x0 = P.X(i) + 0.5, wd = P.X(1) - P.X(0) - 1;
          ctx.fillStyle = Math.floor(i / 8) % 2 ? c.s1 : c.s5;
          ctx.fillRect(x0, P.Y(Math.min(desc[i], ym)), wd, P.Y(0) - P.Y(Math.min(desc[i], ym)));
          ctx.strokeStyle = c.text; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x0, P.Y(Math.min(comp[i], ym))); ctx.lineTo(x0 + wd, P.Y(Math.min(comp[i], ym))); ctx.stroke();
        }
        MV.text(ctx, "Balken: aktueller Deskriptor   Striche: Deskriptor bei 0°", BX, BY + BH + 30, { size: 11, color: c.muted });
      }
    });
    function info() {
      const comp = align ? ref : refRaw;
      v.readout.textContent = `Drehung des Bildbereichs φ = ${phi}°    Hauptrichtung θ = ${fmt(M.deg(ori.theta), 1)}°\n` +
        `Euklidische Distanz zum Deskriptor bei 0°: ${fmt(ed(desc, comp), 3)}` + (align ? "  (klein: rotationsinvariant)" : "  (ohne Ausrichtung ändert sich der Deskriptor)");
    }
    MV.slider(v.controls, { label: "Drehung φ", min: 0, max: 360, step: 5, value: 0, digits: 0, unit: "°", oninput(x) { phi = x; compute(); cv.draw(); info(); } });
    MV.checkbox(v.controls, { label: "an Hauptrichtung ausrichten", value: true, onchange(x) { align = x; compute(); cv.draw(); info(); } });
    const anim = MV.loop((dt) => { phi = (phi + dt * 40) % 360; compute(); cv.draw(); info(); });
    MV.button(v.controls, "▶ Drehen", function () {
      if (anim.running) { anim.stop(); phi = Math.round(phi); this.textContent = "▶ Drehen"; } else { anim.start(); this.textContent = "❚❚ Pause"; }
    }, "primary");
    compute();
    info();
  });

  /* ---------- Matching mit euklidischer Distanz ---------- */
  MV.viz("k4-matching", function (v) {
    let learned = [[2, 7], [5, 3], [8, 7], [3, 2]];
    let found = [[2.6, 6.3], [5.6, 3.5], [7.2, 8.2], [9.2, 1.6], [3.6, 2.9]];
    let thr = 1.5, useThr = true, drag = null;
    const A = { x: 46, y: 22, w: 270, h: 270 };
    const D = 10;
    const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    function matches() {
      return learned.map((p, i) => {
        const ds = found.map((q) => dist(p, q));
        let j = 0;
        ds.forEach((d, k) => { if (d < ds[j]) j = k; });
        return { i, j, d: ds[j], ds, ok: !useThr || ds[j] <= thr };
      });
    }
    const cv = MV.canvas(v.stage, {
      width: 640, height: 330, label: "Matching im Deskriptorraum",
      draw(ctx, w, h, c) {
        const P = MV.plot(ctx, Object.assign({ xmin: 0, xmax: D, ymin: 0, ymax: D, xticks: [0, 2, 4, 6, 8, 10], yticks: [0, 2, 4, 6, 8, 10], xlabel: "x₁", ylabel: "x₂", ylabelOffset: 26 }, A), c);
        label(ctx, "Deskriptorraum (2D statt 128D, Punkte ziehen)", A.x, 14, c);
        const ms = matches();
        if (useThr) learned.forEach((p) => {
          ctx.beginPath(); ctx.arc(P.X(p[0]), P.Y(p[1]), P.X(thr) - P.X(0), 0, 2 * Math.PI);
          ctx.strokeStyle = c.grid; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
        });
        ms.forEach((m) => {
          const p = learned[m.i], q = found[m.j];
          MV.line(ctx, [[P.X(p[0]), P.Y(p[1])], [P.X(q[0]), P.Y(q[1])]], m.ok ? c.s3 : c.s2, m.ok ? 2.5 : 1.5, m.ok ? null : [5, 4]);
        });
        learned.forEach((p, i) => { MV.circle(ctx, P.X(p[0]), P.Y(p[1]), 7, c.s1, c.bg, 1.5); MV.text(ctx, "d*" + i, P.X(p[0]) + 9, P.Y(p[1]) - 7, { size: 12, color: c.s1, bold: true }); });
        found.forEach((q, j) => {
          ctx.fillStyle = c.s4; ctx.fillRect(P.X(q[0]) - 6, P.Y(q[1]) - 6, 12, 12);
          ctx.strokeStyle = c.bg; ctx.lineWidth = 1.5; ctx.strokeRect(P.X(q[0]) - 6, P.Y(q[1]) - 6, 12, 12);
          MV.text(ctx, "d" + j, P.X(q[0]) + 9, P.Y(q[1]) + 14, { size: 12, color: c.s4, bold: true });
        });
        // Distanzmatrix
        const TX = 372, TY = 40, CW = 50, CH = 30;
        label(ctx, "ED(d*ᵢ, dⱼ), Zeile: gelernt, Spalte: gefunden", TX - 12, 14, c);
        found.forEach((q, j) => MV.text(ctx, "d" + j, TX + 34 + j * CW + CW / 2, TY + 2, { size: 12, color: c.s4, bold: true, align: "center" }));
        ms.forEach((m, i) => {
          const y = TY + 10 + i * CH;
          MV.text(ctx, "d*" + i, TX, y + 20, { size: 12, color: c.s1, bold: true });
          m.ds.forEach((d, j) => {
            const x = TX + 34 + j * CW;
            const isMin = j === m.j;
            if (isMin) { ctx.fillStyle = m.ok ? c.s3 : c.s2; ctx.globalAlpha = 0.2; ctx.fillRect(x, y, CW - 2, CH - 2); ctx.globalAlpha = 1; rect(ctx, x, y, CW - 2, CH - 2, m.ok ? c.s3 : c.s2, 2); }
            MV.text(ctx, fmt(d, 2), x + CW / 2 - 1, y + 19, { size: 12, color: isMin ? c.text : c.muted, bold: isMin, align: "center" });
          });
        });
        const y2 = TY + 10 + learned.length * CH + 22;
        ms.forEach((m, i) => MV.text(ctx, `d*${i} → d${m.j}  (ED ${fmt(m.d, 2)})  ${m.ok ? "Match" : "über Schwelle: kein Match"}`, TX, y2 + i * 18, { size: 12, color: m.ok ? c.ok : c.bad }));
        const used = {};
        ms.filter((m) => m.ok).forEach((m) => { used[m.j] = (used[m.j] || 0) + 1; });
        const dup = Object.keys(used).filter((k) => used[k] > 1);
        if (dup.length) MV.text(ctx, "d" + dup.join(", d") + " ist mehrfach zugeordnet: mehrdeutig", TX, y2 + learned.length * 18 + 4, { size: 12, color: c.warn, bold: true });
      }
    });
    function info() {
      v.readout.textContent = "Für jeden gelernten Deskriptor d*ᵢ wird die ED zu jedem gefundenen dⱼ berechnet. Die kürzeste Distanz (argmin in der Zeile) ist der Match." + (useThr ? ` Schwellwert ${fmt(thr, 2)}.` : "");
    }
    const toD = (p) => [cl((p.x - A.x) / A.w * D, 0, D), cl((A.y + A.h - p.y) / A.h * D, 0, D)];
    MV.drag(cv, {
      down(p) {
        const q = toD(p);
        const near = (arr) => arr.findIndex((a) => Math.hypot(a[0] - q[0], a[1] - q[1]) / D * A.w < 10);
        let i = near(learned);
        if (i >= 0) { drag = [learned, i]; return true; }
        i = near(found);
        if (i >= 0) { drag = [found, i]; return true; }
        return false;
      },
      move(p) { if (!drag) return; const q = toD(p); drag[0][drag[1]] = [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]; cv.draw(); },
      up() { drag = null; }
    });
    MV.checkbox(v.controls, { label: "Schwellwert verwenden", value: true, onchange(x) { useThr = x; cv.draw(); info(); } });
    MV.slider(v.controls, { label: "Schwellwert", min: 0.2, max: 5, step: 0.1, value: thr, digits: 1, oninput(x) { thr = x; cv.draw(); info(); } });
    MV.button(v.controls, "Zurücksetzen", () => {
      learned = [[2, 7], [5, 3], [8, 7], [3, 2]];
      found = [[2.6, 6.3], [5.6, 3.5], [7.2, 8.2], [9.2, 1.6], [3.6, 2.9]];
      cv.draw();
    });
    info();
  });
})();
