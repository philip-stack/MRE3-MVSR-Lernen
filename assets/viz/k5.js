/* Visualisierungen Kapitel 5, Pose Estimation */
(function () {
  "use strict";
  const { M, fmt } = MV;

  /* ---------- Kamera, Objekt und Pose ---------- */
  const CAM = { fx: 800, fy: 800, cx: 320, cy: 240, w: 640, h: 480 };

  // Quader 20 × 14 × 10 cm, Ursprung in der Mitte der Grundfläche
  const BOX = [
    [-0.1, -0.07, 0], [0.1, -0.07, 0], [0.1, 0.07, 0], [-0.1, 0.07, 0],
    [-0.1, -0.07, -0.1], [0.1, -0.07, -0.1], [0.1, 0.07, -0.1], [-0.1, 0.07, -0.1]
  ];
  const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const TRUE_POSE = { R: M.rodrigues([-0.45, 0.4, 0.12]), t: [0.01, -0.01, 0.6] };

  const add = (a, b) => a.map((v, i) => v + b[i]);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

  function toCam(pose, P) { return add(M.matVec(pose.R, P), pose.t); }
  function project(Pc) { return [CAM.fx * Pc[0] / Pc[2] + CAM.cx, CAM.fy * Pc[1] / Pc[2] + CAM.cy]; }
  function skew(P) { return [[0, -P[2], P[1]], [P[2], 0, -P[0]], [-P[1], P[0], 0]]; }

  function jacPi(Pc) {
    const [X, Y, Z] = Pc;
    return [[CAM.fx / Z, 0, -CAM.fx * X / (Z * Z)], [0, CAM.fy / Z, -CAM.fy * Y / (Z * Z)]];
  }

  // J_i = J_π [−[P^c]× I], 2 × 6
  function jacPoint(Pc) {
    const Jp = jacPi(Pc);
    const S = skew(Pc).map((r) => r.map((v) => -v));
    const A = M.matMul(Jp, S);
    return [A[0].concat(Jp[0]), A[1].concat(Jp[1])];
  }

  function residuals(pose, P, p) {
    const e = [];
    let E = 0;
    P.forEach((X, i) => {
      const q = project(toCam(pose, X));
      const du = p[i][0] - q[0], dv = p[i][1] - q[1];
      e.push(du, dv);
      E += du * du + dv * dv;
    });
    return { e, E };
  }

  function applyUpdate(pose, dxi) {
    const dR = M.rodrigues(dxi.slice(0, 3));
    return { R: M.matMul(dR, pose.R), t: add(M.matVec(dR, pose.t), dxi.slice(3)) };
  }

  // (JᵀJ + λI) Δξ = Jᵀe
  function lmStep(pose, P, p, lambda) {
    const J = [];
    P.forEach((X) => { const Ji = jacPoint(toCam(pose, X)); J.push(Ji[0], Ji[1]); });
    const { e, E } = residuals(pose, P, p);
    const Jt = M.transpose(J);
    const A = M.matMul(Jt, J);
    for (let i = 0; i < 6; i++) A[i][i] += lambda;
    const g = M.matVec(Jt, e);
    const dxi = M.solve(A, g) || [0, 0, 0, 0, 0, 0];
    const next = applyUpdate(pose, dxi);
    return { pose: next, E, Enew: residuals(next, P, p).E, dxi };
  }

  function perturb(pose, rDeg, tM) {
    return { R: M.matMul(M.rodrigues(rDeg.map(M.rad)), pose.R), t: add(pose.t, tM) };
  }

  function poseError(a, b) {
    const dR = M.matMul(a.R, M.transpose(b.R));
    return { rot: M.deg(Math.hypot(...M.logR(dR))), trans: Math.hypot(...sub(a.t, b.t)) };
  }

  function measured(noise, seed) {
    const r = M.rng(seed || 7);
    const gauss = () => { let s = 0; for (let k = 0; k < 6; k++) s += r(); return (s - 3) * Math.SQRT2; };
    return BOX.map((X) => { const q = project(toCam(TRUE_POSE, X)); return [q[0] + noise * gauss(), q[1] + noise * gauss()]; });
  }

  function pow10(t) {
    const n = Math.round(Math.log10(t));
    return "10" + String(n).split("").map((ch) => (ch === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(ch)])).join("");
  }

  function drawImageFrame(ctx, S, ox, oy, c) {
    ctx.fillStyle = c.surface;
    ctx.fillRect(ox, oy, CAM.w * S, CAM.h * S);
    ctx.strokeStyle = c.muted;
    ctx.lineWidth = 1;
    ctx.strokeRect(ox, oy, CAM.w * S, CAM.h * S);
    const px = ox + CAM.cx * S, py = oy + CAM.cy * S;
    MV.line(ctx, [[px - 6, py], [px + 6, py]], c.grid, 1);
    MV.line(ctx, [[px, py - 6], [px, py + 6]], c.grid, 1);
  }

  function drawWire(ctx, pts, color, width, dash) {
    EDGES.forEach(([a, b]) => MV.line(ctx, [pts[a], pts[b]], color, width, dash));
  }

  /* ---------- Projektion und Reprojektionsfehler ---------- */
  MV.viz("k5-reproj", function (v) {
    const meas = measured(0.4, 11);
    const off = [0, 8, 0, 0.03, 0, 0];
    let sel = 0;
    const S = 1;
    function estPose() { return perturb(TRUE_POSE, off.slice(0, 3), off.slice(3)); }
    const cv = MV.canvas(v.stage, {
      width: 640, height: 480, label: "Bildebene mit gemessenen und projizierten Punkten",
      draw(ctx, w, h, c) {
        drawImageFrame(ctx, S, 0, 0, c);
        const pose = estPose();
        const proj = BOX.map((X) => project(toCam(pose, X)));
        drawWire(ctx, meas, c.s3, 1.5);
        drawWire(ctx, proj, c.s1, 1.5, [5, 4]);
        meas.forEach((q, i) => {
          MV.arrow(ctx, proj[i][0], proj[i][1], q[0], q[1], c.bad, 2, 7);
          MV.circle(ctx, q[0], q[1], 6, null, c.s3, 2.2);
          MV.circle(ctx, proj[i][0], proj[i][1], 3.5, c.s1);
          MV.text(ctx, String(i + 1), q[0] + 8, q[1] - 6, { size: 11, color: c.muted });
        });
        MV.circle(ctx, meas[sel][0], meas[sel][1], 11, null, c.accent, 2);
        MV.text(ctx, "○ gemessen pᵢ", 12, 20, { size: 12, color: c.s3, bold: true });
        MV.text(ctx, "● projiziert p̂ᵢ", 12, 38, { size: 12, color: c.s1, bold: true });
        MV.text(ctx, "→ eᵢ = pᵢ − p̂ᵢ", 12, 56, { size: 12, color: c.bad, bold: true });
        MV.text(ctx, "Bild 640 × 480 px", w - 12, h - 10, { size: 11, color: c.muted, align: "right" });
      }
    });
    function info() {
      const pose = estPose();
      const { E } = residuals(pose, BOX, meas);
      const X = BOX[sel];
      const Pc = toCam(pose, X);
      const q = project(Pc);
      const e = sub(meas[sel], q);
      const vec = (a, d, u) => "(" + a.map((x) => fmt(x, d)).join("; ") + ")" + (u ? " " + u : "");
      v.readout.textContent =
        `E = Σ‖eᵢ‖² = ${fmt(E, 1)} px²    RMS = ${fmt(Math.sqrt(E / BOX.length), 2)} px pro Punkt\n` +
        `Punkt ${sel + 1} (Punkt im Bild anklicken):\n` +
        `  Pᵢ = ${vec(X, 2, "m")}  →  Pᵢᶜ = R·Pᵢ + t = ${vec(Pc, 3, "m")}\n` +
        `  p̂ᵢ = (fx·X/Z + cx; fy·Y/Z + cy) = ${vec(q, 1, "px")}    pᵢ = ${vec(meas[sel], 1, "px")}\n` +
        `  eᵢ = pᵢ − p̂ᵢ = ${vec(e, 1, "px")}    ‖eᵢ‖ = ${fmt(Math.hypot(...e), 2)} px`;
    }
    MV.drag(cv, {
      down(p) {
        let best = 0, bd = Infinity;
        meas.forEach((q, i) => { const d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bd) { bd = d; best = i; } });
        sel = best; cv.draw(); info();
        return false;
      }
    });
    const labels = ["Drehung um x<sub>c</sub>", "Drehung um y<sub>c</sub>", "Drehung um z<sub>c</sub>", "Verschiebung t<sub>x</sub>", "Verschiebung t<sub>y</sub>", "Verschiebung t<sub>z</sub>"];
    const sl = labels.map((lab, i) => MV.slider(v.controls, {
      label: lab + " (Abweichung)", min: i < 3 ? -30 : -0.1, max: i < 3 ? 30 : 0.1, step: i < 3 ? 0.5 : 0.002, value: off[i],
      digits: i < 3 ? 1 : 3, unit: i < 3 ? "°" : "m",
      oninput(x) { off[i] = x; cv.draw(); info(); }
    }));
    MV.button(v.controls, "Wahre Pose", () => { off.fill(0); sl.forEach((s) => s.set(0)); cv.draw(); info(); });
    MV.button(v.controls, "Startwert", () => { [0, 8, 0, 0.03, 0, 0].forEach((x, i) => { off[i] = x; sl[i].set(x); }); cv.draw(); info(); });
    info();
  });

  /* ---------- Iteratives PnP mit Levenberg-Marquardt ---------- */
  const STARTS = {
    leicht: { name: "leicht gestört (5°, 2 cm)", r: [3, -4, 2], t: [0.02, -0.01, 0.01] },
    mittel: { name: "mittel gestört (25°, 8 cm)", r: [15, 18, -8], t: [0.05, 0.04, 0.05] },
    stark: { name: "stark gestört (60°, 15 cm)", r: [-35, 45, 20], t: [-0.08, 0.06, 0.1] }
  };

  MV.viz("k5-lm", function (v) {
    const meas = measured(0.5, 3);
    let start = "mittel";
    let pose, hist, poses, lambda = 1e4, lamCur, adaptive = false, it = 0, done = false;
    const S = 420 / 640;
    function reset() {
      const s = STARTS[start];
      pose = perturb(TRUE_POSE, s.r, s.t);
      poses = [pose];
      hist = [residuals(pose, BOX, meas).E];
      lamCur = lambda;
      it = 0;
      done = false;
    }
    function step() {
      if (done) return;
      const r = lmStep(pose, BOX, meas, lamCur);
      if (adaptive) {
        if (r.Enew < r.E) { pose = r.pose; lamCur = Math.max(lamCur / 10, 1e-3); } else { lamCur = Math.min(lamCur * 10, 1e10); }
      } else {
        pose = r.pose;
      }
      it++;
      const E = residuals(pose, BOX, meas).E;
      hist.push(E);
      poses.push(pose);
      const prev = hist[hist.length - 2];
      if (it >= 60 || (Math.abs(prev - E) < 1e-6 * Math.max(1, prev) && Math.hypot(...r.dxi) < 1e-7)) done = true;
    }
    const imgCv = MV.canvas(v.stage, {
      width: 420, height: 315, label: "Bildebene während der Optimierung",
      draw(ctx, w, h, c) {
        drawImageFrame(ctx, S, 0, 0, c);
        const ms = meas.map((q) => [q[0] * S, q[1] * S]);
        drawWire(ctx, ms, c.s3, 1.2);
        for (let i = 0; i < BOX.length; i++) {
          const track = poses.map((ps) => project(toCam(ps, BOX[i]))).map((q) => [q[0] * S, q[1] * S]);
          MV.line(ctx, track, c.s1, 1, [2, 3]);
          track.forEach((q) => MV.circle(ctx, q[0], q[1], 1.6, c.s1));
        }
        const proj = BOX.map((X) => project(toCam(pose, X))).map((q) => [q[0] * S, q[1] * S]);
        drawWire(ctx, proj, c.s1, 1.6);
        ms.forEach((q) => MV.circle(ctx, q[0], q[1], 4.5, null, c.s3, 2));
        proj.forEach((q) => MV.circle(ctx, q[0], q[1], 3, c.s1));
        MV.text(ctx, "○ gemessen  ● aktuelle Projektion", 8, 16, { size: 11, color: c.muted });
      }
    });
    const plotCv = MV.canvas(v.stage, {
      width: 420, height: 315, label: "Reprojektionsfehler über die Iterationen",
      draw(ctx, w, h, c) {
        const n = Math.max(10, hist.length - 1);
        const P = MV.plot(ctx, {
          x: 58, y: 16, w: w - 74, h: h - 64, xmin: 0, xmax: n, ymin: 0.1, ymax: 1e7, logY: true,
          xticks: Array.from({ length: 6 }, (_, i) => Math.round(i * n / 5)),
          yticks: [0.1, 1, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7],
          yfmt: pow10,
          xlabel: "Iteration", ylabel: "E [px²] (log)", ylabelOffset: 46
        }, c);
        P.clip();
        const pts = hist.map((E, i) => [P.X(i), P.Y(Math.max(E, 0.1))]);
        MV.line(ctx, pts, c.s2, 2.2);
        pts.forEach((q) => MV.circle(ctx, q[0], q[1], 3, c.s2));
        P.unclip();
      }
    });
    v.stage.classList.add("cols-2");
    function info() {
      const pe = poseError(pose, TRUE_POSE);
      v.readout.textContent =
        `Iteration ${it}   E = ${fmt(hist[hist.length - 1], 2)} px²   aktuelles λ = ${fmt(lamCur, lamCur < 1 ? 3 : 0)}` + (done ? "   → abgebrochen, E ändert sich kaum noch" : "") + "\n" +
        `Abstand zur wahren Pose: ${fmt(pe.rot, 2)}° und ${fmt(pe.trans * 1000, 1)} mm (Messrauschen 0,5 px, daher bleibt E > 0)`;
    }
    function redraw() { imgCv.draw(); plotCv.draw(); info(); }
    const anim = MV.loop((dt) => {
      acc += dt;
      if (acc < 0.35) return;
      acc = 0;
      step(); redraw();
      if (done) { playBtn.textContent = "▶ Abspielen"; return false; }
    });
    let acc = 0;
    MV.select(v.controls, {
      label: "Startpose", options: Object.entries(STARTS).map(([k, s]) => [k, s.name]), value: start,
      onchange(x) { start = x; anim.stop(); playBtn.textContent = "▶ Abspielen"; reset(); redraw(); }
    });
    MV.slider(v.controls, {
      label: "Dämpfung λ", min: 0, max: 8, step: 0.5, value: 4, fmt: (x) => "10^" + fmt(x, 1).replace(",0", "") + " = " + fmt(Math.pow(10, x), 0),
      oninput(x) { lambda = Math.pow(10, x); lamCur = lambda; info(); }
    });
    MV.checkbox(v.controls, { label: "λ automatisch anpassen (eigene Ergänzung)", value: false, onchange(x) { adaptive = x; lamCur = lambda; } });
    MV.button(v.controls, "Schritt", () => { anim.stop(); playBtn.textContent = "▶ Abspielen"; step(); redraw(); });
    const playBtn = MV.button(v.controls, "▶ Abspielen", function () {
      if (anim.running) { anim.stop(); this.textContent = "▶ Abspielen"; return; }
      if (done) { reset(); }
      this.textContent = "❚❚ Pause";
      anim.start();
    }, "primary");
    MV.button(v.controls, "↺ Zurücksetzen", () => { anim.stop(); playBtn.textContent = "▶ Abspielen"; reset(); redraw(); });
    reset();
    info();
  });

  /* ---------- RANSAC am Beispiel Geradenschätzung ---------- */
  function fitLine(pts) {
    const n = pts.length;
    const mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
    let sxx = 0, syy = 0, sxy = 0;
    pts.forEach((p) => { const dx = p[0] - mx, dy = p[1] - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; });
    const phi = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    return { p: [mx, my], d: [Math.cos(phi), Math.sin(phi)] };
  }
  function lineDist(L, q) { return Math.abs(-L.d[1] * (q[0] - L.p[0]) + L.d[0] * (q[1] - L.p[1])); }

  function ransacData(n, outRatio, seed) {
    const r = M.rng(seed);
    const pts = [];
    const nOut = Math.round(n * outRatio);
    for (let i = 0; i < n; i++) {
      if (i < nOut) pts.push({ x: [0.3 + r() * 9.4, 0.3 + r() * 5.4], out: true });
      else {
        const x = 0.6 + r() * 8.8;
        const g = (r() + r() + r() - 1.5) * 0.18;
        pts.push({ x: [x, 1 + 0.42 * x + g], out: false });
      }
    }
    return pts;
  }

  function ransacIter(pts, eMax, r) {
    const i = Math.floor(r() * pts.length);
    let j = Math.floor(r() * (pts.length - 1));
    if (j >= i) j++;
    const a = pts[i].x, b = pts[j].x;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
    const L = { p: a, d: [(b[0] - a[0]) / len, (b[1] - a[1]) / len] };
    const inl = pts.map((p) => lineDist(L, p.x) < eMax);
    return { sample: [i, j], L, inl, n: inl.filter(Boolean).length };
  }

  MV.viz("k5-ransac", function (v) {
    const N = 40;
    let outRatio = 0.4, eMax = 0.3, K = 25, seed = 5;
    let pts, r, k, cur, best, phase, final;
    const W = { x0: 40, y0: 14, w: 600, h: 330 };
    function reset() {
      pts = ransacData(N, outRatio, seed);
      r = M.rng(seed * 31 + 7);
      k = 0; cur = null; best = null; phase = 0; final = null;
    }
    function step() {
      if (final) return;
      if (phase === 0 || !cur) {
        if (k >= K) { finish(); return; }
        cur = ransacIter(pts, eMax, r);
        k++;
        phase = 1;
      } else {
        if (!best || cur.n > best.n) best = cur;
        phase = 0;
        if (k >= K) finish();
      }
    }
    function finish() {
      if (!best) return;
      const inl = pts.filter((p, i) => best.inl[i]).map((p) => p.x);
      const L = fitLine(inl);
      const mask = pts.map((p) => lineDist(L, p.x) < eMax);
      const errs = pts.filter((p, i) => mask[i]).map((p) => lineDist(L, p.x));
      final = { L, mask, n: errs.length, eMean: errs.reduce((s, x) => s + x, 0) / errs.length };
      cur = null;
    }
    const cv = MV.canvas(v.stage, {
      width: 640, height: 370, label: "RANSAC auf Punkten mit Ausreißern",
      draw(ctx, w, h, c) {
        const X = (x) => W.x0 + x / 10 * W.w, Y = (y) => W.y0 + W.h - y / 6 * W.h;
        ctx.strokeStyle = c.grid;
        ctx.strokeRect(W.x0, W.y0, W.w, W.h);
        ctx.save();
        ctx.beginPath(); ctx.rect(W.x0, W.y0, W.w, W.h); ctx.clip();
        const drawL = (L, color, width, dash, band) => {
          const a = [L.p[0] - L.d[0] * 30, L.p[1] - L.d[1] * 30], b = [L.p[0] + L.d[0] * 30, L.p[1] + L.d[1] * 30];
          if (band) {
            const nx = -L.d[1] * eMax, ny = L.d[0] * eMax;
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.12;
            ctx.beginPath();
            ctx.moveTo(X(a[0] + nx), Y(a[1] + ny)); ctx.lineTo(X(b[0] + nx), Y(b[1] + ny));
            ctx.lineTo(X(b[0] - nx), Y(b[1] - ny)); ctx.lineTo(X(a[0] - nx), Y(a[1] - ny));
            ctx.closePath(); ctx.fill();
            ctx.globalAlpha = 1;
          }
          MV.line(ctx, [[X(a[0]), Y(a[1])], [X(b[0]), Y(b[1])]], color, width, dash);
        };
        const allFit = fitLine(pts.map((p) => p.x));
        if (showLs) drawL(allFit, c.muted, 1.5, [6, 5]);
        if (best && !final) drawL(best.L, c.s3, 2);
        if (cur && phase === 1) drawL(cur.L, c.s1, 2, null, true);
        if (final) drawL(final.L, c.s3, 3, null, true);
        ctx.restore();
        const mask = final ? final.mask : cur && phase === 1 ? cur.inl : null;
        pts.forEach((p, i) => {
          const x = X(p.x[0]), y = Y(p.x[1]);
          const isIn = mask && mask[i];
          if (p.out) { ctx.save(); ctx.strokeStyle = isIn ? (final ? c.s3 : c.s1) : c.muted; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); ctx.stroke(); ctx.restore(); }
          else MV.circle(ctx, x, y, 4, isIn ? (final ? c.s3 : c.s1) : c.muted);
        });
        if (cur && phase === 1) cur.sample.forEach((i) => MV.circle(ctx, X(pts[i].x[0]), Y(pts[i].x[1]), 9, null, c.bad, 2.5));
        let ly = W.y0 + 18;
        const leg = (t, col) => { MV.text(ctx, t, W.x0 + 10, ly, { size: 12, color: col, bold: true }); ly += 17; };
        leg("● echte Messung   × Ausreißer (Wahrheit, RANSAC kennt sie nicht)", c.muted);
        if (cur && phase === 1) leg("◯ Stichprobe (rot), Hypothese mit Band ±e_max (blau)", c.s1);
        if (best && !final) leg("— beste Hypothese bisher", c.s3);
        if (final) leg("— finale Schätzung aus allen Inliern", c.s3);
        if (showLs) leg("- - Ausgleich über alle Punkte ohne RANSAC", c.muted);
      }
    });
    let showLs = true;
    function info() {
      const lines = [];
      lines.push(`Iteration ${k} von K = ${K}    Daten: ${N} Punkte, davon ${Math.round(N * outRatio)} Ausreißer`);
      if (cur && phase === 1) lines.push(`Hypothese H${k}: N_inlier = Σ 1(eᵢ < e_max) = ${cur.n}`);
      if (best) lines.push(`Größter Konsens bisher: ${best.n} Inlier (${fmt(100 * best.n / N, 0)} %)`);
      if (final) lines.push(`Final mit allen Inliern neu geschätzt: ${final.n} Inlier, Anteil ${fmt(100 * final.n / N, 0)} %, e_mean = ${fmt(final.eMean, 3)}`);
      const w = 1 - outRatio;
      if (w > 0 && w < 1) lines.push(`Eigene Ergänzung: für 99 % Erfolg bei Stichprobengröße 2 reichen K ≥ ${Math.ceil(Math.log(0.01) / Math.log(1 - w * w))} Iterationen`);
      v.readout.textContent = lines.join("\n");
    }
    function redraw() { cv.draw(); info(); }
    let acc = 0;
    const anim = MV.loop((dt) => {
      acc += dt;
      if (acc < 0.45) return;
      acc = 0;
      step(); redraw();
      if (final) { playBtn.textContent = "▶ Abspielen"; return false; }
    });
    const stop = () => { anim.stop(); playBtn.textContent = "▶ Abspielen"; };
    MV.slider(v.controls, { label: "Ausreißer-Anteil", min: 0, max: 0.7, step: 0.05, value: outRatio, fmt: (x) => fmt(100 * x, 0) + " %", oninput(x) { outRatio = x; stop(); reset(); redraw(); } });
    MV.slider(v.controls, { label: "Schwelle e<sub>max</sub>", min: 0.05, max: 1, step: 0.05, value: eMax, oninput(x) { eMax = x; stop(); reset(); redraw(); } });
    MV.slider(v.controls, { label: "Iterationen K", min: 1, max: 60, step: 1, value: K, digits: 0, oninput(x) { K = x; stop(); reset(); redraw(); } });
    MV.checkbox(v.controls, { label: "Ausgleich ohne RANSAC zeigen", value: true, onchange(x) { showLs = x; cv.draw(); } });
    MV.button(v.controls, "Schritt", () => { stop(); step(); redraw(); });
    const playBtn = MV.button(v.controls, "▶ Abspielen", function () {
      if (anim.running) { stop(); return; }
      if (final) reset();
      this.textContent = "❚❚ Pause";
      anim.start();
    }, "primary");
    MV.button(v.controls, "Alle Iterationen", () => { stop(); while (!final) step(); redraw(); });
    MV.button(v.controls, "Neue Daten", () => { stop(); seed++; reset(); redraw(); });
    reset();
    info();
  });

  /* ---------- ICP in 2D ---------- */
  // Profil mit Normalen, Umlauf gegen den Uhrzeigersinn
  const SHAPE = [[-2, -1], [2.2, -1], [2.2, 0.1], [0.6, 0.1], [0.6, 1.2], [-2, 1.2]];
  function sampleShape(step, offset) {
    const pts = [], nrm = [];
    for (let i = 0; i < SHAPE.length; i++) {
      const a = SHAPE[i], b = SHAPE[(i + 1) % SHAPE.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
      for (let s = offset; s < len - 1e-9; s += step) {
        pts.push([a[0] + d[0] * s, a[1] + d[1] * s]);
        nrm.push([d[1], -d[0]]);
      }
    }
    return { pts, nrm };
  }
  const rot2 = (th) => [[Math.cos(th), -Math.sin(th)], [Math.sin(th), Math.cos(th)]];
  const tf2 = (T, p) => [T.c * p[0] - T.s * p[1] + T.tx, T.s * p[0] + T.c * p[1] + T.ty];
  const mkT = (th, tx, ty) => ({ th, c: Math.cos(th), s: Math.sin(th), tx, ty });
  // T2 ∘ T1
  const compose = (T2, T1) => { const t = tf2(T2, [T1.tx, T1.ty]); return mkT(T1.th + T2.th, t[0], t[1]); };

  function nearest(Q, p) {
    let bi = 0, bd = Infinity;
    for (let i = 0; i < Q.length; i++) { const dx = Q[i][0] - p[0], dy = Q[i][1] - p[1], d = dx * dx + dy * dy; if (d < bd) { bd = d; bi = i; } }
    return { i: bi, d2: bd };
  }

  // geschlossene Lösung in 2D über Schwerpunkte und Kreuzkovarianz
  function solveP2P(P, Q) {
    const n = P.length;
    const mp = [0, 0], mq = [0, 0];
    P.forEach((p, i) => { mp[0] += p[0] / n; mp[1] += p[1] / n; mq[0] += Q[i][0] / n; mq[1] += Q[i][1] / n; });
    let a = 0, b = 0;
    P.forEach((p, i) => {
      const px = p[0] - mp[0], py = p[1] - mp[1], qx = Q[i][0] - mq[0], qy = Q[i][1] - mq[1];
      a += px * qx + py * qy;
      b += px * qy - py * qx;
    });
    const th = Math.atan2(b, a);
    const R = rot2(th);
    const rp = M.matVec(R, mp);
    return mkT(th, mq[0] - rp[0], mq[1] - rp[1]);
  }

  // linearisiert: eᵢ ≈ nᵢᵀ(qᵢ − pᵢ − θ·pᵢ⊥ − t)
  function solveP2Pl(P, Q, N) {
    const A = [], b = [];
    P.forEach((p, i) => {
      const n = N[i];
      A.push([n[0] * -p[1] + n[1] * p[0], n[0], n[1]]);
      b.push(n[0] * (Q[i][0] - p[0]) + n[1] * (Q[i][1] - p[1]));
    });
    const x = M.lstsq(A, b) || [0, 0, 0];
    return mkT(x[0], x[1], x[2]);
  }

  function icpRun(model, scene, T0, variant, iters) {
    let T = T0;
    const out = [];
    for (let k = 0; k <= iters; k++) {
      const Pm = scene.map((p) => tf2(T, p));
      const nn = Pm.map((p) => nearest(model.pts, p));
      const E = nn.reduce((s, m) => s + m.d2, 0) / Pm.length;
      out.push({ T, E, nn });
      if (k === iters) break;
      const Q = nn.map((m) => model.pts[m.i]);
      const dT = variant === "p2p" ? solveP2P(Pm, Q) : solveP2Pl(Pm, Q, nn.map((m) => model.nrm[m.i]));
      T = compose(dT, T);
    }
    return out;
  }

  const ICP_STARTS = {
    gut: { name: "gute Initialpose (25°)", th: 25, tx: 0.5, ty: -0.4 },
    mittel: { name: "mittlere Initialpose (55°)", th: -55, tx: -0.6, ty: 0.5 },
    schlecht: { name: "schlechte Initialpose (160°)", th: 160, tx: 0.3, ty: 0.2 }
  };

  MV.viz("k5-icp", function (v) {
    const model = sampleShape(0.12, 0.03);
    const raw = sampleShape(0.17, 0.08);
    const rr = M.rng(4);
    // Szene: Profil mit Rauschen, gegenüber dem Modell verdreht und verschoben
    const truth = mkT(M.rad(-30), 0.9, 0.5);
    const scene = raw.pts.map((p) => tf2(truth, [p[0] + (rr() - 0.5) * 0.04, p[1] + (rr() - 0.5) * 0.04]));
    let start = "gut", variant = "p2pl", k = 0, runs, showCorr = true, showNrm = false;
    const ITERS = 30;
    function reset() {
      const s = ICP_STARTS[start];
      // Startpose: wahre Inverse, verdreht um den Schwerpunkt
      const inv = mkT(-truth.th, 0, 0);
      const ti = tf2(inv, [truth.tx, truth.ty]);
      const Tinv = mkT(-truth.th, -ti[0], -ti[1]);
      const T0 = compose(mkT(M.rad(s.th), s.tx, s.ty), Tinv);
      runs = { p2p: icpRun(model, scene, T0, "p2p", ITERS), p2pl: icpRun(model, scene, T0, "p2pl", ITERS) };
      k = 0;
    }
    const S = 62, OX = 320, OY = 185;
    const X = (p) => [OX + p[0] * S, OY - p[1] * S];
    const sceneCv = MV.canvas(v.stage, {
      width: 640, height: 370, label: "ICP: Modell und bewegte Punktwolke",
      draw(ctx, w, h, c) {
        const st = runs[variant][k];
        model.pts.forEach((p, i) => {
          const q = X(p);
          if (showNrm) { const n = model.nrm[i]; MV.line(ctx, [q, [q[0] + n[0] * 12, q[1] - n[1] * 12]], c.grid, 1.2); }
          MV.circle(ctx, q[0], q[1], 2.6, c.s3);
        });
        const Pm = scene.map((p) => tf2(st.T, p));
        if (showCorr) Pm.forEach((p, i) => MV.line(ctx, [X(p), X(model.pts[st.nn[i].i])], c.bad, 0.8));
        Pm.forEach((p) => { const q = X(p); MV.circle(ctx, q[0], q[1], 3, c.s1); });
        MV.text(ctx, "● Zielpunktwolke Q (Modell)", 12, 20, { size: 12, color: c.s3, bold: true });
        MV.text(ctx, "● bewegte Punktwolke P", 12, 38, { size: 12, color: c.s1, bold: true });
        if (showCorr) MV.text(ctx, "— nächster Nachbar pᵢ ↔ qᵢ", 12, 56, { size: 12, color: c.bad, bold: true });
        MV.text(ctx, (variant === "p2p" ? "Point-to-Point" : "Point-to-Plane") + ", Iteration " + k, w - 12, 20, { size: 13, color: c.text, bold: true, align: "right" });
      }
    });
    const plotCv = MV.canvas(v.stage, {
      width: 640, height: 220, label: "Fehlerverlauf beider ICP-Varianten",
      draw(ctx, w, h, c) {
        const P = MV.plot(ctx, {
          x: 64, y: 14, w: w - 84, h: h - 58, xmin: 0, xmax: ITERS, ymin: 1e-4, ymax: 10, logY: true,
          xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [1e-4, 1e-3, 1e-2, 1e-1, 1, 10],
          yfmt: (t) => fmt(t, Math.max(0, -Math.round(Math.log10(t)))),
          xlabel: "Iteration", ylabel: "mittl. Abstand² zum NN", ylabelOffset: 52
        }, c);
        P.clip();
        [["p2p", c.s2], ["p2pl", c.s1]].forEach(([key, col]) => {
          const pts = runs[key].map((s, i) => [P.X(i), P.Y(Math.max(s.E, 1e-4))]);
          MV.line(ctx, pts, col, key === variant ? 2.6 : 1.4, key === variant ? null : [4, 3]);
        });
        MV.line(ctx, [[P.X(k), P.Y(1e-4)], [P.X(k), P.Y(10)]], c.muted, 1, [3, 3]);
        P.unclip();
        MV.text(ctx, "Point-to-Point", w - 140, 32, { size: 12, color: c.s2, bold: true });
        MV.text(ctx, "Point-to-Plane", w - 140, 50, { size: 12, color: c.s1, bold: true });
      }
    });
    function info() {
      const st = runs[variant][k];
      const err = M.deg(Math.atan2(Math.sin(st.T.th + truth.th), Math.cos(st.T.th + truth.th)));
      const r = (key) => runs[key][k].E;
      v.readout.textContent =
        `Iteration ${k}:  E Point-to-Point = ${fmt(r("p2p"), 4)}   E Point-to-Plane = ${fmt(r("p2pl"), 4)}   (mittlerer quadratischer NN-Abstand)\n` +
        `Restfehler der Rotation (${variant === "p2p" ? "Point-to-Point" : "Point-to-Plane"}): ${fmt(err, 1)}°` + (Math.abs(err) > 10 && k >= ITERS - 1 ? "  → falsches lokales Minimum" : "");
    }
    function redraw() { sceneCv.draw(); plotCv.draw(); info(); }
    let acc = 0;
    const anim = MV.loop((dt) => {
      acc += dt;
      if (acc < 0.3) return;
      acc = 0;
      k++;
      redraw();
      if (k >= ITERS) { playBtn.textContent = "▶ Abspielen"; return false; }
    });
    const stop = () => { anim.stop(); playBtn.textContent = "▶ Abspielen"; };
    MV.select(v.controls, { label: "Initialpose", options: Object.entries(ICP_STARTS).map(([key, s]) => [key, s.name]), value: start, onchange(x) { start = x; stop(); reset(); redraw(); } });
    MV.select(v.controls, { label: "Variante", options: [["p2pl", "Point-to-Plane"], ["p2p", "Point-to-Point"]], value: variant, onchange(x) { variant = x; redraw(); } });
    MV.checkbox(v.controls, { label: "Korrespondenzen", value: true, onchange(x) { showCorr = x; sceneCv.draw(); } });
    MV.checkbox(v.controls, { label: "Normalen nᵢ", value: false, onchange(x) { showNrm = x; sceneCv.draw(); } });
    MV.button(v.controls, "Schritt", () => { stop(); if (k < ITERS) k++; redraw(); });
    const playBtn = MV.button(v.controls, "▶ Abspielen", function () {
      if (anim.running) { stop(); return; }
      if (k >= ITERS) k = 0;
      this.textContent = "❚❚ Pause";
      anim.start();
    }, "primary");
    MV.button(v.controls, "↺ Zurücksetzen", () => { stop(); k = 0; redraw(); });
    reset();
    info();
  });

  if (typeof module !== "undefined") module.exports = { CAM, BOX, TRUE_POSE, toCam, project, skew, jacPi, jacPoint, residuals, lmStep, perturb, poseError, measured, STARTS, fitLine, lineDist, ransacData, ransacIter, sampleShape, icpRun, mkT, tf2, compose, ICP_STARTS };
})();
