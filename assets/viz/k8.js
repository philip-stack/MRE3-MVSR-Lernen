/* Visualisierungen Kapitel 8, Deep Learning */
(function () {
  "use strict";
  const { M, fmt } = MV;

  /* ---------- Hilfen ---------- */
  function rgb(hex) {
    const h = hex.replace("#", "");
    const f = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
    return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
  }
  function mix(a, b, t) {
    const A = rgb(a), B = rgb(b);
    return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")";
  }
  function alpha(hex, a) {
    return "rgba(" + rgb(hex).join(",") + "," + a + ")";
  }
  function gauss(r) {
    return Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  }
  function zahl(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  }

  /* Kleinste Quadrate über Householder-QR, stabil auch für Grad 12 */
  function lsqQR(A, b) {
    const m = A.length, n = A[0].length;
    const R = A.map((r) => r.slice());
    const y = b.slice();
    for (let j = 0; j < n; j++) {
      let nr = 0;
      for (let i = j; i < m; i++) nr += R[i][j] * R[i][j];
      nr = Math.sqrt(nr);
      if (nr < 1e-14) continue;
      const a = R[j][j] > 0 ? -nr : nr;
      const v = new Array(m).fill(0);
      for (let i = j; i < m; i++) v[i] = R[i][j];
      v[j] -= a;
      let vv = 0;
      for (let i = j; i < m; i++) vv += v[i] * v[i];
      if (vv < 1e-30) continue;
      for (let k = j; k < n; k++) {
        let s = 0;
        for (let i = j; i < m; i++) s += v[i] * R[i][k];
        s = 2 * s / vv;
        for (let i = j; i < m; i++) R[i][k] -= s * v[i];
      }
      let s = 0;
      for (let i = j; i < m; i++) s += v[i] * y[i];
      s = 2 * s / vv;
      for (let i = j; i < m; i++) y[i] -= s * v[i];
    }
    const x = new Array(n).fill(0);
    for (let j = n - 1; j >= 0; j--) {
      let s = y[j];
      for (let k = j + 1; k < n; k++) s -= R[j][k] * x[k];
      x[j] = Math.abs(R[j][j]) < 1e-14 ? 0 : s / R[j][j];
    }
    return x;
  }
  function polyfit(xs, ys, deg) {
    return lsqQR(xs.map((x) => { const r = []; let p = 1; for (let i = 0; i <= deg; i++) { r.push(p); p *= x; } return r; }), ys);
  }
  function polyval(c, x) {
    let s = 0;
    for (let i = c.length - 1; i >= 0; i--) s = s * x + c[i];
    return s;
  }

  /* ---------- Under-, Good- und Overfitting ---------- */
  MV.viz("k8-fit", function (v) {
    const f = (x) => Math.sin(2.6 * x) + 0.4 * x;
    const NT = 14, NV = 40, SIG = 0.22;
    let seed = 3, deg = 3, showVal = true;
    let data, errs;

    function sample() {
      const r = M.rng(seed);
      const xt = [], yt = [], xv = [], yv = [];
      for (let i = 0; i < NT; i++) { const x = -1 + 2 * (i + 0.5) / NT + (r() - 0.5) * 0.1; xt.push(x); yt.push(f(x) + SIG * gauss(r)); }
      for (let i = 0; i < NV; i++) { const x = -1 + 2 * r(); xv.push(x); yv.push(f(x) + SIG * gauss(r)); }
      data = { xt, yt, xv, yv, fits: [] };
      errs = [];
      for (let d = 1; d <= 12; d++) {
        const c = polyfit(xt, yt, d);
        const mse = (X, Y) => X.reduce((a, x, i) => a + (polyval(c, x) - Y[i]) ** 2, 0) / X.length;
        data.fits[d] = c;
        errs[d] = { tr: Math.max(mse(xt, yt), 1e-4), va: mse(xv, yv) };
      }
    }
    function bestDeg() {
      let b = 1;
      for (let d = 2; d <= 12; d++) if (errs[d].va < errs[b].va) b = d;
      return b;
    }

    const cv = MV.canvas(v.stage, {
      width: 680, height: 352, label: "Polynomfit und Fehler über dem Grad",
      draw(ctx, w, h, c) {
        const P = MV.plot(ctx, { x: 50, y: 28, w: 300, h: 262, xmin: -1, xmax: 1, ymin: -2, ymax: 2, xticks: [-1, -0.5, 0, 0.5, 1], yticks: [-2, -1, 0, 1, 2], xdigits: 1, xlabel: "x", ylabel: "y", ylabelOffset: 30 }, c);
        MV.text(ctx, "Daten und Polynom vom Grad " + deg, 50, 18, { size: 12, color: c.muted, bold: true });
        P.clip();
        const tp = [];
        for (let x = -1; x <= 1.0001; x += 0.01) tp.push([P.X(x), P.Y(f(x))]);
        MV.line(ctx, tp, c.muted, 1.2, [4, 4]);
        const cf = data.fits[deg];
        const fp = [];
        for (let x = -1; x <= 1.0001; x += 0.004) fp.push([P.X(x), P.Y(M.clamp(polyval(cf, x), -6, 6))]);
        MV.line(ctx, fp, c.s2, 2.4);
        if (showVal) data.xv.forEach((x, i) => MV.circle(ctx, P.X(x), P.Y(data.yv[i]), 3.2, null, c.s4, 1.5));
        data.xt.forEach((x, i) => MV.circle(ctx, P.X(x), P.Y(data.yt[i]), 4, c.s1));
        P.unclip();
        MV.circle(ctx, 62, 340, 4, c.s1); MV.text(ctx, "Training", 70, 344, { size: 11, color: c.muted });
        if (showVal) { MV.circle(ctx, 132, 340, 3.2, null, c.s4, 1.5); MV.text(ctx, "Validierung", 140, 344, { size: 11, color: c.muted }); }
        MV.line(ctx, [[215, 340], [235, 340]], c.muted, 1.2, [4, 4]); MV.text(ctx, "wahre Funktion", 240, 344, { size: 11, color: c.muted });

        const Q = MV.plot(ctx, { x: 430, y: 28, w: 230, h: 262, xmin: 0.5, xmax: 12.5, ymin: 0.001, ymax: 100, logY: true, xticks: [1, 3, 5, 7, 9, 11], yticks: [0.001, 0.01, 0.1, 1, 10, 100], yfmt: (t) => (t >= 1 ? fmt(t, 0) : fmt(t, -Math.log10(t))), xlabel: "Polynomgrad", ylabel: "MSE (log)", ylabelOffset: 44 }, c);
        MV.text(ctx, "Fehler über dem Grad", 430, 18, { size: 12, color: c.muted, bold: true });
        ctx.fillStyle = alpha(c.accent, 0.14);
        ctx.fillRect(Q.X(deg - 0.5), 28, Q.X(1) - Q.X(0), 262);
        Q.clip();
        const yc = (e) => M.clamp(e, 0.0008, 150);
        MV.line(ctx, errs.slice(1).map((e, i) => [Q.X(i + 1), Q.Y(yc(e.tr))]), c.s1, 2);
        MV.line(ctx, errs.slice(1).map((e, i) => [Q.X(i + 1), Q.Y(yc(e.va))]), c.s4, 2);
        errs.slice(1).forEach((e, i) => { MV.circle(ctx, Q.X(i + 1), Q.Y(yc(e.tr)), 3, c.s1); MV.circle(ctx, Q.X(i + 1), Q.Y(yc(e.va)), 3, c.s4); });
        Q.unclip();
        MV.circle(ctx, Q.X(deg), Q.Y(yc(errs[deg].va)), 6, null, c.text, 2);
        MV.text(ctx, "Training", 440, 344, { size: 11, color: c.s1, bold: true });
        MV.text(ctx, "Validierung", 500, 344, { size: 11, color: c.s4, bold: true });
      }
    });
    function info() {
      const b = bestDeg();
      const e = errs[deg];
      const regime = deg < b ? "Underfitting: Modell zu einfach, beide Fehler hoch" : deg === b ? "gutes Fitting: kleinster Validierungsfehler" : (e.va > 3 * errs[b].va ? "Overfitting: Trainingsfehler klein, Validierungsfehler groß" : "beginnendes Overfitting");
      v.readout.textContent = `Grad ${deg} (${deg + 1} Parameter, ${NT} Trainingspunkte)   MSE Training ${fmt(e.tr, 3)}   MSE Validierung ${fmt(e.va, 3)}\n${regime}. Bester Grad nach Validierung: ${b}`;
    }
    function set(d) { deg = d; sl.set(d); cv.draw(); info(); }
    const sl = MV.slider(v.controls, { label: "Polynomgrad", min: 1, max: 12, step: 1, value: 3, digits: 0, oninput(x) { deg = x; cv.draw(); info(); } });
    MV.button(v.controls, "Underfitting", () => set(1));
    MV.button(v.controls, "Gutes Fitting", () => set(bestDeg()));
    MV.button(v.controls, "Overfitting", () => set(12));
    MV.checkbox(v.controls, { label: "Validierungspunkte zeigen", value: true, onchange(x) { showVal = x; cv.draw(); } });
    MV.button(v.controls, "Neue Stichprobe", () => { seed = seed * 7 + 5; sample(); cv.draw(); info(); });
    sample();
    info();
  });

  /* ---------- Fehlerfunktion und Gradient Descent ---------- */
  MV.viz("k8-gd", function (v) {
    const r = M.rng(5);
    const X = [], Y = [];
    for (let i = 0; i < 12; i++) { const x = -0.5 + 3 * i / 11; X.push(x); Y.push(2.5 * x + 1 + 0.4 * gauss(r)); }
    const n = X.length;
    const loss = (k, d) => X.reduce((a, x, i) => a + (k * x + d - Y[i]) ** 2, 0) / n;
    const grad = (k, d) => {
      let gk = 0, gd = 0;
      X.forEach((x, i) => { const e = k * x + d - Y[i]; gk += 2 * e * x / n; gd += 2 * e / n; });
      return [gk, gd];
    };
    const opt = M.lstsq(X.map((x) => [x, 1]), Y);
    const mx = X.reduce((a, b) => a + b) / n, mxx = X.reduce((a, b) => a + b * b, 0) / n;
    const tr = 2 * mxx + 2, det = 4 * mxx - 4 * mx * mx;
    const lmax = tr / 2 + Math.sqrt(tr * tr / 4 - det);
    const K0 = -1, K1 = 5, D0 = -2.5, D1 = 5;
    let eta = 0.05;
    let start = [-0.5, 4];
    let path, hist, diverged;
    function reset() { path = [start.slice()]; hist = [loss(start[0], start[1])]; diverged = false; }
    function step() {
      if (diverged) return;
      const p = path[path.length - 1];
      const g = grad(p[0], p[1]);
      const q = [p[0] - eta * g[0], p[1] - eta * g[1]];
      path.push(q);
      const L = loss(q[0], q[1]);
      hist.push(L);
      if (!isFinite(L) || L > 1e6) diverged = true;
    }

    const box = { x: 50, y: 30, w: 280, h: 260 };
    let field = null;
    function buildField() {
      const C = 70, R = 65, vals = [];
      let lo = Infinity, hi = -Infinity;
      for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
        const k = K0 + (i + 0.5) / C * (K1 - K0), d = D1 - (j + 0.5) / R * (D1 - D0);
        const l = Math.log(loss(k, d));
        vals.push(l); lo = Math.min(lo, l); hi = Math.max(hi, l);
      }
      field = { C, R, vals, lo, hi };
    }
    buildField();

    const cv = MV.canvas(v.stage, {
      width: 680, height: 330, label: "Fehlerfunktion über k und d mit Gradientenabstieg",
      draw(ctx, w, h, c) {
        const P = MV.plot(ctx, Object.assign({ xmin: K0, xmax: K1, ymin: D0, ymax: D1, xticks: [-1, 0, 1, 2, 3, 4, 5], yticks: [-2, 0, 2, 4], xlabel: "Steigung k", ylabel: "Verschiebung d", ylabelOffset: 30, grid: false }, box), c);
        const cw = box.w / field.C, ch = box.h / field.R;
        const LV = 14;
        for (let j = 0; j < field.R; j++) for (let i = 0; i < field.C; i++) {
          const t = (field.vals[j * field.C + i] - field.lo) / (field.hi - field.lo);
          const lv = Math.floor(t * LV);
          ctx.fillStyle = mix(c.bg, c.s1, 0.62 - 0.6 * lv / LV + (lv % 2 ? 0.05 : 0));
          ctx.fillRect(box.x + i * cw, box.y + j * ch, cw + 0.6, ch + 0.6);
        }
        ctx.strokeStyle = c.muted; ctx.strokeRect(box.x, box.y, box.w, box.h);
        MV.text(ctx, "L(k, d), kräftigere Farbe = kleinerer Loss", box.x, 20, { size: 12, color: c.muted, bold: true });
        const ox = P.X(opt[0]), oy = P.Y(opt[1]);
        MV.line(ctx, [[ox - 6, oy - 6], [ox + 6, oy + 6]], c.s3, 2.5);
        MV.line(ctx, [[ox - 6, oy + 6], [ox + 6, oy - 6]], c.s3, 2.5);
        P.clip();
        MV.line(ctx, path.map((p) => [P.X(p[0]), P.Y(p[1])]), c.s2, 1.8);
        path.forEach((p, i) => MV.circle(ctx, P.X(p[0]), P.Y(p[1]), i === path.length - 1 ? 5 : 2.6, c.s2));
        P.unclip();
        MV.circle(ctx, P.X(start[0]), P.Y(start[1]), 6, null, c.text, 2);

        const Q = MV.plot(ctx, { x: 400, y: 30, w: 260, h: 260, xmin: -0.7, xmax: 2.7, ymin: -3, ymax: 9, xticks: [0, 1, 2], yticks: [-2, 0, 2, 4, 6, 8], xlabel: "x", ylabel: "y", ylabelOffset: 26 }, c);
        MV.text(ctx, "Daten und aktuelle Gerade y = kx + d", 400, 20, { size: 12, color: c.muted, bold: true });
        const p = path[path.length - 1];
        Q.clip();
        MV.line(ctx, [[Q.X(-0.7), Q.Y(opt[0] * -0.7 + opt[1])], [Q.X(2.7), Q.Y(opt[0] * 2.7 + opt[1])]], c.s3, 1.2, [5, 4]);
        if (isFinite(p[0]) && Math.abs(p[0]) < 1e5) {
          X.forEach((x, i) => MV.line(ctx, [[Q.X(x), Q.Y(Y[i])], [Q.X(x), Q.Y(M.clamp(p[0] * x + p[1], -50, 50))]], alpha(c.s2, 0.45), 1));
          MV.line(ctx, [[Q.X(-0.7), Q.Y(M.clamp(p[0] * -0.7 + p[1], -1e3, 1e3))], [Q.X(2.7), Q.Y(M.clamp(p[0] * 2.7 + p[1], -1e3, 1e3))]], c.s2, 2.4);
        }
        X.forEach((x, i) => MV.circle(ctx, Q.X(x), Q.Y(Y[i]), 4, c.s1));
        Q.unclip();
      }
    });
    const lcv = MV.canvas(v.stage, {
      width: 680, height: 170, label: "Loss über den Iterationen",
      draw(ctx, w, h, c) {
        const nmax = Math.max(20, hist.length - 1);
        const P = MV.plot(ctx, { x: 60, y: 14, w: 600, h: 112, xmin: 0, xmax: nmax, ymin: 0.05, ymax: 1000, logY: true, xticks: [0, Math.round(nmax / 4), Math.round(nmax / 2), Math.round(3 * nmax / 4), nmax], yticks: [0.1, 1, 10, 100, 1000], yfmt: (t) => (t >= 1 ? fmt(t, 0) : fmt(t, 1)), xlabel: "Iteration t", ylabel: "Loss", ylabelOffset: 44 }, c);
        P.clip();
        MV.line(ctx, [[P.X(0), P.Y(loss(opt[0], opt[1]))], [P.X(nmax), P.Y(loss(opt[0], opt[1]))]], c.s3, 1.2, [5, 4]);
        MV.line(ctx, hist.map((l, i) => [P.X(i), P.Y(M.clamp(l, 0.05, 1e4))]), c.s2, 2);
        P.unclip();
      }
    });
    function info() {
      const p = path[path.length - 1];
      const g = grad(p[0], p[1]);
      const e1 = Math.round(1 / lmax * 100) / 100, e2 = Math.floor(2 / lmax * 100) / 100;
      const reg = eta < 1 / lmax ? "monoton ins Tal" : eta < 2 / lmax ? "schwingt über das Tal, konvergiert aber" : "divergiert";
      v.readout.textContent =
        `t = ${path.length - 1}   k = ${fmt(p[0], 3)}   d = ${fmt(p[1], 3)}   L = ${diverged ? "→ ∞" : fmt(hist[hist.length - 1], 4)}   ∇L = (${fmt(g[0], 2)}, ${fmt(g[1], 2)})\n` +
        `Minimum (grünes Kreuz) bei k = ${fmt(opt[0], 2)}, d = ${fmt(opt[1], 2)}.   η = ${fmt(eta, 2)}: ${reg}` +
        `\nFür dieses Beispiel schwingt der Pfad ab η ≈ ${fmt(e1, 2)} und divergiert ab η ≈ ${fmt(e2, 2)}.` + (diverged ? "   Abbruch, der Loss wächst über alle Grenzen." : "");
    }
    function redraw() { cv.draw(); lcv.draw(); info(); }
    let acc = 0;
    const anim = MV.loop((dt) => {
      acc += dt;
      while (acc > 0.08) { acc -= 0.08; step(); }
      redraw();
      if (diverged || path.length > 400) { playBtn.textContent = "▶ Abspielen"; return false; }
    });
    MV.drag(cv, {
      down(p) {
        if (p.x < box.x || p.x > box.x + box.w || p.y < box.y || p.y > box.y + box.h) return false;
        start = [K0 + (p.x - box.x) / box.w * (K1 - K0), D1 - (p.y - box.y) / box.h * (D1 - D0)];
        reset(); redraw();
        return false;
      }
    });
    const etaSl = MV.slider(v.controls, { label: "Lernrate η", min: 0.01, max: 0.45, step: 0.01, value: eta, oninput(x) { eta = x; reset(); redraw(); } });
    MV.button(v.controls, "Ein Schritt", () => { step(); redraw(); });
    const playBtn = MV.button(v.controls, "▶ Abspielen", function () {
      if (anim.running) { anim.stop(); this.textContent = "▶ Abspielen"; return; }
      if (diverged) reset();
      this.textContent = "❚❚ Pause";
      anim.start();
    }, "primary");
    MV.button(v.controls, "Zurücksetzen", () => { anim.stop(); playBtn.textContent = "▶ Abspielen"; reset(); redraw(); });
    [0.05, 0.3, 0.42].forEach((e) => MV.button(v.controls, "η = " + fmt(e, 2), () => { anim.stop(); playBtn.textContent = "▶ Abspielen"; etaSl.set(e, true); }));
    reset();
    info();
  });

  /* ---------- MLP mit und ohne Aktivierung ---------- */
  const ACT = {
    none: { f: (z) => z, d: () => 1, eta: 0.01, name: "keine (Identität)" },
    relu: { f: (z) => (z > 0 ? z : 0), d: (z) => (z > 0 ? 1 : 0), eta: 0.05, name: "ReLU" },
    tanh: { f: (z) => Math.tanh(z), d: (z) => { const t = Math.tanh(z); return 1 - t * t; }, eta: 0.05, name: "Tanh" }
  };
  const NH = 16;
  function mlpInit(seed) {
    const r = M.rng(seed);
    const p = { w1: [], b1: [], w2: [], b2: 0 };
    for (let j = 0; j < NH; j++) { p.w1.push(gauss(r) * 2); p.b1.push((r() * 2 - 1) * 1.5); p.w2.push(gauss(r) * Math.sqrt(1 / NH)); }
    return p;
  }
  function mlpOut(p, a, x) {
    let y = p.b2;
    for (let j = 0; j < NH; j++) y += p.w2[j] * a.f(p.w1[j] * x + p.b1[j]);
    return y;
  }
  function mlpStep(p, a, xs, ys, eta) {
    const g1 = new Array(NH).fill(0), gb = new Array(NH).fill(0), g2 = new Array(NH).fill(0);
    let gb2 = 0, L = 0;
    const n = xs.length;
    for (let i = 0; i < n; i++) {
      const x = xs[i], z = [], h = [];
      let y = p.b2;
      for (let j = 0; j < NH; j++) { z[j] = p.w1[j] * x + p.b1[j]; h[j] = a.f(z[j]); y += p.w2[j] * h[j]; }
      const e = y - ys[i];
      L += e * e / n;
      const dy = 2 * e / n;
      gb2 += dy;
      for (let j = 0; j < NH; j++) { g2[j] += dy * h[j]; const dz = dy * p.w2[j] * a.d(z[j]); g1[j] += dz * x; gb[j] += dz; }
    }
    for (let j = 0; j < NH; j++) { p.w1[j] -= eta * g1[j]; p.b1[j] -= eta * gb[j]; p.w2[j] -= eta * g2[j]; }
    p.b2 -= eta * gb2;
    return L;
  }

  MV.viz("k8-mlp", function (v) {
    const target = (x) => Math.sin(3 * x) * 0.8 + 0.3 * x * x;
    const xs = [], ys = [];
    for (let i = 0; i < 25; i++) { const x = -1 + 2 * i / 24; xs.push(x); ys.push(target(x)); }
    let actKey = "relu", seed = 4, it = 0, L = 0, contrib = false;
    let p = mlpInit(seed);
    function reset() { p = mlpInit(seed); it = 0; L = xs.reduce((a, x, i) => a + (mlpOut(p, ACT[actKey], x) - ys[i]) ** 2, 0) / xs.length; }

    const cv = MV.canvas(v.stage, {
      width: 680, height: 330, label: "Ausgabe des 1-16-1-Netzes",
      draw(ctx, w, h, c) {
        const a = ACT[actKey];
        const P = MV.plot(ctx, { x: 50, y: 28, w: 400, h: 260, xmin: -1.2, xmax: 1.2, ymin: -1.4, ymax: 1.4, xticks: [-1, -0.5, 0, 0.5, 1], yticks: [-1, 0, 1], xdigits: 1, xlabel: "Eingang x", ylabel: "Ausgang y", ylabelOffset: 30 }, c);
        MV.text(ctx, "Netz 1-16-1, Aktivierung: " + a.name, 50, 18, { size: 12, color: c.muted, bold: true });
        P.clip();
        if (contrib) {
          for (let j = 0; j < NH; j++) {
            const pts = [];
            for (let x = -1.2; x <= 1.2001; x += 0.01) pts.push([P.X(x), P.Y(p.w2[j] * a.f(p.w1[j] * x + p.b1[j]))]);
            MV.line(ctx, pts, alpha(c.s5, 0.45), 1);
          }
        }
        const pts = [];
        for (let x = -1.2; x <= 1.2001; x += 0.005) pts.push([P.X(x), P.Y(mlpOut(p, a, x))]);
        MV.line(ctx, pts, c.s2, 2.6);
        xs.forEach((x, i) => MV.circle(ctx, P.X(x), P.Y(ys[i]), 3.5, c.s1));
        P.unclip();

        const R1 = MV.plot(ctx, { x: 510, y: 28, w: 150, h: 105, xmin: -3, xmax: 3, ymin: -1.2, ymax: 3, xticks: [-2, 0, 2], yticks: [0, 2], grid: true }, c);
        MV.text(ctx, "ReLU(z) = max(0, z)", 510, 20, { size: 11, color: actKey === "relu" ? c.s2 : c.muted, bold: actKey === "relu" });
        MV.line(ctx, [[R1.X(-3), R1.Y(0)], [R1.X(0), R1.Y(0)], [R1.X(3), R1.Y(3)]], actKey === "relu" ? c.s2 : c.muted, 2);
        const R2 = MV.plot(ctx, { x: 510, y: 183, w: 150, h: 105, xmin: -3, xmax: 3, ymin: -1.2, ymax: 1.2, xticks: [-2, 0, 2], yticks: [-1, 0, 1], grid: true }, c);
        MV.text(ctx, "tanh(z)", 510, 175, { size: 11, color: actKey === "tanh" ? c.s2 : c.muted, bold: actKey === "tanh" });
        const tp = [];
        for (let z = -3; z <= 3.001; z += 0.05) tp.push([R2.X(z), R2.Y(Math.tanh(z))]);
        MV.line(ctx, tp, actKey === "tanh" ? c.s2 : c.muted, 2);
        MV.text(ctx, "z", 664, 300, { size: 11, color: c.muted });
      }
    });
    function info() {
      v.readout.textContent = `Iteration ${it}   Loss (MSE) ${fmt(L, 4)}   Lernrate ${fmt(ACT[actKey].eta, 2)}` +
        (actKey === "none" ? "\nOhne σ ist das ganze Netz eine Linearkombination linearer Funktionen. Die Ausgabe bleibt eine Gerade, der Loss bleibt bei rund 0,131." : "\nMit σ knickt bzw. krümmt jedes Neuron die Gerade. Die Summe der 16 Teilfunktionen kann die Kurve annähern.");
    }
    const anim = MV.loop((dt) => {
      const n = Math.round(M.clamp(dt * 2400, 20, 120));
      for (let s = 0; s < n; s++) L = mlpStep(p, ACT[actKey], xs, ys, ACT[actKey].eta);
      it += n;
      cv.draw(); info();
      if (it >= 20000) { playBtn.textContent = "▶ Trainieren"; return false; }
    });
    MV.select(v.controls, {
      label: "Aktivierung σ", value: "relu",
      options: [["none", "keine (σ(z) = z)"], ["relu", "ReLU"], ["tanh", "Tanh"]],
      onchange(val) { actKey = val; reset(); cv.draw(); info(); }
    });
    const playBtn = MV.button(v.controls, "▶ Trainieren", function () {
      if (anim.running) { anim.stop(); this.textContent = "▶ Trainieren"; return; }
      if (it >= 20000) reset();
      this.textContent = "❚❚ Pause";
      anim.start();
    }, "primary");
    MV.button(v.controls, "Neu initialisieren", () => { seed += 1; reset(); cv.draw(); info(); });
    MV.checkbox(v.controls, { label: "Beiträge der 16 Neuronen", value: false, onchange(x) { contrib = x; cv.draw(); } });
    reset();
    info();
  });

  /* ---------- Flattening ---------- */
  MV.viz("k8-flatten", function (v) {
    const H = 6, W = 6;
    let ch = 1, nb = 4, hover = null, res = 224, hid = 1024;
    const cell = 32, gx = 30, gy = 40;
    const r = M.rng(9);
    const gray = [];
    for (let i = 0; i < H * W; i++) gray.push(0.25 + 0.6 * r());
    const vx = 30, vcell = 17, vperRow = 36;
    const vy0 = () => (ch === 1 ? 296 : 264);
    const neighbours = (rr, cc) => {
      const d4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      const d8 = d4.concat([[-1, -1], [-1, 1], [1, -1], [1, 1]]);
      return (nb === 4 ? d4 : d8).map(([a, b]) => [rr + a, cc + b]).filter(([a, b]) => a >= 0 && a < H && b >= 0 && b < W);
    };
    const idx = (rr, cc, k) => (rr * W + cc) * ch + (k || 0);

    const cv = MV.canvas(v.stage, {
      width: 680, height: 362, label: "Bildraster und flacher Vektor",
      draw(ctx, w, h, c) {
        MV.text(ctx, "Bild " + H + " × " + W + " × " + ch, gx, 26, { size: 12, color: c.muted, bold: true });
        const nbs = hover ? neighbours(hover[0], hover[1]) : [];
        const isNb = (a, b) => nbs.some(([x, y]) => x === a && y === b);
        for (let rr = 0; rr < H; rr++) for (let cc = 0; cc < W; cc++) {
          const g = gray[rr * W + cc];
          ctx.fillStyle = mix(c.bg, c.text, g * 0.55);
          ctx.fillRect(gx + cc * cell, gy + rr * cell, cell - 2, cell - 2);
          const hi = hover && hover[0] === rr && hover[1] === cc;
          if (hi || isNb(rr, cc)) {
            ctx.strokeStyle = hi ? c.s2 : c.s4; ctx.lineWidth = 3;
            ctx.strokeRect(gx + cc * cell + 1.5, gy + rr * cell + 1.5, cell - 5, cell - 5);
          }
          MV.text(ctx, String(idx(rr, cc)), gx + cc * cell + (cell - 2) / 2, gy + rr * cell + 20, { size: 10, color: g > 0.55 ? c.surface : c.text, align: "center" });
        }
        const vy = vy0();
        MV.text(ctx, "flatten → Vektor der Länge " + H * W * ch + (ch === 3 ? " (Reihenfolge pro Pixel R, G, B)" : ""), vx, vy - 12, { size: 12, color: c.muted, bold: true });
        const N = H * W * ch;
        for (let i = 0; i < N; i++) {
          const row = Math.floor(i / vperRow), col = i % vperRow;
          const pix = Math.floor(i / ch), k = i % ch;
          const g = gray[pix];
          ctx.fillStyle = ch === 3 ? mix(c.bg, [c.s2, c.s3, c.s1][k], 0.25 + g * 0.5) : mix(c.bg, c.text, g * 0.55);
          const x = vx + col * vcell, y = vy + row * (vcell + 14);
          ctx.fillRect(x, y, vcell - 2, vcell);
          const pr = Math.floor(pix / W), pc = pix % W;
          const hi = hover && hover[0] === pr && hover[1] === pc;
          if (hi || isNb(pr, pc)) { ctx.strokeStyle = hi ? c.s2 : c.s4; ctx.lineWidth = 2.5; ctx.strokeRect(x + 1, y + 1, vcell - 4, vcell - 2); }
          if (i % (ch === 1 ? 6 : 12) === 0) MV.text(ctx, String(i), x + 1, y + vcell + 11, { size: 9, color: c.muted });
        }
        const tx = 250;
        MV.text(ctx, "Nachbarn im Bild und im Vektor", tx, 26, { size: 12, color: c.muted, bold: true });
        if (!hover) {
          MV.text(ctx, "Maus über ein Pixel bewegen.", tx, 56, { size: 13, color: c.muted });
          return;
        }
        const p0 = idx(hover[0], hover[1]);
        MV.text(ctx, `Pixel (Zeile ${hover[0]}, Spalte ${hover[1]}) → Index ${p0}` + (ch === 3 ? " (R)" : ""), tx, 56, { size: 13, color: c.s2, bold: true });
        nbs.forEach(([a, b], i) => {
          const p = idx(a, b);
          const dist = Math.abs(p - p0);
          MV.text(ctx, `Nachbar (${a}, ${b}) → Index ${p}`, tx, 80 + i * 18, { size: 12, color: c.text });
          MV.text(ctx, `Abstand im Vektor ${dist}`, tx + 230, 80 + i * 18, { size: 12, color: dist > ch ? c.s4 : c.muted, bold: dist > ch });
        });
      }
    });
    MV.drag(cv, {
      down() { return false; },
      hover(p) {
        const cc = Math.floor((p.x - gx) / cell), rr = Math.floor((p.y - gy) / cell);
        const nh = cc >= 0 && cc < W && rr >= 0 && rr < H ? [rr, cc] : null;
        if (String(nh) !== String(hover)) { hover = nh; cv.draw(); }
      }
    });
    cv.cvs.addEventListener("click", (ev) => { const p = cv.toLocal(ev); const cc = Math.floor((p.x - gx) / cell), rr = Math.floor((p.y - gy) / cell); if (cc >= 0 && cc < W && rr >= 0 && rr < H) { hover = [rr, cc]; cv.draw(); } });
    function info() {
      const n = res * res * 3;
      v.readout.textContent =
        `Eingang ${res} × ${res} × 3 → Vektor der Länge ${zahl(n)}\n` +
        `Erste Schicht mit ${zahl(hid)} Neuronen: ${zahl(n)} · ${zahl(hid)} Gewichte + ${zahl(hid)} Bias = ${zahl(n * hid + hid)} Parameter`;
    }
    MV.select(v.controls, { label: "Kanäle im Raster", options: [["1", "1 (Grauwert)"], ["3", "3 (RGB)"]], value: "1", onchange(x) { ch = Number(x); cv.draw(); } });
    MV.select(v.controls, { label: "Nachbarschaft", options: [["4", "4er"], ["8", "8er"]], value: "4", onchange(x) { nb = Number(x); cv.draw(); } });
    MV.select(v.controls, { label: "Auflösung für Parameterzahl", options: [["32", "32 × 32"], ["64", "64 × 64"], ["224", "224 × 224"], ["512", "512 × 512"], ["1024", "1024 × 1024"]], value: "224", onchange(x) { res = Number(x); info(); } });
    MV.slider(v.controls, { label: "Neuronen erste Schicht", min: 4, max: 12, step: 1, value: 10, fmt: (e) => zahl(Math.pow(2, e)), oninput(e) { hid = Math.pow(2, e); info(); } });
    hover = [2, 3];
    info();
  });

  /* ---------- ViT: Patches, Tokens und Toy-Attention ---------- */
  MV.viz("k8-vit", function (v) {
    const RES = 60, G = 4, PS = RES / G;
    const img = [];
    for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) {
      const x = (i + 0.5) / RES, y = (j + 0.5) / RES;
      let col;
      if (y > 0.68) col = [70 + 30 * Math.sin(x * 20), 150 - 40 * (y - 0.68), 60];
      else col = [120 - 60 * y, 175 - 50 * y, 235 - 40 * y];
      if ((x - 0.78) ** 2 + (y - 0.2) ** 2 < 0.012) col = [250, 205, 60];
      if (x > 0.14 && x < 0.48 && y > 0.45 && y <= 0.8) col = [200, 60, 50];
      if (y > 0.28 && y <= 0.45 && Math.abs(x - 0.31) < (y - 0.28) * 1.15) col = [110, 60, 40];
      if (x > 0.27 && x < 0.35 && y > 0.62 && y <= 0.8) col = [90, 55, 35];
      img.push(col.map((c) => M.clamp(Math.round(c), 0, 255)));
    }
    const feats = [], means = [];
    for (let pj = 0; pj < G; pj++) for (let pi = 0; pi < G; pi++) {
      let s = [0, 0, 0], b = [];
      for (let j = 0; j < PS; j++) for (let i = 0; i < PS; i++) {
        const c = img[(pj * PS + j) * RES + pi * PS + i];
        s = s.map((v, k) => v + c[k]);
        b.push((c[0] + c[1] + c[2]) / 765);
      }
      const m = s.map((v) => v / (PS * PS * 255));
      const bm = b.reduce((a, x) => a + x) / b.length;
      const sd = Math.sqrt(b.reduce((a, x) => a + (x - bm) ** 2, 0) / b.length);
      means.push(m);
      feats.push([m[0], m[1], m[2], sd * 3]);
    }
    const avg = [0, 1, 2, 3].map((k) => feats.reduce((a, f) => a + f[k], 0) / feats.length);
    const cen = feats.map((f) => f.map((x, k) => x - avg[k]));
    const D = 4;
    let sel = 6, scale = 8;

    function attention(q) {
      const keys = [[0, 0, 0, 0]].concat(cen).map((k) => k.map((x) => x * scale));
      const qq = q === 0 ? [0, 0, 0, 0] : cen[q - 1].map((x) => x * scale);
      const sc = keys.map((k) => k.reduce((a, x, i) => a + x * qq[i], 0) / Math.sqrt(D));
      const mx = Math.max(...sc);
      const e = sc.map((s) => Math.exp(s - mx));
      const z = e.reduce((a, b) => a + b);
      return e.map((x) => x / z);
    }

    const ix = 24, iy = 40, isz = 240, px = isz / RES;
    const tx = 300, ty = 60, tw = 21;
    const cv = MV.canvas(v.stage, {
      width: 680, height: 360, label: "Patches, Tokens und Toy-Attention",
      draw(ctx, w, h, c) {
        const att = attention(sel);
        const amax = Math.max(...att.slice(1));
        MV.text(ctx, "Bild in " + G + " × " + G + " Patches", ix, 26, { size: 12, color: c.muted, bold: true });
        for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) {
          const col = img[j * RES + i];
          ctx.fillStyle = "rgb(" + col.join(",") + ")";
          ctx.fillRect(ix + i * px, iy + j * px, px + 0.5, px + 0.5);
        }
        const pp = isz / G;
        for (let t = 1; t <= G * G; t++) {
          const pi = (t - 1) % G, pj = Math.floor((t - 1) / G);
          const a = Math.sqrt(att[t] / amax);
          ctx.fillStyle = "rgba(0,0,0," + (0.55 * (1 - a)).toFixed(3) + ")";
          ctx.fillRect(ix + pi * pp, iy + pj * pp, pp, pp);
          ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.5;
          ctx.strokeRect(ix + pi * pp, iy + pj * pp, pp, pp);
          MV.text(ctx, String(t), ix + pi * pp + 4, iy + pj * pp + 13, { size: 10, color: "#ffffff", bold: true });
        }
        if (sel > 0) {
          const pi = (sel - 1) % G, pj = Math.floor((sel - 1) / G);
          ctx.strokeStyle = c.s2; ctx.lineWidth = 4;
          ctx.strokeRect(ix + pi * pp + 2, iy + pj * pp + 2, pp - 4, pp - 4);
        }
        MV.text(ctx, "Abdunkelung = wenig Aufmerksamkeit", ix, iy + isz + 18, { size: 11, color: c.muted });

        MV.text(ctx, "Token-Sequenz (Patch-Token + Positional Embedding)", tx, 26, { size: 12, color: c.muted, bold: true });
        for (let t = 0; t <= G * G; t++) {
          const x = tx + t * tw;
          rrect(ctx, x, ty, tw - 3, 30, 4);
          ctx.fillStyle = t === 0 ? c.surface2 : "rgb(" + means[t - 1].map((m) => Math.round(m * 255)).join(",") + ")";
          ctx.fill();
          ctx.strokeStyle = t === sel ? c.s2 : c.border; ctx.lineWidth = t === sel ? 3 : 1; ctx.stroke();
          if (t === 0) MV.text(ctx, "CLS", x + (tw - 3) / 2, ty + 19, { size: 8, color: c.text, align: "center", bold: true });
          MV.text(ctx, "+" + t, x + (tw - 3) / 2, ty + 46, { size: 9, color: c.muted, align: "center" });
        }
        MV.text(ctx, "Position", tx - 4, ty + 46, { size: 9, color: c.muted, align: "right" });

        const by = 140, bh = 160;
        const P = MV.plot(ctx, { x: tx, y: by, w: tw * 17, h: bh, xmin: -0.5, xmax: 16.5, ymin: 0, ymax: 1, xticks: [], yticks: [0, 0.25, 0.5, 0.75, 1], ydigits: 2 }, c);
        MV.text(ctx, "Gewichte softmax(q·k / √d) für Query " + (sel === 0 ? "CLS" : "Patch " + sel), tx, by - 8, { size: 12, color: c.muted, bold: true });
        att.forEach((a, t) => {
          ctx.fillStyle = t === sel ? c.s2 : t === 0 ? c.muted : c.s1;
          ctx.fillRect(P.X(t) - (tw - 6) / 2, P.Y(a), tw - 6, P.Y(0) - P.Y(a));
          MV.text(ctx, t === 0 ? "C" : String(t), P.X(t), by + bh + 13, { size: 9, color: c.muted, align: "center" });
        });
        MV.text(ctx, "Token", tx + tw * 17 / 2, by + bh + 28, { size: 11, color: c.muted, align: "center" });
      }
    });
    function info() {
      const att = attention(sel);
      const top = att.map((a, t) => [a, t]).sort((a, b) => b[0] - a[0]).slice(0, 3);
      v.readout.textContent = `Query: ${sel === 0 ? "CLS-Token" : "Patch " + sel}   Summe der Gewichte ${fmt(att.reduce((a, b) => a + b), 2)}\n` +
        "Größte Gewichte: " + top.map(([a, t]) => (t === 0 ? "CLS" : "Patch " + t) + " " + fmt(a, 3)).join(",  ") +
        `\nTokens bei 224 × 224 und 16 × 16 Patches: (224/16)² + 1 = 197`;
    }
    cv.cvs.addEventListener("click", (ev) => {
      const p = cv.toLocal(ev);
      const pp = isz / G;
      if (p.x >= ix && p.x < ix + isz && p.y >= iy && p.y < iy + isz) sel = 1 + Math.floor((p.y - iy) / pp) * G + Math.floor((p.x - ix) / pp);
      else if (p.y >= ty && p.y <= ty + 30 && p.x >= tx && p.x < tx + 17 * tw) sel = Math.floor((p.x - tx) / tw);
      else return;
      cv.draw(); info();
    });
    MV.slider(v.controls, { label: "Skalierung der Features", min: 1, max: 20, step: 1, value: scale, digits: 0, oninput(x) { scale = x; cv.draw(); info(); } });
    MV.button(v.controls, "Query = CLS", () => { sel = 0; cv.draw(); info(); });
    MV.button(v.controls, "Query = Sonne", () => { sel = 4; cv.draw(); info(); });
    MV.button(v.controls, "Query = Wiese", () => { sel = 16; cv.draw(); info(); });
    info();
  });
})();
