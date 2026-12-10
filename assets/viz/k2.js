/* Visualisierungen Kapitel 2, Grundlagen der Bildverarbeitung */
(function () {
  "use strict";
  const { M, fmt } = MV;

  function rect(ctx, x, y, w, h, fill, stroke, lw) {
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.strokeRect(x, y, w, h); }
  }
  const grey = (g) => { const v = Math.round(M.clamp(g, 0, 255)); return "rgb(" + v + "," + v + "," + v + ")"; };

  /* ---------- Faltung Schritt für Schritt ---------- */
  const KERNELS = {
    id: { name: "Identität", k: [0, 0, 0, 0, 1, 0, 0, 0, 0], n: 1, nt: "" },
    box: { name: "Box Blur", k: [1, 1, 1, 1, 1, 1, 1, 1, 1], n: 9, nt: "1/9" },
    gauss: { name: "Gaussian Blur", k: [1, 2, 1, 2, 4, 2, 1, 2, 1], n: 16, nt: "1/16" },
    sharp: { name: "Schärfen", k: [0, -1, 0, -1, 5, -1, 0, -1, 0], n: 1, nt: "" },
    sobel: { name: "Sobel x", k: [-1, 0, 1, -2, 0, 2, -1, 0, 1], n: 1, nt: "" },
    median: { name: "Median 3×3", k: null, n: 1, nt: "" }
  };
  const IMG = [
    [20, 20, 20, 30, 180, 180, 180],
    [20, 20, 20, 30, 180, 180, 180],
    [20, 250, 20, 30, 180, 180, 180],
    [20, 20, 20, 30, 180, 0, 180],
    [20, 20, 20, 30, 180, 180, 180],
    [20, 20, 20, 30, 180, 180, 180],
    [20, 20, 20, 30, 180, 180, 180]
  ];

  MV.viz("k2-faltung", function (v) {
    const s = { kern: "box", flip: true, step: 0, done: 0 };
    const N = 7, NO = 5;
    const win = (i) => ({ r: Math.floor(i / NO) + 1, c: (i % NO) + 1 });
    const patch = (r, c) => { const p = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) p.push(IMG[r + dy][c + dx]); return p; };
    function weights() {
      const K = KERNELS[s.kern];
      if (!K.k) return null;
      return s.flip ? K.k.slice().reverse() : K.k.slice();
    }
    function value(i) {
      const { r, c } = win(i);
      const p = patch(r, c);
      const K = KERNELS[s.kern];
      if (!K.k) return p.slice().sort((a, b) => a - b)[4];
      const w = weights();
      return p.reduce((acc, x, j) => acc + x * w[j], 0) / K.n;
    }
    const cv = MV.canvas(v.stage, {
      width: 640, height: 280, label: "Faltung auf einem 7×7-Grauwertbild",
      draw(ctx, w, h, c) {
        const cs = 32, ix = 12, iy = 40;
        const { r, c: cc } = win(s.step);
        MV.text(ctx, "Eingabe 7×7", ix, 24, { size: 12, color: c.muted, bold: true });
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          rect(ctx, ix + x * cs, iy + y * cs, cs, cs, grey(IMG[y][x]), c.bg, 1);
          MV.text(ctx, String(IMG[y][x]), ix + x * cs + cs / 2, iy + y * cs + cs / 2 + 4, { size: 11, align: "center", color: IMG[y][x] > 110 ? "#111" : "#eee" });
        }
        rect(ctx, ix + (cc - 1) * cs, iy + (r - 1) * cs, 3 * cs, 3 * cs, null, c.s4, 3);
        // Kernel und Produkte
        const mx = 252;
        const K = KERNELS[s.kern];
        const p = patch(r, cc);
        if (K.k) {
          const wts = weights();
          MV.text(ctx, (s.flip ? "Kernel gespiegelt " : "Kernel ") + K.nt, mx, 24, { size: 12, color: c.muted, bold: true });
          for (let j = 0; j < 9; j++) {
            const x = mx + (j % 3) * 34, y = 34 + Math.floor(j / 3) * 26;
            rect(ctx, x, y, 34, 26, c.surface, c.border, 1);
            MV.text(ctx, String(wts[j]), x + 17, y + 17, { size: 12, align: "center", color: wts[j] < 0 ? c.s2 : wts[j] > 0 ? c.s1 : c.muted, bold: true });
          }
          MV.text(ctx, "Produkte Pixel · Gewicht", mx, 136, { size: 12, color: c.muted, bold: true });
          for (let j = 0; j < 9; j++) {
            const x = mx + (j % 3) * 62, y = 144 + Math.floor(j / 3) * 26;
            rect(ctx, x, y, 62, 26, c.surface, c.border, 1);
            MV.text(ctx, p[j] + "·" + wts[j], x + 31, y + 17, { size: 11, align: "center", color: wts[j] === 0 ? c.muted : c.text });
          }
          const sum = p.reduce((a, x, j) => a + x * wts[j], 0);
          MV.text(ctx, "Σ = " + sum + (K.n > 1 ? ",  " + sum + "/" + K.n + " = " + fmt(sum / K.n, 1) : ""), mx, 244, { size: 13, color: c.text, bold: true });
        } else {
          MV.text(ctx, "Fensterwerte sortiert", mx, 24, { size: 12, color: c.muted, bold: true });
          const so = p.slice().sort((a, b) => a - b);
          for (let j = 0; j < 9; j++) {
            const x = mx + (j % 3) * 62, y = 34 + Math.floor(j / 3) * 30;
            rect(ctx, x, y, 62, 30, j === 4 ? c.s4 : c.surface, c.border, 1);
            MV.text(ctx, String(so[j]), x + 31, y + 20, { size: 13, align: "center", color: j === 4 ? "#111" : c.text, bold: j === 4 });
          }
          MV.text(ctx, "Median = 5. von 9 Werten = " + so[4], mx, 144, { size: 13, color: c.text, bold: true });
          MV.text(ctx, "Ausreißer (0 oder 250) landen", mx, 170, { size: 11, color: c.muted });
          MV.text(ctx, "am Rand der Sortierung.", mx, 186, { size: 11, color: c.muted });
        }
        // Ausgabe
        const ox = 452, oy = 40 + cs;
        MV.text(ctx, "Ausgabe (nur gültige 5×5)", ox, 24, { size: 12, color: c.muted, bold: true });
        for (let i = 0; i < NO * NO; i++) {
          const x = ox + (i % NO) * cs, y = oy + Math.floor(i / NO) * cs;
          if (i <= s.done) {
            const val = value(i);
            const disp = s.kern === "sobel" ? 128 + val / 4 : val;
            rect(ctx, x, y, cs, cs, grey(disp), c.bg, 1);
            MV.text(ctx, fmt(val, 0), x + cs / 2, y + cs / 2 + 4, { size: 10, align: "center", color: disp > 110 ? "#111" : "#eee" });
          } else rect(ctx, x, y, cs, cs, c.surface, c.border, 1);
        }
        rect(ctx, ox + (cc - 1) * cs, oy + (r - 1) * cs, cs, cs, null, c.s4, 3);
        if (s.kern === "sobel") MV.text(ctx, "Anzeige: 128 + Wert/4", ox, oy + NO * cs + 18, { size: 10, color: c.muted });
      }
    });
    function info() {
      const { r, c } = win(s.step);
      const val = value(s.step);
      const K = KERNELS[s.kern];
      let t = `Position Zeile ${r}, Spalte ${c} (Index ab 0):  ${K.name} → ${fmt(val, 2)}`;
      if (K.k && (s.kern === "sobel")) t += s.flip ? "\nEchte Faltung (Kernel gespiegelt, wie Folie 13). OpenCV filter2D rechnet ohne Spiegeln und liefert das umgekehrte Vorzeichen." : "\nKorrelation ohne Spiegeln (wie OpenCV filter2D). Mit Spiegeln wechselt bei Sobel das Vorzeichen.";
      else if (K.k) t += "\nDer Kernel ist punktsymmetrisch. Spiegeln ändert hier nichts.";
      if (val < 0 || val > 255) t += "\nWert liegt außerhalb 0…255. Für ein 8-Bit-Bild wird er abgeschnitten oder skaliert.";
      v.readout.textContent = t;
    }
    function upd() { cv.draw(); info(); }
    let acc = 0;
    const anim = MV.loop((dt) => {
      acc += dt;
      if (acc < 0.45) return;
      acc = 0;
      if (s.step >= NO * NO - 1) { playBtn.textContent = "▶ Abspielen"; return false; }
      s.step++; s.done = Math.max(s.done, s.step); upd();
    });
    cv.cvs.addEventListener("click", (ev) => {
      const p = cv.toLocal(ev);
      const x = Math.floor((p.x - 12) / 32), y = Math.floor((p.y - 40) / 32);
      if (x >= 1 && x <= 5 && y >= 1 && y <= 5) { s.step = (y - 1) * NO + (x - 1); s.done = Math.max(s.done, s.step); upd(); }
    });
    MV.select(v.controls, {
      label: "Kernel",
      options: Object.entries(KERNELS).map(([k, o]) => [k, o.name]),
      value: s.kern,
      onchange(x) { s.kern = x; upd(); }
    });
    MV.checkbox(v.controls, { label: "Kernel spiegeln (Faltung wie Folie 13)", value: true, onchange(x) { s.flip = x; upd(); } });
    MV.button(v.controls, "◀ Schritt", () => { anim.stop(); playBtn.textContent = "▶ Abspielen"; s.step = Math.max(0, s.step - 1); upd(); });
    MV.button(v.controls, "Schritt ▶", () => { anim.stop(); playBtn.textContent = "▶ Abspielen"; s.step = Math.min(NO * NO - 1, s.step + 1); s.done = Math.max(s.done, s.step); upd(); });
    const playBtn = MV.button(v.controls, "▶ Abspielen", function () {
      if (anim.running) { anim.stop(); this.textContent = "▶ Abspielen"; return; }
      if (s.step >= NO * NO - 1) { s.step = 0; s.done = 0; }
      this.textContent = "❚❚ Pause";
      anim.start();
    }, "primary");
    MV.button(v.controls, "Alles berechnen", () => { anim.stop(); playBtn.textContent = "▶ Abspielen"; s.done = NO * NO - 1; upd(); });
    MV.button(v.controls, "Zurücksetzen", () => { anim.stop(); playBtn.textContent = "▶ Abspielen"; s.step = 0; s.done = 0; upd(); });
    info();
  });

  /* ---------- Synthetische Logo-Szene ---------- */
  const SW = 150, SH = 90;
  let SCENE = null;
  function scene() {
    if (SCENE) return SCENE;
    const off = document.createElement("canvas");
    off.width = SW; off.height = SH;
    const g = off.getContext("2d");
    g.fillStyle = "rgb(242,242,242)"; g.fillRect(0, 0, SW, SH);
    g.fillStyle = "rgb(130,165,45)"; g.fillRect(12, 8, 34, 20);
    g.fillStyle = "rgb(118,118,120)"; g.fillRect(12, 32, 118, 21);
    g.fillStyle = "rgb(30,85,150)"; g.fillRect(12, 57, 54, 20);
    g.fillStyle = "rgb(125,125,125)"; g.fillRect(84, 60, 14, 14);
    g.fillStyle = "rgb(25,100,200)"; g.beginPath(); g.arc(122, 70, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgb(255,255,255)";
    g.font = "bold 15px sans-serif"; g.textBaseline = "middle";
    g.fillText("FH", 16, 19);
    g.font = "bold 14px sans-serif";
    g.fillText("TECHNIKUM", 16, 43);
    g.fillText("WIEN", 16, 68);
    g.fillStyle = "rgb(110,110,110)";
    g.font = "7px sans-serif";
    g.fillText("University of", 52, 13);
    g.fillText("Applied Sciences", 52, 23);
    const data = g.getImageData(0, 0, SW, SH).data;
    const rnd = M.rng(7);
    const px = new Float32Array(SW * SH * 3);
    for (let i = 0; i < SW * SH; i++) for (let k = 0; k < 3; k++) px[i * 3 + k] = data[i * 4 + k] + (rnd() - 0.5) * 10;
    const label = new Uint8Array(SW * SH);
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      if (x >= 12 && x < 130 && y >= 32 && y < 53) label[y * SW + x] = 1;
      if (Math.hypot(x + 0.5 - 122, y + 0.5 - 70) < 9) label[y * SW + x] = 2;
    }
    SCENE = { px, label };
    return SCENE;
  }
  function rgb2hsvCv(r, g, b) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d > 0) {
      if (mx === r) h = 60 * (((g - b) / d) % 6);
      else if (mx === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    if (h < 0) h += 360;
    return [h / 2, mx > 0 ? d / mx * 255 : 0, mx];
  }
  function pixels(bright) {
    const { px } = scene();
    const out = new Uint8ClampedArray(SW * SH * 3);
    for (let i = 0; i < out.length; i++) out[i] = Math.round(px[i] * bright);
    return out;
  }
  function maskRGB(p, lo, hi) {
    const m = new Uint8Array(SW * SH);
    for (let i = 0; i < SW * SH; i++) {
      let ok = true;
      for (let k = 0; k < 3; k++) if (p[i * 3 + k] < lo[k] || p[i * 3 + k] > hi[k]) ok = false;
      m[i] = ok ? 1 : 0;
    }
    return m;
  }
  function maskHSV(p, lo, hi) {
    const m = new Uint8Array(SW * SH);
    for (let i = 0; i < SW * SH; i++) {
      const h = rgb2hsvCv(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      let ok = true;
      for (let k = 0; k < 3; k++) if (h[k] < lo[k] || h[k] > hi[k]) ok = false;
      m[i] = ok ? 1 : 0;
    }
    return m;
  }
  function toCanvas(fill) {
    const off = document.createElement("canvas");
    off.width = SW; off.height = SH;
    const g = off.getContext("2d");
    const im = g.createImageData(SW, SH);
    for (let i = 0; i < SW * SH; i++) {
      const c = fill(i);
      im.data[i * 4] = c[0]; im.data[i * 4 + 1] = c[1]; im.data[i * 4 + 2] = c[2]; im.data[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return off;
  }
  function blit(ctx, off, x, y, w, h) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, x, y, w, h);
    ctx.restore();
  }
  function score(m, lab) {
    let hit = 0, tot = 0, fa = 0;
    for (let i = 0; i < m.length; i++) {
      if (scene().label[i] === lab) { tot++; if (m[i]) hit++; } else if (m[i]) fa++;
    }
    return { quote: hit / tot, fa };
  }

  /* ---------- Schwellwerte RGB gegen HSV ---------- */
  MV.viz("k2-schwelle", function (v) {
    const PRE = {
      grau: { name: "Grau (TECHNIKUM)", lab: 1, rlo: [100, 100, 100], rhi: [180, 180, 180], hlo: [0, 0, 60], hhi: [180, 40, 200] },
      blau: { name: "Blau (Marker)", lab: 2, rlo: [0, 60, 130], rhi: [80, 140, 255], hlo: [100, 150, 40], hhi: [115, 255, 255] }
    };
    const s = { b: 1, pre: "grau", rlo: [100, 100, 100], rhi: [180, 180, 180], hlo: [0, 0, 60], hhi: [180, 40, 200] };
    let last = null;
    const cv = MV.canvas(v.stage, {
      width: 640, height: 430, label: "Schwellwertbildung in RGB und HSV",
      draw(ctx, w, h, c) {
        const p = pixels(s.b);
        const mr = maskRGB(p, s.rlo, s.rhi), mh = maskHSV(p, s.hlo, s.hhi);
        last = { mr, mh };
        const pw = 300, ph = 180;
        const pos = [[10, 26], [330, 26], [10, 240], [330, 240]];
        const titles = ["Kamerabild, Helligkeit × " + fmt(s.b, 2), "S-Kanal (dunkel = geringe Sättigung)", "Maske RGB: inRange(img, lower, upper)", "Maske HSV: inRange(hsv, lower, upper)"];
        const imgs = [
          toCanvas((i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]),
          toCanvas((i) => { const q = rgb2hsvCv(p[i * 3], p[i * 3 + 1], p[i * 3 + 2])[1]; return [q, q, q]; }),
          toCanvas((i) => (mr[i] ? [255, 255, 255] : [0, 0, 0])),
          toCanvas((i) => (mh[i] ? [255, 255, 255] : [0, 0, 0]))
        ];
        for (let k = 0; k < 4; k++) {
          MV.text(ctx, titles[k], pos[k][0], pos[k][1] - 8, { size: 12, color: c.muted, bold: true });
          blit(ctx, imgs[k], pos[k][0], pos[k][1], pw, ph);
          rect(ctx, pos[k][0], pos[k][1], pw, ph, null, c.border, 1);
        }
      }
    });
    function info() {
      if (!last) return;
      const lab = PRE[s.pre].lab;
      const a = score(last.mr, lab), b = score(last.mh, lab);
      const what = lab === 1 ? "TECHNIKUM-Balken" : "blauen Marker";
      v.readout.textContent =
        `RGB lower (${s.rlo.join(", ")}), upper (${s.rhi.join(", ")})   HSV lower (${s.hlo.join(", ")}), upper (${s.hhi.join(", ")})\n` +
        `Treffer im ${what}: RGB ${fmt(a.quote * 100, 0)} %, HSV ${fmt(b.quote * 100, 0)} %\n` +
        `Pixel außerhalb, die trotzdem passen: RGB ${a.fa}, HSV ${b.fa}`;
    }
    function upd() { cv.draw(); info(); }
    const sl = {};
    MV.select(v.controls, {
      label: "Ziel",
      options: Object.entries(PRE).map(([k, o]) => [k, o.name]),
      value: s.pre,
      onchange(x) {
        s.pre = x;
        const P = PRE[x];
        s.rlo = P.rlo.slice(); s.rhi = P.rhi.slice(); s.hlo = P.hlo.slice(); s.hhi = P.hhi.slice();
        ["R", "G", "B"].forEach((n, k) => { sl["rlo" + k].set(s.rlo[k]); sl["rhi" + k].set(s.rhi[k]); });
        ["H", "S", "V"].forEach((n, k) => { sl["hlo" + k].set(s.hlo[k]); sl["hhi" + k].set(s.hhi[k]); });
        upd();
      }
    });
    const bs = MV.slider(v.controls, { label: "<strong>Helligkeit der Szene</strong>", min: 0.3, max: 1.3, step: 0.01, value: 1, oninput(x) { s.b = x; upd(); } });
    MV.button(v.controls, "Helligkeit 0,5", () => { s.b = 0.5; bs.set(0.5); upd(); }, "small");
    MV.button(v.controls, "Helligkeit 1", () => { s.b = 1; bs.set(1); upd(); }, "small");
    ["R", "G", "B"].forEach((n, k) => {
      sl["rlo" + k] = MV.slider(v.controls, { label: n + " min", min: 0, max: 255, value: s.rlo[k], digits: 0, oninput(x) { s.rlo[k] = x; upd(); } });
      sl["rhi" + k] = MV.slider(v.controls, { label: n + " max", min: 0, max: 255, value: s.rhi[k], digits: 0, oninput(x) { s.rhi[k] = x; upd(); } });
    });
    [["H", 180], ["S", 255], ["V", 255]].forEach(([n, mx], k) => {
      sl["hlo" + k] = MV.slider(v.controls, { label: n + " min (HSV)", min: 0, max: mx, value: s.hlo[k], digits: 0, oninput(x) { s.hlo[k] = x; upd(); } });
      sl["hhi" + k] = MV.slider(v.controls, { label: n + " max (HSV)", min: 0, max: mx, value: s.hhi[k], digits: 0, oninput(x) { s.hhi[k] = x; upd(); } });
    });
    cv.draw();
    info();
  });

  /* ---------- Maske, Konturen, Bounding Boxes ---------- */
  function regions(m) {
    const lab = new Int32Array(SW * SH);
    const out = [];
    let id = 0;
    for (let i = 0; i < SW * SH; i++) {
      if (!m[i] || lab[i]) continue;
      id++;
      const st = [i];
      lab[i] = id;
      let x0 = SW, y0 = SH, x1 = 0, y1 = 0, n = 0;
      while (st.length) {
        const j = st.pop();
        const x = j % SW, y = (j / SW) | 0;
        n++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= SW || yy >= SH) continue;
          const q = yy * SW + xx;
          if (m[q] && !lab[q]) { lab[q] = id; st.push(q); }
        }
      }
      out.push({ id, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, n });
    }
    return { lab, out };
  }

  MV.viz("k2-konturen", function (v) {
    const s = { quelle: "hsv", amin: 300, rmin: 3, filter: true };
    let res = null;
    function compute() {
      const p = pixels(1);
      const m = s.quelle === "hsv" ? maskHSV(p, [0, 0, 60], [180, 40, 200]) : maskRGB(p, [100, 100, 100], [180, 180, 180]);
      const r = regions(m);
      r.out.forEach((b) => { b.ar = b.w / b.h; b.ok = !s.filter || (b.n >= s.amin && b.ar >= s.rmin); });
      res = { p, m, r };
    }
    const cv = MV.canvas(v.stage, {
      width: 640, height: 260, label: "Konturen und Bounding Boxes",
      draw(ctx, w, h, c) {
        if (!res) return;
        const { p, m, r } = res;
        const pw = 300, ph = 180, sc = pw / SW;
        const pos = [[10, 30], [330, 30]];
        MV.text(ctx, "Maske mit Regionsrändern", 10, 20, { size: 12, color: c.muted, bold: true });
        MV.text(ctx, "Bounding Boxes im Bild", 330, 20, { size: 12, color: c.muted, bold: true });
        const edge = (i) => {
          if (!m[i]) return false;
          const x = i % SW, y = (i / SW) | 0;
          return x === 0 || y === 0 || x === SW - 1 || y === SH - 1 || !m[i - 1] || !m[i + 1] || !m[i - SW] || !m[i + SW];
        };
        blit(ctx, toCanvas((i) => (edge(i) ? [40, 200, 90] : m[i] ? [235, 235, 235] : [0, 0, 0])), pos[0][0], pos[0][1], pw, ph);
        blit(ctx, toCanvas((i) => [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]), pos[1][0], pos[1][1], pw, ph);
        r.out.forEach((b) => {
          const x = pos[1][0] + b.x * sc, y = pos[1][1] + b.y * sc;
          ctx.save();
          ctx.strokeStyle = b.ok ? c.ok : c.bad;
          ctx.lineWidth = b.ok ? 2.5 : 1;
          if (!b.ok) ctx.setLineDash([3, 2]);
          ctx.strokeRect(x, y, b.w * sc, b.h * sc);
          ctx.restore();
        });
        rect(ctx, pos[0][0], pos[0][1], pw, ph, null, c.border, 1);
        rect(ctx, pos[1][0], pos[1][1], pw, ph, null, c.border, 1);
        MV.text(ctx, "grün: erfüllt die Filter, rot gestrichelt: verworfen", 330, 232, { size: 11, color: c.muted });
      }
    });
    function info() {
      const all = res.r.out.slice().sort((a, b) => b.n - a.n);
      const kept = all.filter((b) => b.ok);
      let t = `${all.length} Regionen gefunden, ${kept.length} behalten.  Filter: Fläche ≥ ${s.amin} px, w/h ≥ ${fmt(s.rmin, 1)}\n`;
      t += "  x    y    w    h   Fläche   w/h\n";
      all.slice(0, 6).forEach((b) => {
        t += `${String(b.x).padStart(3)}  ${String(b.y).padStart(3)}  ${String(b.w).padStart(3)}  ${String(b.h).padStart(3)}   ${String(b.n).padStart(5)}   ${fmt(b.ar, 2).padStart(5)}  ${b.ok ? "✓" : "✗"}\n`;
      });
      if (all.length > 6) t += `… und ${all.length - 6} kleine Regionen (Buchstaben, Rauschen)`;
      v.readout.textContent = t;
    }
    function upd() { compute(); cv.draw(); info(); }
    MV.select(v.controls, { label: "Maske", options: [["hsv", "HSV: S ≤ 40, 60 ≤ V ≤ 200"], ["rgb", "RGB: 100…180 in allen Kanälen"]], value: "hsv", onchange(x) { s.quelle = x; upd(); } });
    MV.slider(v.controls, { label: "min. Fläche", min: 0, max: 2000, step: 10, value: s.amin, digits: 0, unit: "px", oninput(x) { s.amin = x; upd(); } });
    MV.slider(v.controls, { label: "min. Seitenverhältnis w/h", min: 0.5, max: 8, step: 0.1, value: s.rmin, digits: 1, oninput(x) { s.rmin = x; upd(); } });
    MV.checkbox(v.controls, { label: "Filter anwenden", value: true, onchange(x) { s.filter = x; upd(); } });
    upd();
  });
})();
