/* Visualisierungen Kapitel 1, Einführung */
(function () {
  "use strict";
  const { M, fmt } = MV;

  function rect(ctx, x, y, w, h, fill, stroke, lw) {
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.strokeRect(x, y, w, h); }
  }

  function hsv2rgb(h, s, v) {
    const c = v * s;
    const hp = ((h % 360) + 360) % 360 / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r = 0, g = 0, b = 0;
    if (hp < 1) { r = c; g = x; } else if (hp < 2) { r = x; g = c; } else if (hp < 3) { g = c; b = x; }
    else if (hp < 4) { g = x; b = c; } else if (hp < 5) { r = x; b = c; } else { r = c; b = x; }
    const m = v - c;
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }
  const par = (x) => (x < 0 ? "(" + fmt(x, 2) + ")" : fmt(x, 2));
  const rgbStr = (p) => "rgb(" + p[0] + "," + p[1] + "," + p[2] + ")";

  /* ---------- Lochkamera ---------- */
  MV.viz("k1-lochkamera", function (v) {
    const W = 640, H = 480;
    const s = { fx: 500, fy: 500, cx: 320, cy: 240, X: 0.2, Y: -0.1, Z: 2, schnitt: "xz", real: true };
    const K = 0.0016;
    const view = { x0: 70, y0: 180, sz: 72, sl: 72, zmax: 4.6 };
    const lat = () => (s.schnitt === "xz" ? s.X : s.Y);
    const f = () => (s.schnitt === "xz" ? s.fx : s.fy);
    const c0 = () => (s.schnitt === "xz" ? s.cx : s.cy);
    const N = () => (s.schnitt === "xz" ? W : H);
    const PX = (z) => view.x0 + z * view.sz;
    const PY = (l) => view.y0 + l * view.sl;
    const uv = () => ({ u: s.fx * s.X / s.Z + s.cx, v: s.fy * s.Y / s.Z + s.cy });

    const cv = MV.canvas(v.stage, {
      width: 640, height: 360, label: "Lochkameramodell, Seitenansicht und Bild",
      draw(ctx, w, h, c) {
        const ax = s.schnitt === "xz" ? "X" : "Y";
        MV.text(ctx, "Schnitt " + ax + "–Z (" + ax + " nach unten, Z nach vorne)", 12, 20, { size: 12, color: c.muted, bold: true });
        MV.arrow(ctx, view.x0, view.y0, PX(view.zmax), view.y0, c.grid, 1.5);
        MV.text(ctx, "Z", PX(view.zmax) - 4, view.y0 - 8, { size: 12, color: c.muted });
        MV.arrow(ctx, view.x0, 40, view.x0, 330, c.grid, 1.5);
        MV.text(ctx, ax, view.x0 + 6, 328, { size: 12, color: c.muted });
        for (let z = 1; z <= 4; z++) MV.text(ctx, z + " m", PX(z), view.y0 + 16, { size: 10, color: c.muted, align: "center" });
        // virtuelle Bildebene vor dem Projektionszentrum
        const zp = f() * K;
        const top = -c0() * K, bot = (N() - c0()) * K;
        MV.line(ctx, [[view.x0, view.y0], [PX(view.zmax), PY(top / zp * view.zmax)]], c.grid, 1, [4, 4]);
        MV.line(ctx, [[view.x0, view.y0], [PX(view.zmax), PY(bot / zp * view.zmax)]], c.grid, 1, [4, 4]);
        MV.line(ctx, [[PX(zp), PY(top)], [PX(zp), PY(bot)]], c.accent, 4);
        MV.text(ctx, "virtuelle Bildebene", PX(zp) + 6, PY(bot) + 14, { size: 11, color: c.accent });
        MV.text(ctx, "0", PX(zp) - 6, PY(top) + 4, { size: 10, color: c.accent, align: "right" });
        MV.text(ctx, String(N()), PX(zp) - 6, PY(bot) + 4, { size: 10, color: c.accent, align: "right" });
        if (s.real) {
          MV.line(ctx, [[PX(-zp), PY(-top)], [PX(-zp), PY(-bot)]], c.muted, 3, [5, 3]);
          MV.text(ctx, "reale Bildebene", PX(-zp) - 6, PY(-top) + 16, { size: 10, color: c.muted, align: "left" });
        }
        // Strahl durch das Loch
        const L = lat();
        const hit = L / s.Z * zp;
        const zEnd = Math.max(s.Z, zp);
        MV.line(ctx, [[PX(zEnd), PY(L / s.Z * zEnd)], [PX(s.real ? -zp : 0), PY(s.real ? -hit : 0)]], c.s4, 1.8);
        MV.circle(ctx, PX(zp), PY(hit), 4.5, c.s4);
        if (s.real) MV.circle(ctx, PX(-zp), PY(-hit), 3.5, c.s4);
        ctx.fillStyle = c.text;
        ctx.beginPath(); ctx.moveTo(view.x0, view.y0); ctx.lineTo(view.x0 - 26, view.y0 - 16); ctx.lineTo(view.x0 - 26, view.y0 + 16); ctx.closePath();
        ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1;
        MV.circle(ctx, view.x0, view.y0, 4, c.text);
        MV.text(ctx, "Loch", view.x0 + 6, view.y0 - 8, { size: 10, color: c.muted });
        MV.line(ctx, [[PX(zp), PY(0)], [PX(zp) + 12, PY(0)]], c.s2, 2);
        MV.circle(ctx, PX(s.Z), PY(L), 8, c.s1, c.surface, 2);
        MV.text(ctx, "P", PX(s.Z) + 11, PY(L) - 8, { size: 13, color: c.s1, bold: true });
        // Bildfenster
        const bx = 412, by = 70, bw = 216, bh = bw * H / W;
        MV.text(ctx, "Bild 640 × 480 px", bx, by - 18, { size: 12, color: c.muted, bold: true });
        rect(ctx, bx, by, bw, bh, c.surface, c.muted, 1.5);
        ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
        for (let g = 80; g < W; g += 80) MV.line(ctx, [[bx + g / W * bw, by], [bx + g / W * bw, by + bh]], c.grid, 1);
        for (let g = 80; g < H; g += 80) MV.line(ctx, [[bx, by + g / H * bh], [bx + bw, by + g / H * bh]], c.grid, 1);
        const sx = (u) => bx + u / W * bw, sy = (vv) => by + vv / H * bh;
        MV.line(ctx, [[sx(W / 2), sy(H / 2) - 5], [sx(W / 2), sy(H / 2) + 5]], c.muted, 1);
        MV.line(ctx, [[sx(W / 2) - 5, sy(H / 2)], [sx(W / 2) + 5, sy(H / 2)]], c.muted, 1);
        MV.line(ctx, [[sx(s.cx) - 7, sy(s.cy)], [sx(s.cx) + 7, sy(s.cy)]], c.s2, 2);
        MV.line(ctx, [[sx(s.cx), sy(s.cy) - 7], [sx(s.cx), sy(s.cy) + 7]], c.s2, 2);
        const p = uv();
        MV.circle(ctx, sx(p.u), sy(p.v), 5.5, c.s1, c.surface, 1.5);
        ctx.restore();
        MV.text(ctx, "(0, 0)", bx, by - 2, { size: 10, color: c.muted, align: "right" });
        MV.text(ctx, "u →", bx + bw, by - 2, { size: 10, color: c.muted, align: "right" });
        MV.text(ctx, "v ↓", bx - 4, by + bh, { size: 10, color: c.muted, align: "right" });
        MV.text(ctx, "+ Hauptpunkt (cx, cy)", bx, by + bh + 34, { size: 11, color: c.s2 });
        MV.text(ctx, "● projizierter Punkt (u, v)", bx, by + bh + 52, { size: 11, color: c.s1 });
        MV.text(ctx, "Kreuz grau: Bildmitte (320, 240)", bx, by + bh + 70, { size: 11, color: c.muted });
      }
    });

    function info() {
      const p = uv();
      const inside = p.u >= 0 && p.u < W && p.v >= 0 && p.v < H && s.Z > 0;
      v.readout.textContent =
        `u = fx·X/Z + cx = ${fmt(s.fx, 0)}·${par(s.X)}/${fmt(s.Z, 2)} + ${fmt(s.cx, 0)} = ${fmt(p.u, 1)} px\n` +
        `v = fy·Y/Z + cy = ${fmt(s.fy, 0)}·${par(s.Y)}/${fmt(s.Z, 2)} + ${fmt(s.cy, 0)} = ${fmt(p.v, 1)} px\n` +
        (inside ? "Punkt liegt im Bild." : "Punkt liegt außerhalb des Bildes.");
    }
    function upd() { cv.draw(); info(); }

    let dragging = false;
    MV.drag(cv, {
      down(p) {
        const L = lat();
        dragging = Math.hypot(p.x - PX(s.Z), p.y - PY(L)) < 18;
        return dragging;
      },
      move(p) {
        s.Z = M.clamp((p.x - view.x0) / view.sz, 0.5, 4.5);
        const l = M.clamp((p.y - view.y0) / view.sl, -1.8, 1.8);
        if (s.schnitt === "xz") { s.X = l; sl.X.set(l); } else { s.Y = l; sl.Y.set(l); }
        sl.Z.set(s.Z);
        upd();
      }
    });

    const sl = {};
    MV.select(v.controls, { label: "Schnitt", options: [["xz", "X–Z (für u)"], ["yz", "Y–Z (für v)"]], value: "xz", onchange(x) { s.schnitt = x; upd(); } });
    sl.fx = MV.slider(v.controls, { label: "f<sub>x</sub>", min: 200, max: 1000, step: 10, value: s.fx, digits: 0, unit: "px", oninput(x) { s.fx = x; upd(); } });
    sl.fy = MV.slider(v.controls, { label: "f<sub>y</sub>", min: 200, max: 1000, step: 10, value: s.fy, digits: 0, unit: "px", oninput(x) { s.fy = x; upd(); } });
    sl.cx = MV.slider(v.controls, { label: "c<sub>x</sub>", min: 160, max: 480, step: 5, value: s.cx, digits: 0, unit: "px", oninput(x) { s.cx = x; upd(); } });
    sl.cy = MV.slider(v.controls, { label: "c<sub>y</sub>", min: 120, max: 360, step: 5, value: s.cy, digits: 0, unit: "px", oninput(x) { s.cy = x; upd(); } });
    sl.X = MV.slider(v.controls, { label: "X", min: -1.8, max: 1.8, step: 0.01, value: s.X, unit: "m", oninput(x) { s.X = x; upd(); } });
    sl.Y = MV.slider(v.controls, { label: "Y", min: -1.8, max: 1.8, step: 0.01, value: s.Y, unit: "m", oninput(x) { s.Y = x; upd(); } });
    sl.Z = MV.slider(v.controls, { label: "Z", min: 0.5, max: 4.5, step: 0.01, value: s.Z, unit: "m", oninput(x) { s.Z = x; upd(); } });
    MV.checkbox(v.controls, { label: "reale Bildebene hinter dem Loch", value: true, onchange(x) { s.real = x; upd(); } });
    info();
  });

  /* ---------- Radiale Verzeichnung ---------- */
  MV.viz("k1-verzeichnung", function (v) {
    const s = { k1: -0.25, k2: 0, k3: 0 };
    const f = 500, W = 640, H = 480;
    const fac = (r2) => 1 + s.k1 * r2 + s.k2 * r2 * r2 + s.k3 * r2 * r2 * r2;
    const cv = MV.canvas(v.stage, {
      width: 640, height: 360, label: "Radial verzeichnetes Raster",
      draw(ctx, w, h, c) {
        const sc = 0.62;
        const fx0 = 14, fy0 = 30, fw = W * sc, fh = H * sc;
        MV.text(ctx, "Bild 640 × 480 px, f = 500 px", fx0, 20, { size: 12, color: c.muted, bold: true });
        rect(ctx, fx0, fy0, fw, fh, c.surface, c.muted, 1.2);
        const map = (x, y) => [fx0 + (f * x + W / 2) * sc, fy0 + (f * y + H / 2) * sc];
        const dist = (x, y) => { const k = fac(x * x + y * y); return map(x * k, y * k); };
        ctx.save(); ctx.beginPath(); ctx.rect(fx0, fy0, fw, fh); ctx.clip();
        const xs = [], ys = [];
        for (let i = -8; i <= 8; i++) xs.push(i * 0.08);
        for (let j = -6; j <= 6; j++) ys.push(j * 0.08);
        xs.forEach((x) => { MV.line(ctx, ys.map((y) => map(x, y)), c.grid, 1); });
        ys.forEach((y) => { MV.line(ctx, xs.map((x) => map(x, y)), c.grid, 1); });
        xs.forEach((x) => { const pts = []; for (let y = -0.48; y <= 0.4801; y += 0.01) pts.push(dist(x, y)); MV.line(ctx, pts, c.s1, 1.5); });
        ys.forEach((y) => { const pts = []; for (let x = -0.64; x <= 0.6401; x += 0.01) pts.push(dist(x, y)); MV.line(ctx, pts, c.s1, 1.5); });
        ctx.restore();
        const p0 = map(0.64, 0.48), p1 = dist(0.64, 0.48);
        MV.circle(ctx, p1[0], p1[1], 4, c.s2);
        void p0;
        // s(r)
        const P = MV.plot(ctx, { x: 460, y: 40, w: 160, h: 240, xmin: 0, xmax: 0.8, ymin: 0.7, ymax: 1.3, xticks: [0, 0.4, 0.8], yticks: [0.7, 0.85, 1, 1.15, 1.3], xdigits: 1, ydigits: 2, xlabel: "r (normiert)", ylabel: "Faktor s", ylabelOffset: 34 }, c);
        P.clip();
        MV.line(ctx, [[P.X(0), P.Y(1)], [P.X(0.8), P.Y(1)]], c.muted, 1, [4, 4]);
        const pts = [];
        for (let r = 0; r <= 0.8001; r += 0.01) pts.push([P.X(r), P.Y(fac(r * r))]);
        MV.line(ctx, pts, c.s1, 2.2);
        const rc = Math.hypot(0.64, 0.48);
        MV.circle(ctx, P.X(rc), P.Y(fac(rc * rc)), 4, c.s2);
        P.unclip();
        MV.text(ctx, "rote Marke: Bildecke, r = 0,80", 460, 335, { size: 11, color: c.s2 });
      }
    });
    function info() {
      const r2 = 0.64 * 0.64 + 0.48 * 0.48;
      const k = fac(r2);
      const du = (k - 1) * Math.hypot(320, 240);
      const art = Math.abs(k - 1) < 0.005 ? "kaum Verzeichnung" : k < 1 ? "tonnenförmig (Barrel), Ecken wandern nach innen" : "kissenförmig (Pincushion), Ecken wandern nach außen";
      v.readout.textContent =
        `s = 1 + k1·r² + k2·r⁴ + k3·r⁶,  Bildecke r² = ${fmt(r2, 2)}:  s = ${fmt(k, 4)}\n` +
        `Verschiebung der Ecke: ${fmt(du, 1)} px radial  →  ${art}`;
    }
    const sl = {};
    function setAll(a, b, d) { s.k1 = a; s.k2 = b; s.k3 = d; sl.k1.set(a); sl.k2.set(b); sl.k3.set(d); cv.draw(); info(); }
    MV.select(v.controls, {
      label: "Beispiel",
      options: [["barrel", "tonnenförmig (k₁ < 0)"], ["pin", "kissenförmig (k₁ > 0)"], ["mix", "gemischt (k₁ < 0, k₂ > 0)"], ["null", "keine Verzeichnung"]],
      value: "barrel",
      onchange(x) {
        if (x === "barrel") setAll(-0.25, 0, 0);
        if (x === "pin") setAll(0.25, 0, 0);
        if (x === "mix") setAll(-0.45, 0.4, 0);
        if (x === "null") setAll(0, 0, 0);
      }
    });
    sl.k1 = MV.slider(v.controls, { label: "k<sub>1</sub>", min: -0.5, max: 0.5, step: 0.01, value: s.k1, oninput(x) { s.k1 = x; cv.draw(); info(); } });
    sl.k2 = MV.slider(v.controls, { label: "k<sub>2</sub>", min: -0.5, max: 0.5, step: 0.01, value: s.k2, oninput(x) { s.k2 = x; cv.draw(); info(); } });
    sl.k3 = MV.slider(v.controls, { label: "k<sub>3</sub>", min: -0.5, max: 0.5, step: 0.01, value: s.k3, oninput(x) { s.k3 = x; cv.draw(); info(); } });
    info();
  });

  /* ---------- Stereo ---------- */
  MV.viz("k1-stereo", function (v) {
    const s = { f: 700, B: 0.12, X: 0.05, Z: 2, round: false };
    const zp = 0.55;
    const top = MV.canvas(v.stage, {
      width: 420, height: 340, label: "Stereokamera von oben",
      draw(ctx, w, h, c) {
        const sxs = 560, szs = 58;
        const ox = w / 2 - (s.B / 2) * sxs, oy = h - 50;
        const X = (x) => ox + x * sxs, Y = (z) => oy - z * szs;
        MV.text(ctx, "Draufsicht (seitlich gestreckt)", 10, 18, { size: 12, color: c.muted, bold: true });
        for (let z = 1; z <= 4; z++) { MV.line(ctx, [[0, Y(z)], [w, Y(z)]], c.grid, 1); MV.text(ctx, z + " m", 6, Y(z) - 3, { size: 10, color: c.muted }); }
        const cams = [{ x: 0, n: "links", col: c.s1 }, { x: s.B, n: "rechts", col: c.s2 }];
        cams.forEach((cm) => {
          MV.line(ctx, [[X(cm.x) - 30, Y(zp)], [X(cm.x) + 30, Y(zp)]], c.muted, 3);
          MV.line(ctx, [[X(cm.x), Y(0)], [X(cm.x), Y(zp)]], c.grid, 1, [3, 3]);
          const hx = cm.x + (s.X - cm.x) * zp / s.Z;
          MV.line(ctx, [[X(cm.x), Y(0)], [X(s.X), Y(s.Z)]], cm.col, 1.6);
          MV.circle(ctx, X(hx), Y(zp), 4, cm.col);
          ctx.fillStyle = cm.col;
          ctx.fillRect(X(cm.x) - 9, Y(0) - 4, 18, 14);
          MV.text(ctx, cm.n, cm.x === 0 ? X(cm.x) - 14 : X(cm.x) + 14, Y(0) + 8, { size: 11, color: cm.col, align: cm.x === 0 ? "right" : "left" });
        });
        MV.line(ctx, [[X(0), Y(0) + 16], [X(s.B), Y(0) + 16]], c.text, 1);
        MV.text(ctx, "B = " + fmt(s.B, 2) + " m", X(s.B / 2), Y(0) + 32, { size: 11, color: c.text, align: "center" });
        MV.text(ctx, "Bildebenen (schematisch)", X(s.B) + 36, Y(zp) + 4, { size: 10, color: c.muted });
        MV.circle(ctx, X(s.X), Y(s.Z), 9, c.s4, c.surface, 2);
        MV.text(ctx, "Objekt (ziehen)", X(s.X) + 13, Y(s.Z) + 4, { size: 11, color: c.s4 });
      }
    });
    const plot = MV.canvas(v.stage, {
      width: 420, height: 340, label: "Tiefe über Disparität",
      draw(ctx, w, h, c) {
        const st = calc();
        const P = MV.plot(ctx, { x: 60, y: 30, w: w - 80, h: h - 85, xmin: 0, xmax: 200, ymin: 0, ymax: 6, xticks: [0, 50, 100, 150, 200], yticks: [0, 2, 4, 6], xlabel: "Disparität d [px]", ylabel: "Tiefe Z [m]" }, c);
        MV.text(ctx, "Z = f·B / d", 10, 18, { size: 12, color: c.muted, bold: true });
        P.clip();
        const pts = [];
        for (let d = 2; d <= 200; d += 1) pts.push([P.X(d), P.Y(s.f * s.B / d)]);
        MV.line(ctx, pts, c.s1, 2.2);
        MV.line(ctx, [[P.X(st.d), P.Y(0)], [P.X(st.d), P.Y(st.Z)], [P.X(0), P.Y(st.Z)]], c.s4, 1, [4, 4]);
        MV.circle(ctx, P.X(st.d), P.Y(st.Z), 6, c.s4);
        P.unclip();
        MV.text(ctx, "großes d → nah", P.X(150), P.Y(5.3), { size: 11, color: c.muted, align: "center" });
        MV.text(ctx, "kleines d → weit", P.X(40), P.Y(5.6), { size: 11, color: c.muted, align: "left" });
      }
    });
    v.stage.classList.add("cols-2");
    function calc() {
      const xl = s.f * s.X / s.Z;
      const xr = s.f * (s.X - s.B) / s.Z;
      let d = xl - xr;
      if (s.round) d = Math.max(1, Math.round(d));
      return { xl, xr, d, Z: s.f * s.B / d };
    }
    function upd() {
      top.draw(); plot.draw();
      const st = calc();
      const dZ = st.Z * st.Z / (s.f * s.B);
      v.readout.textContent =
        `x_l = ${fmt(st.xl, 1)} px,  x_r = ${fmt(st.xr, 1)} px  (relativ zum Hauptpunkt)\n` +
        `d = x_l − x_r = ${fmt(st.d, s.round ? 0 : 1)} px\n` +
        `Z = f·B/d = ${fmt(s.f, 0)}·${fmt(s.B, 2)}/${fmt(st.d, s.round ? 0 : 1)} = ${fmt(st.Z, 3)} m   (wahr: ${fmt(s.Z, 3)} m)\n` +
        `1 px Disparitätsfehler ändert Z um etwa ${fmt(dZ * 100, 1)} cm`;
    }
    MV.drag(top, {
      down(p) {
        const sxs = 560, szs = 58, ox = top.w / 2 - (s.B / 2) * sxs, oy = top.h - 50;
        return Math.hypot(p.x - (ox + s.X * sxs), p.y - (oy - s.Z * szs)) < 20;
      },
      move(p) {
        const sxs = 560, szs = 58, ox = top.w / 2 - (s.B / 2) * sxs, oy = top.h - 50;
        s.X = M.clamp((p.x - ox) / sxs, -0.2, 0.32);
        s.Z = M.clamp((oy - p.y) / szs, 0.7, 4.8);
        zs.set(s.Z);
        upd();
      }
    });
    MV.slider(v.controls, { label: "Brennweite f", min: 300, max: 1200, step: 10, value: s.f, digits: 0, unit: "px", oninput(x) { s.f = x; upd(); } });
    MV.slider(v.controls, { label: "Basisabstand B", min: 0.05, max: 0.3, step: 0.01, value: s.B, unit: "m", oninput(x) { s.B = x; upd(); } });
    const zs = MV.slider(v.controls, { label: "Objekttiefe Z", min: 0.7, max: 4.8, step: 0.01, value: s.Z, unit: "m", oninput(x) { s.Z = x; upd(); } });
    MV.checkbox(v.controls, { label: "d auf ganze Pixel runden (eigene Ergänzung)", value: false, onchange(x) { s.round = x; upd(); } });
    upd();
  });

  /* ---------- Bayer und Demosaicing ---------- */
  MV.viz("k1-bayer", function (v) {
    const NW = 16, NH = 12;
    const img = [];
    for (let y = 0; y < NH; y++) {
      const row = [];
      for (let x = 0; x < NW; x++) {
        let p = [235, 235, 230];
        if (x + 0.6 * y < 9) p = [230, 110, 30];
        if (x >= 11 && y >= 3 && y <= 9) p = [30, 80, 200];
        if (x === 13 && y >= 4 && y <= 8) p = [245, 245, 245];
        if (y === 10 && x <= 6) p = [20, 20, 20];
        row.push(p);
      }
      img.push(row);
    }
    const chan = (x, y) => (y % 2 === 0 ? (x % 2 === 0 ? 0 : 1) : (x % 2 === 0 ? 1 : 2));
    const raw = img.map((row, y) => row.map((p, x) => p[chan(x, y)]));
    const dem = img.map((row, y) => row.map((_, x) => [0, 1, 2].map((k) => {
      if (chan(x, y) === k) return raw[y][x];
      let sum = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= NW || yy >= NH) continue;
        if (chan(xx, yy) === k) { sum += raw[yy][xx]; n++; }
      }
      return Math.round(sum / n);
    })));
    const err = img.map((row, y) => row.map((p, x) => Math.max(...[0, 1, 2].map((k) => Math.abs(p[k] - dem[y][x][k])))));
    const s = { zoom: false, mark: true, grau: false, hover: null };
    const panels = ["Original (Szene)", "Bayer-Rohdaten (RGGB)", "nach Demosaicing (bilinear)"];
    let geo = null;
    const cv = MV.canvas(v.stage, {
      width: 640, height: 215, label: "Bayer-Mosaik und Demosaicing",
      draw(ctx, w, h, c) {
        const x0 = s.zoom ? 6 : 0, y0 = s.zoom ? 2 : 0, nx = s.zoom ? 8 : NW, ny = s.zoom ? 6 : NH;
        const cs = s.zoom ? 24 : 12;
        const pw = nx * cs, gap = (w - 3 * pw) / 4;
        geo = { x0, y0, nx, ny, cs, pw, gap, top: 34 };
        for (let k = 0; k < 3; k++) {
          const px = gap + k * (pw + gap);
          MV.text(ctx, panels[k], px, 22, { size: 12, color: c.muted, bold: true });
          for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
            const X = x + x0, Y = y + y0;
            let col;
            if (k === 0) col = rgbStr(img[Y][X]);
            else if (k === 1) {
              const ch = chan(X, Y), val = raw[Y][X];
              col = s.grau ? rgbStr([val, val, val]) : rgbStr([0, 1, 2].map((i) => (i === ch ? val : 0)));
            } else col = rgbStr(dem[Y][X]);
            ctx.fillStyle = col;
            ctx.fillRect(px + x * cs, geo.top + y * cs, cs, cs);
            if (k === 2 && s.mark && err[Y][X] > 60) {
              ctx.strokeStyle = c.text; ctx.lineWidth = 1.5;
              ctx.strokeRect(px + x * cs + 1.5, geo.top + y * cs + 1.5, cs - 3, cs - 3);
            }
            if (s.zoom && k === 1) MV.text(ctx, "RGB"[chan(X, Y)], px + x * cs + cs / 2, geo.top + y * cs + cs / 2 + 4, { size: 10, color: s.grau && raw[Y][X] > 140 ? "#000" : "#fff", align: "center" });
          }
          rect(ctx, px, geo.top, pw, ny * cs, null, c.muted, 1);
          if (s.hover) {
            const hx = s.hover.x - x0, hy = s.hover.y - y0;
            if (hx >= 0 && hy >= 0 && hx < nx && hy < ny) rect(ctx, px + hx * cs - 1, geo.top + hy * cs - 1, cs + 2, cs + 2, null, c.accent, 2.5);
          }
        }
        const ly = geo.top + ny * cs + 22;
        MV.text(ctx, s.mark ? "Rahmen rechts: Abweichung > 60 Graustufen in einem Kanal (Farbartefakt)" : "Maus über ein Pixel bewegen für die Werte", gap, ly, { size: 11, color: c.muted });
      }
    });
    function info() {
      const tot = NW * NH;
      let base = `Pixel: ${tot}, davon R ${tot / 4} (25 %), G ${tot / 2} (50 %), B ${tot / 4} (25 %). Pro Pixel gemessen: 1 von 3 Werten.\n`;
      let bad = 0;
      err.forEach((r) => r.forEach((e) => { if (e > 60) bad++; }));
      base += `Pixel mit Farbartefakt (> 60): ${bad}`;
      if (s.hover) {
        const { x, y } = s.hover;
        const o = img[y][x], d = dem[y][x];
        base += `\nPixel (x=${x}, y=${y}): gemessen ${"RGB"[chan(x, y)]} = ${raw[y][x]}   Original (${o.join(", ")})   Demosaicing (${d.join(", ")})`;
      }
      v.readout.textContent = base;
    }
    MV.drag(cv, {
      down() { return false; },
      hover(p) {
        if (!geo) return;
        let hit = null;
        for (let k = 0; k < 3; k++) {
          const px = geo.gap + k * (geo.pw + geo.gap);
          const x = Math.floor((p.x - px) / geo.cs), y = Math.floor((p.y - geo.top) / geo.cs);
          if (x >= 0 && y >= 0 && x < geo.nx && y < geo.ny) hit = { x: x + geo.x0, y: y + geo.y0 };
        }
        const same = (hit && s.hover && hit.x === s.hover.x && hit.y === s.hover.y) || (!hit && !s.hover);
        if (same) return;
        s.hover = hit; cv.draw(); info();
      }
    });
    MV.checkbox(v.controls, { label: "Zoom auf die Kanten", value: false, onchange(x) { s.zoom = x; cv.draw(); } });
    MV.checkbox(v.controls, { label: "Rohdaten als Helligkeit (so misst der Sensor)", value: false, onchange(x) { s.grau = x; cv.draw(); } });
    MV.checkbox(v.controls, { label: "Artefakte markieren", value: true, onchange(x) { s.mark = x; cv.draw(); } });
    info();
  });

  /* ---------- HSV ---------- */
  MV.viz("k1-hsv", function (v) {
    const s = { H: 210, S: 0.8, V: 0.8 };
    const disk = { x: 470, y: 150, r: 110 };
    const cv = MV.canvas(v.stage, {
      width: 640, height: 320, label: "HSV-Kegel und Farbe",
      draw(ctx, w, h, c) {
        const rgb = hsv2rgb(s.H, s.S, s.V);
        MV.text(ctx, "Farbe", 20, 24, { size: 12, color: c.muted, bold: true });
        rect(ctx, 20, 34, 90, 90, rgbStr(rgb), c.border, 1);
        MV.text(ctx, "R " + rgb[0], 20, 146, { size: 13, color: c.text });
        MV.text(ctx, "G " + rgb[1], 20, 164, { size: 13, color: c.text });
        MV.text(ctx, "B " + rgb[2], 20, 182, { size: 13, color: c.text });
        // Seitenschnitt durch den Kegel bei H und H+180
        const cx = 240, ty = 66, by = 272, R = 95;
        MV.text(ctx, "Kegel im Schnitt", cx, 24, { size: 12, color: c.muted, bold: true, align: "center" });
        const n = 24;
        for (let i = 0; i < n; i++) for (let j = -n; j < n; j++) {
          const vv = 1 - (i + 0.5) / n;
          const ss = Math.abs(j + 0.5) / n;
          const hue = j < 0 ? s.H + 180 : s.H;
          ctx.fillStyle = rgbStr(hsv2rgb(hue, ss, vv));
          const yTop = ty + i * (by - ty) / n;
          const xL = cx + j * R / n * vv;
          ctx.fillRect(xL, yTop, R / n * vv + 0.8, (by - ty) / n + 0.8);
        }
        MV.line(ctx, [[cx - R, ty], [cx, by], [cx + R, ty], [cx - R, ty]], c.muted, 1.2);
        MV.line(ctx, [[cx, ty - 6], [cx, by + 6]], c.text, 1, [3, 3]);
        MV.text(ctx, "V = 1 (weiß)", cx, ty - 24, { size: 10, color: c.muted, align: "center" });
        MV.text(ctx, "V = 0 (schwarz)", cx, by + 18, { size: 10, color: c.muted, align: "center" });
        MV.text(ctx, "H", cx + R * 0.7, ty - 8, { size: 11, color: c.muted, align: "center" });
        MV.text(ctx, "H + 180°", cx - R * 0.7, ty - 8, { size: 11, color: c.muted, align: "center" });
        const py = by - s.V * (by - ty), px = cx + s.S * s.V * R;
        MV.circle(ctx, px, py, 6, rgbStr(rgb), c.text, 2);
        MV.arrow(ctx, cx, py, px, py, c.text, 1.2, 6);
        // Draufsicht bei aktuellem V
        MV.text(ctx, "Draufsicht bei V = " + fmt(s.V, 2), disk.x, 24, { size: 12, color: c.muted, bold: true, align: "center" });
        const rings = 10, wedges = 72;
        for (let i = 0; i < rings; i++) for (let k = 0; k < wedges; k++) {
          const a0 = M.rad(k * 5) - 0.01, a1 = M.rad((k + 1) * 5) + 0.01;
          const r0 = i / rings * disk.r, r1 = (i + 1) / rings * disk.r + 0.6;
          ctx.beginPath();
          ctx.arc(disk.x, disk.y, r1, -a1, -a0);
          ctx.arc(disk.x, disk.y, r0, -a0, -a1, true);
          ctx.closePath();
          ctx.fillStyle = rgbStr(hsv2rgb(k * 5 + 2.5, (i + 0.5) / rings, s.V));
          ctx.fill();
        }
        MV.circle(ctx, disk.x, disk.y, disk.r, null, c.muted, 1);
        [0, 60, 120, 180, 240, 300].forEach((d) => {
          const a = M.rad(d);
          MV.text(ctx, d + "°", disk.x + Math.cos(a) * (disk.r + 16), disk.y - Math.sin(a) * (disk.r + 16) + 4, { size: 10, color: c.muted, align: "center" });
        });
        const a = M.rad(s.H);
        const qx = disk.x + Math.cos(a) * s.S * disk.r, qy = disk.y - Math.sin(a) * s.S * disk.r;
        MV.line(ctx, [[disk.x, disk.y], [qx, qy]], c.text, 1.2);
        MV.circle(ctx, qx, qy, 6, rgbStr(rgb), c.text, 2);
        MV.text(ctx, "Winkel = H, Radius = S (anklicken)", disk.x, h - 12, { size: 11, color: c.muted, align: "center" });
      }
    });
    function info() {
      const rgb = hsv2rgb(s.H, s.S, s.V);
      v.readout.textContent =
        `H = ${fmt(s.H, 0)}°, S = ${fmt(s.S, 2)}, V = ${fmt(s.V, 2)}  →  RGB = (${rgb.join(", ")})\n` +
        `OpenCV 8 Bit (eigene Ergänzung): H = ${Math.round(s.H / 2)}, S = ${Math.round(s.S * 255)}, V = ${Math.round(s.V * 255)}` +
        (s.S < 0.08 ? "\nS ≈ 0: R ≈ G ≈ B, der Farbton spielt keine Rolle (Grau)" : "");
    }
    const sl = {};
    function upd() { cv.draw(); info(); }
    MV.drag(cv, {
      down(p) {
        const dx = p.x - disk.x, dy = disk.y - p.y;
        if (Math.hypot(dx, dy) > disk.r + 6) return false;
        this.move(p);
        return true;
      },
      move(p) {
        const dx = p.x - disk.x, dy = disk.y - p.y;
        s.S = M.clamp(Math.hypot(dx, dy) / disk.r, 0, 1);
        s.H = (M.deg(Math.atan2(dy, dx)) + 360) % 360;
        sl.H.set(Math.round(s.H)); sl.S.set(s.S);
        upd();
      }
    });
    sl.H = MV.slider(v.controls, { label: "H (Farbton)", min: 0, max: 359, step: 1, value: s.H, digits: 0, unit: "°", oninput(x) { s.H = x; upd(); } });
    sl.S = MV.slider(v.controls, { label: "S (Sättigung)", min: 0, max: 1, step: 0.01, value: s.S, oninput(x) { s.S = x; upd(); } });
    sl.V = MV.slider(v.controls, { label: "V (Helligkeit)", min: 0, max: 1, step: 0.01, value: s.V, oninput(x) { s.V = x; upd(); } });
    info();
  });
})();
