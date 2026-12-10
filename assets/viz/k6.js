/* Visualisierungen Kapitel 6, Machine Learning */
(function () {
  "use strict";
  const { M, fmt } = MV;

  /* ---------- Daten ---------- */
  // aus der Abbildung auf F12 abgelesen: Wohnfläche in m², Preis in Tsd. Euro
  const HOUSES = [[45, 200], [55, 165], [60, 210], [70, 280], [90, 350], [100, 300], [110, 380], [115, 470], [135, 520], [145, 580], [155, 610]];
  // aus der Abbildung auf F25 abgelesen
  const CLUSTER_SLIDE = [[40, 150], [45, 170], [50, 180], [55, 210], [85, 320], [95, 360], [105, 390], [110, 420], [135, 540], [145, 580], [155, 640], [165, 690]];

  function clusterData() {
    const r = M.rng(21);
    const pts = CLUSTER_SLIDE.map((p) => p.slice());
    const centers = [[48, 180], [100, 370], [150, 610]];
    centers.forEach((c) => {
      for (let i = 0; i < 6; i++) pts.push([c[0] + (r() - 0.5) * 30, c[1] + (r() - 0.5) * 110]);
    });
    return pts;
  }

  /* ---------- Lineare Regression ---------- */
  function mse(w, b, data) {
    return data.reduce((s, [x, y]) => s + (y - (w * x + b)) ** 2, 0) / data.length;
  }
  function lsFit(data) {
    const n = data.length;
    const mx = data.reduce((s, d) => s + d[0], 0) / n, my = data.reduce((s, d) => s + d[1], 0) / n;
    let sxy = 0, sxx = 0;
    data.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; });
    const w = sxy / sxx;
    return { w, b: my - w * mx };
  }
  // Gradientenabstieg mit normiertem Merkmal x̃ = (x − 100)/40
  const XM = 100, XS = 40;
  function gdStep(w, b, eta, data) {
    const wt = w * XS, bt = b + w * XM;
    let gw = 0, gb = 0;
    data.forEach(([x, y]) => { const xt = (x - XM) / XS, r = y - (wt * xt + bt); gw += -2 * xt * r; gb += -2 * r; });
    gw /= data.length; gb /= data.length;
    const wt2 = wt - eta * gw, bt2 = bt - eta * gb;
    return { w: wt2 / XS, b: bt2 - wt2 * XM / XS };
  }

  MV.viz("k6-regression", function (v) {
    let w = 2, b = 120, eta = 0.3, demo = false;
    let hist = [];
    const best = lsFit(HOUSES);
    const AX = { xmin: 30, xmax: 170, ymin: 0, ymax: 750 };
    const main = MV.canvas(v.stage, {
      width: 640, height: 340, label: "Wohnfläche gegen Verkaufspreis mit Regressionsgerade",
      draw(ctx, wd, h, c) {
        const P = MV.plot(ctx, Object.assign({ x: 70, y: 14, w: wd - 90, h: h - 60, xticks: [40, 60, 80, 100, 120, 140, 160], yticks: [0, 200, 400, 600], xlabel: "Wohnfläche x in m²", ylabel: "Verkaufspreis in Tsd. Euro", ylabelOffset: 48 }, AX), c);
        P.clip();
        MV.line(ctx, [[P.X(AX.xmin), P.Y(w * AX.xmin + b)], [P.X(AX.xmax), P.Y(w * AX.xmax + b)]], c.s1, 2.4);
        const data = demo ? demoData() : HOUSES;
        data.forEach(([x, y]) => {
          const yh = w * x + b;
          MV.line(ctx, [[P.X(x), P.Y(y)], [P.X(x), P.Y(yh)]], c.bad, 2, [4, 3]);
          if (demo) MV.text(ctx, (y - yh > 0 ? "e = +" : "e = −") + fmt(Math.abs(y - yh), 0), P.X(x) + 8, P.Y((y + yh) / 2) + 4, { size: 13, color: c.bad, bold: true });
        });
        data.forEach(([x, y]) => MV.circle(ctx, P.X(x), P.Y(y), demo ? 6 : 4.5, c.text));
        P.unclip();
        MV.text(ctx, "ŷ = " + fmt(w, 2) + "·x " + (b < 0 ? "− " : "+ ") + fmt(Math.abs(b), 1), 82, 34, { size: 14, color: c.s1, bold: true });
        MV.text(ctx, "● beobachtete Verkäufe   ⋮ Residuen y − ŷ", 82, 54, { size: 12, color: c.muted });
      }
    });
    const lossCv = MV.canvas(v.stage, {
      width: 640, height: 170, label: "Loss über die Schritte des Gradientenabstiegs",
      draw(ctx, wd, h, c) {
        const n = Math.max(20, hist.length - 1);
        const top = Math.max(1e4, ...hist.filter(isFinite));
        const P = MV.plot(ctx, { x: 70, y: 12, w: wd - 90, h: h - 52, xmin: 0, xmax: n, ymin: 100, ymax: Math.min(1e7, top * 1.5), logY: true, xticks: [0, Math.round(n / 4), Math.round(n / 2), Math.round(3 * n / 4), n], yticks: [100, 1e3, 1e4, 1e5, 1e6].filter((t) => t <= Math.min(1e7, top * 1.5)), yfmt: (t) => fmt(t, 0), xlabel: "Schritt", ylabel: "MSE (log)", ylabelOffset: 54 }, c);
        P.clip();
        const L0 = mse(best.w, best.b, HOUSES);
        MV.line(ctx, [[P.X(0), P.Y(L0)], [P.X(n), P.Y(L0)]], c.s3, 1.2, [5, 4]);
        if (hist.length) MV.line(ctx, hist.map((L, i) => [P.X(i), P.Y(Math.min(Math.max(L, 100), 1e8))]), c.s2, 2.2);
        P.unclip();
        MV.text(ctx, "Minimum (Least Squares)", wd - 24, P.Y(L0) - 6, { size: 11, color: c.s3, align: "right" });
      }
    });
    function demoData() {
      const x1 = 80, x2 = 120;
      return [[x1, w * x1 + b + 20], [x2, w * x2 + b - 20]];
    }
    function info() {
      if (demo) {
        v.readout.textContent = "Zwei Häuser mit e₁ = +20 und e₂ = −20 (Tsd. Euro)\nOhne Quadrieren: e₁ + e₂ = 0, die Fehler heben sich auf.\nMit Quadrieren:  e₁² + e₂² = 400 + 400 = 800, MSE = 800 / 2 = 400";
        return;
      }
      const L = mse(w, b, HOUSES);
      v.readout.textContent =
        `MSE L = 1/N · Σ (yᵢ − ŷᵢ)² = ${fmt(L, 1)} (Tsd. Euro)²   mit N = ${HOUSES.length}\n` +
        `Optimum (Least Squares): w = ${fmt(best.w, 3)}, b = ${fmt(best.b, 1)}, L = ${fmt(mse(best.w, best.b, HOUSES), 1)}\n` +
        `Vorhersage für 120 m²: ŷ = ${fmt(w * 120 + b, 0)} Tsd. Euro` + (hist.length > 1 ? `   Schritt ${hist.length - 1} des Gradientenabstiegs` : "");
    }
    function redraw() { main.draw(); lossCv.draw(); info(); }
    const sw = MV.slider(v.controls, { label: "Steigung w", min: 0, max: 7, step: 0.01, value: w, oninput(x) { w = x; hist = []; stop(); redraw(); } });
    const sb = MV.slider(v.controls, { label: "Achsenabschnitt b", min: -300, max: 400, step: 1, value: b, digits: 0, oninput(x) { b = x; hist = []; stop(); redraw(); } });
    MV.slider(v.controls, { label: "Lernrate η", min: 0.01, max: 1.2, step: 0.01, value: eta, oninput(x) { eta = x; } });
    function gd() {
      if (!hist.length) hist.push(mse(w, b, HOUSES));
      const r = gdStep(w, b, eta, HOUSES);
      w = r.w; b = r.b;
      hist.push(mse(w, b, HOUSES));
      sw.set(M.clamp(w, 0, 7)); sb.set(M.clamp(b, -300, 400));
    }
    let acc = 0;
    const anim = MV.loop((dt) => {
      acc += dt;
      if (acc < 0.12) return;
      acc = 0;
      gd(); redraw();
      const L = hist[hist.length - 1], Lp = hist[hist.length - 2];
      if (!isFinite(L) || L > 1e8 || hist.length > 200 || Math.abs(Lp - L) < 1e-4) { stop(); }
    });
    function stop() { anim.stop(); if (playBtn) playBtn.textContent = "▶ Gradientenabstieg"; }
    let playBtn = null;
    playBtn = MV.button(v.controls, "▶ Gradientenabstieg", function () {
      if (anim.running) { stop(); return; }
      demo = false;
      this.textContent = "❚❚ Pause";
      anim.start();
    }, "primary");
    MV.button(v.controls, "Ein Schritt", () => { stop(); demo = false; gd(); redraw(); });
    MV.button(v.controls, "Startwerte", () => { stop(); demo = false; w = 2; b = 120; sw.set(w); sb.set(b); hist = []; redraw(); });
    MV.button(v.controls, "Optimum", () => { stop(); demo = false; w = best.w; b = best.b; sw.set(w); sb.set(b); hist = []; redraw(); });
    MV.button(v.controls, "±20 Beispiel", () => { stop(); demo = !demo; redraw(); });
    info();
  });

  /* ---------- k-Means ---------- */
  function assign(pts, C) {
    return pts.map((p) => {
      let bi = 0, bd = Infinity;
      C.forEach((c, i) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; bi = i; } });
      return bi;
    });
  }
  function updateCenters(pts, lab, C) {
    return C.map((c, i) => {
      const m = pts.filter((_, j) => lab[j] === i);
      if (!m.length) return c.slice();
      return [m.reduce((s, p) => s + p[0], 0) / m.length, m.reduce((s, p) => s + p[1], 0) / m.length];
    });
  }
  function inertia(pts, lab, C) {
    return pts.reduce((s, p, j) => s + (p[0] - C[lab[j]][0]) ** 2 + (p[1] - C[lab[j]][1]) ** 2, 0);
  }
  function initCenters(pts, k, seed) {
    const r = M.rng(seed);
    const idx = [];
    while (idx.length < k) { const i = Math.floor(r() * pts.length); if (!idx.includes(i)) idx.push(i); }
    return idx.map((i) => pts[i].slice());
  }

  MV.viz("k6-kmeans", function (v) {
    const pts = clusterData();
    let k = 3, seed = 3, C, Cold, lab, phase, iter, converged, tween = 1;
    function reset() {
      C = initCenters(pts, k, seed);
      Cold = C.map((c) => c.slice());
      lab = null; phase = "assign"; iter = 0; converged = false; tween = 1;
    }
    function step() {
      if (converged) return;
      if (phase === "assign") {
        const nl = assign(pts, C);
        if (lab && nl.every((x, i) => x === lab[i])) { converged = true; return; }
        lab = nl; phase = "update"; iter++;
      } else {
        Cold = C.map((c) => c.slice());
        C = updateCenters(pts, lab, C);
        tween = 0;
        phase = "assign";
      }
    }
    const AX = { xmin: 30, xmax: 180, ymin: 50, ymax: 750 };
    const cv = MV.canvas(v.stage, {
      width: 640, height: 360, label: "k-Means auf Immobiliendaten",
      draw(ctx, w, h, c) {
        const cols = [c.s1, c.s2, c.s3, c.s4, c.s5, c.accent];
        const P = MV.plot(ctx, Object.assign({ x: 70, y: 14, w: w - 90, h: h - 60, xticks: [40, 60, 80, 100, 120, 140, 160, 180], yticks: [200, 400, 600], xlabel: "Wohnfläche in m²", ylabel: "Verkaufspreis in Tsd. Euro", ylabelOffset: 48 }, AX), c);
        const e = tween < 1 ? 1 - (1 - tween) ** 3 : 1;
        const Cd = C.map((cc, i) => [M.lerp(Cold[i][0], cc[0], e), M.lerp(Cold[i][1], cc[1], e)]);
        if (lab && phase === "update") pts.forEach((p, j) => MV.line(ctx, [[P.X(p[0]), P.Y(p[1])], [P.X(Cd[lab[j]][0]), P.Y(Cd[lab[j]][1])]], cols[lab[j]], 0.7, [2, 3]));
        pts.forEach((p, j) => MV.circle(ctx, P.X(p[0]), P.Y(p[1]), 4.5, lab ? cols[lab[j]] : c.muted));
        Cd.forEach((cc, i) => {
          const x = P.X(cc[0]), y = P.Y(cc[1]);
          ctx.save(); ctx.strokeStyle = c.text; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8); ctx.moveTo(x + 8, y - 8); ctx.lineTo(x - 8, y + 8); ctx.stroke();
          ctx.strokeStyle = cols[i]; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
        });
        MV.text(ctx, "× Clusterzentrum   ● Datenpunkt (Farbe = Cluster)", 82, 32, { size: 12, color: c.muted });
      }
    });
    function info() {
      const next = converged ? "konvergiert, die Zuordnung ändert sich nicht mehr" : phase === "assign" ? "nächster Schritt: Punkte dem nächsten Zentrum zuordnen (Schritt 3)" : "nächster Schritt: Zentren als Mittelwert neu berechnen (Schritt 4)";
      const sizes = lab ? C.map((_, i) => lab.filter((x) => x === i).length).join(", ") : "–";
      v.readout.textContent =
        `k = ${k}   Iteration ${iter}   ${next}\n` +
        `Punkte je Cluster: ${sizes}` + (lab ? `   Summe der quadrierten Abstände zum Zentrum: ${fmt(inertia(pts, lab, C), 0)}` : "") + "\n" +
        "Zentren: " + C.map((cc) => "(" + fmt(cc[0], 1) + "; " + fmt(cc[1], 1) + ")").join("  ");
    }
    function redraw() { cv.draw(); info(); }
    let acc = 0;
    const anim = MV.loop((dt) => {
      if (tween < 1) { tween = Math.min(1, tween + dt / 0.5); cv.draw(); return; }
      if (!playing) return false;
      acc += dt;
      if (acc < 0.5) return;
      acc = 0;
      step(); redraw();
      if (converged) { playing = false; playBtn.textContent = "▶ Abspielen"; }
    });
    let playing = false;
    const stop = () => { playing = false; playBtn.textContent = "▶ Abspielen"; };
    MV.slider(v.controls, { label: "Anzahl Cluster k", min: 1, max: 6, step: 1, value: k, digits: 0, oninput(x) { k = x; stop(); reset(); redraw(); } });
    MV.button(v.controls, "Schritt", () => { stop(); step(); redraw(); anim.start(); });
    const playBtn = MV.button(v.controls, "▶ Abspielen", function () {
      if (playing) { stop(); return; }
      if (converged) reset();
      playing = true;
      this.textContent = "❚❚ Pause";
      anim.start();
    }, "primary");
    MV.button(v.controls, "Neu initialisieren", () => { stop(); seed++; reset(); redraw(); });
    reset();
    info();
  });

  /* ---------- kNN-Klassifikation ---------- */
  // vereinfachter Nachbau der Abbildung auf F27 um den Punkt (5; 3)
  const KNN_CORE = [
    [0.35, 0.35, 1], [-0.55, -0.4, 1],
    [0.9, -0.2, 2], [-0.3, 1.0, 2], [-1.1, 0.3, 2], [0.5, -1.1, 2], [1.2, 0.5, 2], [-0.8, -1.1, 2],
    [1.6, 1.2, 1], [1.9, -0.6, 1], [-1.7, 1.3, 1], [0.3, 1.95, 1], [-0.4, -1.95, 1]
  ];
  function knnData() {
    const r = M.rng(9);
    const pts = KNN_CORE.map(([dx, dy, c]) => ({ x: [5 + dx, 3 + dy], c }));
    for (let i = 0; i < 14; i++) pts.push({ x: [7.2 + r() * 2.4, 3.2 + r() * 2.5], c: 1 });
    for (let i = 0; i < 14; i++) pts.push({ x: [0.5 + r() * 2.4, 0.4 + r() * 2.6], c: 2 });
    for (let i = 0; i < 5; i++) pts.push({ x: [0.6 + r() * 2.5, 3.6 + r() * 2], c: 1 });
    for (let i = 0; i < 5; i++) pts.push({ x: [7 + r() * 2.5, 0.4 + r() * 2.2], c: 2 });
    return pts;
  }
  function knnClassify(pts, q, k) {
    const s = pts.map((p) => ({ p, d: Math.hypot(p.x[0] - q[0], p.x[1] - q[1]) })).sort((a, b) => a.d - b.d).slice(0, k);
    const n1 = s.filter((o) => o.p.c === 1).length, n2 = s.length - n1;
    const cls = n1 > n2 ? 1 : n2 > n1 ? 2 : s[0].p.c;
    return { nb: s, n1, n2, cls, tie: n1 === n2, r: s[s.length - 1].d };
  }

  MV.viz("k6-knn", function (v) {
    const pts = knnData();
    let q = [5, 3], k = 3, showMap = false;
    const S = 60, OX = 20, OY = 10;
    const X = (x) => OX + x * S, Y = (y) => OY + (6 - y) * S;
    const cv = MV.canvas(v.stage, {
      width: 640, height: 380, label: "kNN-Klassifikation mit verschiebbarem Anfragepunkt",
      draw(ctx, w, h, c) {
        const cols = { 1: c.s1, 2: c.s2 };
        if (showMap) {
          ctx.save();
          ctx.globalAlpha = 0.16;
          for (let gx = 0; gx < 10; gx += 0.1) for (let gy = 0; gy < 6; gy += 0.1) {
            ctx.fillStyle = cols[knnClassify(pts, [gx + 0.05, gy + 0.05], k).cls];
            ctx.fillRect(X(gx), Y(gy + 0.1), S * 0.1 + 0.5, S * 0.1 + 0.5);
          }
          ctx.restore();
        }
        ctx.strokeStyle = c.grid;
        ctx.strokeRect(X(0), Y(6), 10 * S, 6 * S);
        const res = knnClassify(pts, q, k);
        MV.circle(ctx, X(q[0]), Y(q[1]), res.r * S + 7, null, c.muted, 1.5);
        res.nb.forEach((o) => MV.line(ctx, [[X(q[0]), Y(q[1])], [X(o.p.x[0]), Y(o.p.x[1])]], c.grid, 1));
        pts.forEach((p) => {
          const x = X(p.x[0]), y = Y(p.x[1]);
          const isNb = res.nb.some((o) => o.p === p);
          ctx.save();
          ctx.fillStyle = cols[p.c];
          ctx.globalAlpha = isNb ? 1 : 0.55;
          ctx.beginPath();
          if (p.c === 1) ctx.rect(x - 5, y - 5, 10, 10);
          else { ctx.moveTo(x, y - 7); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 7); ctx.lineTo(x - 6, y); ctx.closePath(); }
          ctx.fill();
          if (isNb) { ctx.strokeStyle = c.text; ctx.lineWidth = 1.5; ctx.stroke(); }
          ctx.restore();
        });
        MV.circle(ctx, X(q[0]), Y(q[1]), 8, cols[res.cls], c.text, 2.5);
        MV.text(ctx, "■ Klasse 1   ◆ Klasse 2   ● Anfragepunkt (ziehen)", 30, 30, { size: 12, color: c.muted });
      }
    });
    function info() {
      const res = knnClassify(pts, q, k);
      v.readout.textContent =
        `k = ${k}: unter den ${k} nächsten Nachbarn sind ${res.n1} × Klasse 1 und ${res.n2} × Klasse 2\n` +
        `Entscheidung: Klasse ${res.cls}` + (res.tie ? " (Gleichstand, entschieden durch den nächsten Nachbarn)" : "") + `   Radius bis zum ${k}. Nachbarn: ${fmt(res.r, 2)}`;
    }
    MV.drag(cv, {
      down(p) { q = [M.clamp((p.x - OX) / S, 0, 10), M.clamp(6 - (p.y - OY) / S, 0, 6)]; cv.draw(); info(); return true; },
      move(p) { this.down(p); }
    });
    const ks = MV.slider(v.controls, { label: "Anzahl Nachbarn k", min: 1, max: 15, step: 1, value: k, digits: 0, oninput(x) { k = x; cv.draw(); info(); } });
    MV.checkbox(v.controls, { label: "Entscheidungsgebiete einfärben", value: false, onchange(x) { showMap = x; cv.draw(); } });
    MV.button(v.controls, "Beispiel k = 3", () => { q = [5, 3]; k = 3; ks.set(3); cv.draw(); info(); });
    MV.button(v.controls, "Beispiel k = 7", () => { q = [5, 3]; k = 7; ks.set(7); cv.draw(); info(); });
    info();
  });

  /* ---------- PCA in 2D ---------- */
  function covariance(pts) {
    const n = pts.length;
    const mu = [pts.reduce((s, p) => s + p[0], 0) / n, pts.reduce((s, p) => s + p[1], 0) / n];
    let a = 0, b = 0, d = 0;
    pts.forEach((p) => { const x = p[0] - mu[0], y = p[1] - mu[1]; a += x * x; b += x * y; d += y * y; });
    return { mu, S: [[a / n, b / n], [b / n, d / n]] };
  }
  // Eigenwerte und Eigenvektoren einer symmetrischen 2×2-Matrix, absteigend sortiert
  function eig2(S) {
    const a = S[0][0], b = S[0][1], d = S[1][1];
    const m = (a + d) / 2, r = Math.hypot((a - d) / 2, b);
    const l1 = m + r, l2 = m - r;
    const phi = 0.5 * Math.atan2(2 * b, a - d);
    return { l: [l1, l2], u: [[Math.cos(phi), Math.sin(phi)], [-Math.sin(phi), Math.cos(phi)]] };
  }
  function pcaData() {
    const r = M.rng(17);
    const g = () => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) * Math.SQRT2; };
    const th = M.rad(32);
    const pts = [];
    for (let i = 0; i < 70; i++) {
      const a = g() * 1.9, b = g() * 0.6;
      pts.push([5 + a * Math.cos(th) - b * Math.sin(th), 3 + a * Math.sin(th) + b * Math.cos(th)]);
    }
    return pts;
  }

  MV.viz("k6-pca", function (v) {
    const pts = pcaData();
    const { mu, S } = covariance(pts);
    const E = eig2(S);
    const tr = S[0][0] + S[1][1];
    let phi = 100;
    let showRec = true;
    const SC = 52, OX = 320 - 5 * SC, OY = 180 + 3 * SC;
    const X = (p) => [OX + p[0] * SC, OY - p[1] * SC];
    const u = () => [Math.cos(M.rad(phi)), Math.sin(M.rad(phi))];
    const sig2 = () => { const a = u(); return a[0] * (S[0][0] * a[0] + S[0][1] * a[1]) + a[1] * (S[1][0] * a[0] + S[1][1] * a[1]); };
    const main = MV.canvas(v.stage, {
      width: 640, height: 360, label: "PCA: Projektion auf eine Richtung u",
      draw(ctx, w, h, c) {
        const a = u();
        const m = X(mu);
        MV.line(ctx, [X([mu[0] - a[0] * 12, mu[1] - a[1] * 12]), X([mu[0] + a[0] * 12, mu[1] + a[1] * 12])], c.s1, 2);
        pts.forEach((p) => {
          const z = (p[0] - mu[0]) * a[0] + (p[1] - mu[1]) * a[1];
          const xh = [mu[0] + a[0] * z, mu[1] + a[1] * z];
          if (showRec) MV.line(ctx, [X(p), X(xh)], c.bad, 1);
          MV.circle(ctx, X(p)[0], X(p)[1], 3.5, c.muted);
          if (showRec) MV.circle(ctx, X(xh)[0], X(xh)[1], 2.5, c.s1);
        });
        if (showEig) [0, 1].forEach((j) => {
          const s = Math.sqrt(E.l[j]) * 2;
          MV.arrow(ctx, m[0], m[1], X([mu[0] + E.u[j][0] * s, mu[1] + E.u[j][1] * s])[0], X([mu[0] + E.u[j][0] * s, mu[1] + E.u[j][1] * s])[1], j ? c.s4 : c.s3, 2.5);
        });
        MV.arrow(ctx, m[0], m[1], X([mu[0] + a[0] * 1.5, mu[1] + a[1] * 1.5])[0], X([mu[0] + a[0] * 1.5, mu[1] + a[1] * 1.5])[1], c.s1, 3.5, 12);
        MV.circle(ctx, m[0], m[1], 5, c.text);
        MV.text(ctx, "μ", m[0] + 8, m[1] + 16, { size: 13, color: c.text, bold: true });
        MV.text(ctx, "u", X([mu[0] + a[0] * 1.7, mu[1] + a[1] * 1.7])[0], X([mu[0] + a[0] * 1.7, mu[1] + a[1] * 1.7])[1], { size: 15, color: c.s1, bold: true });
        MV.text(ctx, "● Daten xₙ   ● Rekonstruktion x̂ = μ + u·z   — Rekonstruktionsfehler", 12, 20, { size: 12, color: c.muted });
        if (showEig) MV.text(ctx, "→ u₁ (λ₁)   → u₂ (λ₂), Pfeillänge 2√λ", 12, 38, { size: 12, color: c.s3 });
        MV.text(ctx, "Richtung durch Ziehen im Bild drehen", w - 12, h - 10, { size: 11, color: c.muted, align: "right" });
      }
    });
    const curve = MV.canvas(v.stage, {
      width: 640, height: 170, label: "Varianz in Abhängigkeit vom Winkel",
      draw(ctx, w, h, c) {
        const P = MV.plot(ctx, { x: 64, y: 12, w: w - 84, h: h - 52, xmin: 0, xmax: 180, ymin: 0, ymax: Math.ceil(E.l[0] + 0.5), xticks: [0, 30, 60, 90, 120, 150, 180], yticks: [0, 1, 2, 3, 4].filter((t) => t <= Math.ceil(E.l[0] + 0.5)), xlabel: "Winkel von u in Grad", ylabel: "σ² = uᵀΣu", ylabelOffset: 44 }, c);
        const pl = [];
        for (let f = 0; f <= 180; f += 1) { const a = [Math.cos(M.rad(f)), Math.sin(M.rad(f))]; pl.push([P.X(f), P.Y(a[0] * (S[0][0] * a[0] + S[0][1] * a[1]) + a[1] * (S[1][0] * a[0] + S[1][1] * a[1]))]); }
        MV.line(ctx, [[P.X(0), P.Y(tr)], [P.X(180), P.Y(tr)]], c.grid, 1, [4, 3]);
        MV.line(ctx, pl, c.s1, 2.2);
        MV.circle(ctx, P.X(phi), P.Y(sig2()), 6, c.s1, c.text, 1.5);
        MV.text(ctx, "Gesamtvarianz λ₁ + λ₂", P.X(178), P.Y(tr) - 5, { size: 11, color: c.muted, align: "right" });
      }
    });
    let showEig = false;
    function info() {
      const s2 = sig2();
      const a = u();
      v.readout.textContent =
        `μ = (${fmt(mu[0], 2)}; ${fmt(mu[1], 2)})   Σ = [[${fmt(S[0][0], 2)}; ${fmt(S[0][1], 2)}], [${fmt(S[1][0], 2)}; ${fmt(S[1][1], 2)}]]   Eigenwerte λ₁ = ${fmt(E.l[0], 2)}, λ₂ = ${fmt(E.l[1], 2)}\n` +
        `u = (${fmt(a[0], 3)}; ${fmt(a[1], 3)})   σ² = uᵀΣu = ${fmt(s2, 3)}   mittlerer Rekonstruktionsfehler = ${fmt(tr - s2, 3)}   Summe = ${fmt(tr, 3)}\n` +
        `Bei u = u₁: erhaltene Varianz λ₁/(λ₁ + λ₂) = ${fmt(100 * E.l[0] / tr, 1)} %   aktuell σ²/(λ₁ + λ₂) = ${fmt(100 * s2 / tr, 1)} %`;
    }
    function redraw() { main.draw(); curve.draw(); info(); }
    const ps = MV.slider(v.controls, { label: "Winkel von u", min: 0, max: 180, step: 0.5, value: phi, digits: 1, unit: "°", oninput(x) { phi = x; redraw(); } });
    MV.drag(main, {
      down(p) {
        const m = X(mu);
        let f = M.deg(Math.atan2(m[1] - p.y, p.x - m[0]));
        if (f < 0) f += 180;
        if (f > 180) f -= 180;
        phi = f; ps.set(Math.round(f * 2) / 2); redraw();
        return true;
      },
      move(p) { this.down(p); }
    });
    MV.button(v.controls, "u₁ einrasten", () => {
      let f = M.deg(Math.atan2(E.u[0][1], E.u[0][0]));
      if (f < 0) f += 180;
      phi = f; ps.set(f); redraw();
    }, "primary");
    MV.checkbox(v.controls, { label: "Eigenvektoren zeigen", value: false, onchange(x) { showEig = x; main.draw(); } });
    MV.checkbox(v.controls, { label: "Projektion und Rekonstruktion", value: true, onchange(x) { showRec = x; main.draw(); } });
    info();
  });

  if (typeof module !== "undefined") module.exports = { HOUSES, CLUSTER_SLIDE, clusterData, mse, lsFit, gdStep, assign, updateCenters, inertia, initCenters, knnData, knnClassify, covariance, eig2, pcaData };
})();
