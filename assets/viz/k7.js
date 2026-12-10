/* Visualisierungen Kapitel 7, Visual Servoing */
(function () {
  "use strict";
  const { M, fmt } = MV;

  /* ---------- Regelkreis ---------- */
  MV.viz("k7-regelkreis", function (v) {
    const blocks = [
      { id: "fuehrung", x: 20, y: 70, w: 120, h: 50, t: "s*", std: "Führungsgröße", vs: "gewünschter visueller Zustand s* (Merkmale im Zielbild)" },
      { id: "summe", x: 185, y: 80, w: 30, h: 30, t: "Σ", std: "Vergleich", vs: "e = s − s*, der visuelle Regelfehler", round: true },
      { id: "regler", x: 260, y: 70, w: 130, h: 50, t: "−λ L⁺ e", std: "Regler", vs: "Visual-Servoing-Regler, liefert v_c = −λ L_s⁺ e" },
      { id: "strecke", x: 440, y: 70, w: 170, h: 50, t: "Roboter + Kamera + Szene", std: "Strecke", vs: "Roboter bewegt die Kamera mit v_c, die Szene ändert ihr Bild" },
      { id: "sensor", x: 340, y: 190, w: 160, h: 46, t: "Kamerabild → s(t)", std: "Rückführung", vs: "Kamerabild, daraus die aktuellen Merkmale s(t) (Regelgröße)" }
    ];
    const path = [[140, 95], [185, 95], [215, 95], [260, 95], [390, 95], [440, 95], [610, 95], [640, 95], [640, 213], [500, 213], [340, 213], [200, 213], [200, 110]];
    const labels = [
      { x: 237, y: 86, t: "e" },
      { x: 415, y: 86, t: "v_c" },
      { x: 625, y: 150, t: "s(t)" }
    ];
    let pos = 0;
    let sel = null;
    let err = 1;
    const cv = MV.canvas(v.stage, {
      width: 680, height: 260, label: "Regelkreis Visual Servoing",
      draw(ctx, w, h, c) {
        MV.line(ctx, path, c.muted, 2);
        MV.arrow(ctx, 230, 95, 258, 95, c.muted, 2);
        MV.arrow(ctx, 420, 95, 438, 95, c.muted, 2);
        MV.arrow(ctx, 165, 95, 183, 95, c.muted, 2);
        MV.arrow(ctx, 200, 140, 200, 112, c.muted, 2);
        MV.arrow(ctx, 520, 213, 502, 213, c.muted, 2);
        blocks.forEach((b) => {
          const on = sel === b.id;
          ctx.fillStyle = on ? c.accent : c.surface;
          ctx.strokeStyle = on ? c.accent : c.border;
          ctx.lineWidth = 2;
          if (b.round) { MV.circle(ctx, b.x + b.w / 2, b.y + b.h / 2, b.w / 2, on ? c.accent : c.surface, on ? c.accent : c.muted, 2); }
          else { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(b.x, b.y, b.w, b.h, 8) : ctx.rect(b.x, b.y, b.w, b.h); ctx.fill(); ctx.stroke(); }
          MV.text(ctx, b.t, b.x + b.w / 2, b.y + b.h / 2 + 5, { align: "center", bold: true, size: b.t.length > 14 ? 12 : 14, color: on ? c.surface : c.text });
          if (!b.round) MV.text(ctx, b.std, b.x + b.w / 2, b.y - 8, { align: "center", size: 11, color: c.muted });
        });
        labels.forEach((l) => MV.text(ctx, l.t, l.x, l.y, { size: 13, color: c.accent, bold: true, align: "center" }));
        // Signalpunkt auf dem Kreis
        const seg = [];
        let total = 0;
        for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(d); total += d; }
        let s = (pos % 1) * total;
        let i = 0;
        while (i < seg.length && s > seg[i]) { s -= seg[i]; i++; }
        if (i < seg.length) {
          const a = path[i], b = path[i + 1], t = s / seg[i];
          MV.circle(ctx, M.lerp(a[0], b[0], t), M.lerp(a[1], b[1], t), 6, c.s2);
        }
        // Fehlerbalken
        MV.text(ctx, "|e| nach " + Math.floor(pos) + " Umläufen", 20, 180, { size: 12, color: c.muted });
        ctx.fillStyle = c.surface2;
        ctx.fillRect(20, 190, 150, 12);
        ctx.fillStyle = c.s2;
        ctx.fillRect(20, 190, 150 * err, 12);
      }
    });
    const anim = MV.loop((dt) => {
      const before = Math.floor(pos);
      pos += dt * 0.45;
      if (Math.floor(pos) > before) err *= 0.6;
      if (err < 0.01) err = 1;
      cv.draw();
    });
    cv.cvs.addEventListener("click", (ev) => {
      const p = cv.toLocal(ev);
      const hit = blocks.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
      sel = hit ? hit.id : null;
      v.readout.textContent = hit ? hit.std + "  →  " + hit.vs : "Block anklicken, um die Zuordnung zu sehen.";
      cv.draw();
    });
    v.readout.textContent = "Block anklicken, um die Zuordnung zu sehen.";
    MV.button(v.controls, "▶ Animation", function () {
      if (anim.running) { anim.stop(); this.textContent = "▶ Animation"; } else { anim.start(); this.textContent = "❚❚ Pause"; }
    }, "primary");
  });

  /* ---------- Interaction Matrix als Flussfeld ---------- */
  function Lp(x, y, Z) {
    return [
      [-1 / Z, 0, x / Z, x * y, -(1 + x * x), y],
      [0, -1 / Z, y / Z, 1 + y * y, -x * y, -x]
    ];
  }

  MV.viz("k7-fluss", function (v) {
    const vel = [0, 0, 0, 0, 0, 0];
    const names = ["v<sub>x</sub>", "v<sub>y</sub>", "v<sub>z</sub>", "ω<sub>x</sub>", "ω<sub>y</sub>", "ω<sub>z</sub>"];
    const units = ["m/s", "m/s", "m/s", "rad/s", "rad/s", "rad/s"];
    let Z = 1;
    let twoDepths = false;
    let pick = { x: 0.3, y: 0.2 };
    const R = 0.6;
    const cv = MV.canvas(v.stage, {
      width: 640, height: 400, label: "Optischer Fluss aus der Interaction Matrix",
      draw(ctx, w, h, c) {
        const sx = (x) => w / 2 + x / R * (w / 2 - 20);
        const sy = (y) => h / 2 + y / R * (h / 2 - 20) * (w / h) * (h / w);
        const S = (w / 2 - 20) / R;
        ctx.strokeStyle = c.grid;
        ctx.strokeRect(20, 20, w - 40, h - 40);
        MV.line(ctx, [[w / 2, 20], [w / 2, h - 20]], c.grid, 1);
        MV.line(ctx, [[20, h / 2], [w - 20, h / 2]], c.grid, 1);
        MV.text(ctx, "x", w - 28, h / 2 - 6, { color: c.muted, size: 12 });
        MV.text(ctx, "y", w / 2 + 6, h - 26, { color: c.muted, size: 12 });
        const scale = 0.35 * S;
        for (let gx = -0.5; gx <= 0.501; gx += 0.1) {
          for (let gy = -0.3; gy <= 0.301; gy += 0.1) {
            const zz = twoDepths && gx < 0 ? Z / 2 : Z;
            const L = Lp(gx, gy, zz);
            const d = M.matVec(L, vel);
            const x0 = sx(gx), y0 = h / 2 + gy * S;
            MV.circle(ctx, x0, y0, 2, twoDepths && gx < 0 ? c.s4 : c.muted);
            const len = Math.hypot(d[0], d[1]);
            if (len > 1e-6) MV.arrow(ctx, x0, y0, x0 + d[0] * scale, y0 + d[1] * scale, twoDepths && gx < 0 ? c.s4 : c.s1, 1.6, 6);
          }
        }
        if (twoDepths) MV.text(ctx, "linke Hälfte: halbe Tiefe", 28, 38, { color: c.s4, size: 12 });
        MV.circle(ctx, sx(pick.x), h / 2 + pick.y * S, 7, null, c.s2, 2.5);
        void sy;
      }
    });
    function readout() {
      const zz = twoDepths && pick.x < 0 ? Z / 2 : Z;
      const L = Lp(pick.x, pick.y, zz);
      const d = M.matVec(L, vel);
      const row = (r) => "[" + r.map((a) => fmt(a, 3).padStart(7)).join(" ") + " ]";
      v.readout.textContent =
        `Punkt x = ${fmt(pick.x, 2)}, y = ${fmt(pick.y, 2)}, Z = ${fmt(zz, 2)} m   (Punkt im Bild anklicken)\n` +
        `L_p = ${row(L[0])}\n      ${row(L[1])}\n` +
        `ṡ = L_p · v_c = (${fmt(d[0], 3)}, ${fmt(d[1], 3)})`;
    }
    MV.drag(cv, {
      down(p) {
        const S = (cv.w / 2 - 20) / R;
        pick = { x: M.clamp((p.x - cv.w / 2) / S, -0.55, 0.55), y: M.clamp((p.y - cv.h / 2) / S, -0.35, 0.35) };
        cv.draw(); readout();
        return true;
      },
      move(p) { this.down(p); }
    });
    const sliders = [];
    const preset = MV.select(v.controls, {
      label: "Kamerabewegung",
      options: [["vz", "v_z: vorwärts fahren"], ["vx", "v_x: nach rechts fahren"], ["wz", "ω_z: um die optische Achse drehen"], ["wy", "ω_y: schwenken"], ["frei", "frei mit Reglern"]],
      value: "vz",
      onchange(val) { setPreset(val); }
    });
    for (let i = 0; i < 6; i++) {
      sliders.push(MV.slider(v.controls, {
        label: names[i], min: -1, max: 1, step: 0.05, value: 0, unit: units[i],
        oninput(x) { vel[i] = x; preset.set("frei"); cv.draw(); readout(); }
      }));
    }
    MV.slider(v.controls, { label: "Tiefe Z", min: 0.3, max: 3, step: 0.1, value: 1, unit: "m", oninput(x) { Z = x; cv.draw(); readout(); } });
    MV.checkbox(v.controls, { label: "zwei Tiefen", value: false, onchange(x) { twoDepths = x; cv.draw(); readout(); } });
    function setPreset(p) {
      const map = { vz: [0, 0, 0.5, 0, 0, 0], vx: [0.5, 0, 0, 0, 0, 0], wz: [0, 0, 0, 0, 0, 0.5], wy: [0, 0, 0, 0, 0.5, 0] };
      if (!map[p]) return;
      map[p].forEach((val, i) => { vel[i] = val; sliders[i].set(val); });
      cv.draw(); readout();
    }
    setPreset("vz");
  });

  /* ---------- IBVS gegen PBVS ---------- */
  const SQUARE = [[-0.1, -0.1, 0], [0.1, -0.1, 0], [0.1, 0.1, 0], [-0.1, 0.1, 0]];

  function pose(rx, ry, rz, tx, ty, tz) {
    // Pose cT_o als (R, t), Rotation über Achse-Winkel-Vektor in Grad.
    return { R: M.rodrigues([M.rad(rx), M.rad(ry), M.rad(rz)]), t: [tx, ty, tz] };
  }

  function project(P, p) {
    const pts = [];
    for (const X of P) {
      const c = M.matVec(p.R, X).map((a, i) => a + p.t[i]);
      pts.push({ x: c[0] / c[2], y: c[1] / c[2], Z: c[2] });
    }
    return pts;
  }

  function move(p, vt, w, dt) {
    const Rs = M.rodrigues(w.map((a) => a * dt));
    const RsT = M.transpose(Rs);
    const R = M.matMul(RsT, p.R);
    const t = M.matVec(RsT, p.t.map((a, i) => a - vt[i] * dt));
    return { R, t };
  }

  function ibvsStep(p, sStar, lambda) {
    const pts = project(SQUARE, p);
    const L = [];
    const e = [];
    pts.forEach((q, i) => {
      const l = Lp(q.x, q.y, q.Z);
      L.push(l[0], l[1]);
      e.push(q.x - sStar[i].x, q.y - sStar[i].y);
    });
    const sol = M.lstsq(L, e) || [0, 0, 0, 0, 0, 0];
    const vc = sol.map((a) => -lambda * a);
    return { vt: vc.slice(0, 3), w: vc.slice(3), err: Math.hypot(...e) };
  }

  function pbvsStep(p, des, lambda) {
    const Re = M.matMul(des.R, M.transpose(p.R));
    const te = des.t.map((a, i) => a - M.matVec(Re, p.t)[i]);
    const thu = M.logR(Re);
    const vt = M.matVec(M.transpose(Re), te).map((a) => -lambda * a);
    const w = thu.map((a) => -lambda * a);
    return { vt, w, err: Math.hypot(...te) * 5 + Math.hypot(...thu) };
  }

  function camCenter(p) {
    // Kameraposition im Objektsystem: −Rᵀ t
    return M.matVec(M.transpose(p.R), p.t).map((a) => -a);
  }

  MV.viz("k7-ibvs-pbvs", function (v) {
    const PRESETS = {
      roll: { name: "90° um die optische Achse", start: [0, 0, 90, 0, 0, 0.5] },
      roll160: { name: "160° um die optische Achse", start: [0, 0, 160, 0, 0, 0.5] },
      seitlich: { name: "seitlich versetzt und schräg", start: [0, -35, 0, 0.12, 0.02, 0.6] },
      schwenk: { name: "stark geschwenkt und versetzt", start: [-30, -50, 0, 0.25, 0, 0.7] }
    };
    const des = pose(0, 0, 0, 0, 0, 0.5);
    const sStar = project(SQUARE, des);
    let traj = null;
    let k = 0;
    const T = 8;
    const dt = 0.02;
    const lambda = 1;

    function simulate(name) {
      const s = PRESETS[name].start;
      let a = pose(...s), b = pose(...s);
      const res = { ibvs: [], pbvs: [], camI: [], camP: [], eI: [], eP: [] };
      for (let i = 0; i <= T / dt; i++) {
        res.ibvs.push(project(SQUARE, a));
        res.pbvs.push(project(SQUARE, b));
        res.camI.push(camCenter(a));
        res.camP.push(camCenter(b));
        const ci = ibvsStep(a, sStar, lambda);
        const cp = pbvsStep(b, des, lambda);
        res.eI.push(ci.err);
        res.eP.push(cp.err);
        a = move(a, ci.vt, ci.w, dt);
        b = move(b, cp.vt, cp.w, dt);
      }
      return res;
    }

    const imgCv = MV.canvas(v.stage, {
      width: 420, height: 340, label: "Bildbahnen der vier Merkmale",
      draw(ctx, w, h, c) {
        if (!traj) return;
        const R = 0.55;
        const S = (h - 40) / (2 * R);
        const X = (x) => w / 2 + x * S, Y = (y) => h / 2 + 8 + y * S;
        // Bildrand bei |x|, |y| <= 0.5 (normierte Koordinaten)
        ctx.strokeStyle = c.muted;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(X(-0.5), Y(-0.38), 1.0 * S, 0.76 * S);
        ctx.setLineDash([]);
        MV.text(ctx, "Bildrand", X(-0.5) + 4, Y(-0.38) + 14, { size: 11, color: c.muted });
        MV.text(ctx, "Bildebene (normierte Koordinaten)", 10, 18, { size: 12, color: c.muted, bold: true });
        sStar.forEach((q, j) => {
          MV.circle(ctx, X(q.x), Y(q.y), 7, null, c.s3, 2.5);
          MV.text(ctx, String(j + 1), X(q.x) + (q.x < 0 ? -18 : 12), Y(q.y) + (q.y < 0 ? -8 : 16), { size: 12, color: c.s3, bold: true });
        });
        const draw = (arr, color, dx) => {
          for (let j = 0; j < 4; j++) {
            MV.line(ctx, arr.slice(0, k + 1).map((pts) => [X(pts[j].x), Y(pts[j].y)]), color, 1.8);
            const q = arr[k][j];
            MV.circle(ctx, X(q.x), Y(q.y), 4, color);
            MV.text(ctx, String(j + 1), X(q.x) + dx, Y(q.y) - 6, { size: 11, color: color, bold: true });
          }
        };
        draw(traj.ibvs, c.s1, -12);
        draw(traj.pbvs, c.s2, 6);
      }
    });
    const camCv = MV.canvas(v.stage, {
      width: 420, height: 340, label: "Kamerabahn von oben",
      draw(ctx, w, h, c) {
        if (!traj) return;
        const all = traj.camI.concat(traj.camP);
        const xs = all.map((p) => p[0]), zs = all.map((p) => p[2]);
        const xmin = Math.min(-0.15, ...xs), xmax = Math.max(0.15, ...xs);
        const zmin = Math.min(0, ...zs), zmax = Math.max(0.6, ...zs);
        const sc = Math.min((w - 60) / (xmax - xmin), (h - 70) / (zmax - zmin));
        const X = (x) => 30 + (x - xmin) * sc, Y = (z) => 40 + (z - zmin) * sc;
        MV.text(ctx, "Kamerabahn von oben (x–z-Ebene, Objekt bei z = 0)", 10, 18, { size: 12, color: c.muted, bold: true });
        MV.line(ctx, [[X(-0.1), Y(0)], [X(0.1), Y(0)]], c.text, 4);
        MV.text(ctx, "Objekt", X(0), Y(0) - 8, { size: 11, color: c.muted, align: "center" });
        const goal = camCenter(des);
        MV.circle(ctx, X(goal[0]), Y(goal[2]), 7, null, c.s3, 2.5);
        MV.text(ctx, "Ziel", X(goal[0]) + 10, Y(goal[2]) + 4, { size: 11, color: c.s3 });
        MV.line(ctx, traj.camI.slice(0, k + 1).map((p) => [X(p[0]), Y(p[2])]), c.s1, 2);
        MV.line(ctx, traj.camP.slice(0, k + 1).map((p) => [X(p[0]), Y(p[2])]), c.s2, 2);
        MV.circle(ctx, X(traj.camI[k][0]), Y(traj.camI[k][2]), 4, c.s1);
        MV.circle(ctx, X(traj.camP[k][0]), Y(traj.camP[k][2]), 4, c.s2);
        MV.text(ctx, "IBVS", w - 90, h - 30, { color: c.s1, bold: true });
        MV.text(ctx, "PBVS", w - 90, h - 12, { color: c.s2, bold: true });
      }
    });
    v.stage.classList.add("cols-2");

    function update() {
      imgCv.draw(); camCv.draw();
      const zI = Math.hypot(...traj.camI[k]), zP = Math.hypot(...traj.camP[k]);
      const out = traj.ibvs[k].some((q) => Math.abs(q.x) > 0.5 || Math.abs(q.y) > 0.38);
      const outP = traj.pbvs[k].some((q) => Math.abs(q.x) > 0.5 || Math.abs(q.y) > 0.38);
      v.readout.textContent =
        `t = ${fmt(k * dt, 2)} s   Abstand zum Objekt: IBVS ${fmt(zI, 2)} m, PBVS ${fmt(zP, 2)} m (Ziel 0,50 m)\n` +
        `Merkmal außerhalb des Bildes: IBVS ${out ? "ja" : "nein"}, PBVS ${outP ? "ja" : "nein"}`;
    }
    const anim = MV.loop((d) => {
      k = Math.min(k + Math.max(1, Math.round(d / dt)), traj.ibvs.length - 1);
      timeSl.set(k * dt);
      update();
      if (k >= traj.ibvs.length - 1) { playBtn.textContent = "▶ Abspielen"; return false; }
    });
    MV.select(v.controls, {
      label: "Startpose",
      options: Object.entries(PRESETS).map(([key, p]) => [key, p.name]),
      value: "roll",
      onchange(val) { anim.stop(); traj = simulate(val); k = 0; timeSl.set(0); playBtn.textContent = "▶ Abspielen"; update(); }
    });
    const timeSl = MV.slider(v.controls, {
      label: "Zeit", min: 0, max: T, step: dt, value: 0, unit: "s",
      oninput(x) { anim.stop(); playBtn.textContent = "▶ Abspielen"; k = Math.round(x / dt); update(); }
    });
    const playBtn = MV.button(v.controls, "▶ Abspielen", function () {
      if (anim.running) { anim.stop(); this.textContent = "▶ Abspielen"; return; }
      if (k >= traj.ibvs.length - 1) k = 0;
      this.textContent = "❚❚ Pause";
      anim.start();
    }, "primary");
    traj = simulate("roll");
    update();
  });

  /* ---------- Exponentieller Fehlerabbau ---------- */
  MV.viz("k7-exp", function (v) {
    let lambda = 1;
    let dtS = 0.2;
    let discrete = false;
    const cv = MV.canvas(v.stage, {
      width: 640, height: 300, label: "Fehlerverlauf e(t)",
      draw(ctx, w, h, c) {
        const P = MV.plot(ctx, { x: 60, y: 20, w: w - 80, h: h - 70, xmin: 0, xmax: 6, ymin: -1, ymax: 1.1, xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [-1, -0.5, 0, 0.5, 1], ydigits: 1, xlabel: "Zeit t [s]", ylabel: "e(t) / e₀" }, c);
        const pts = [];
        for (let t = 0; t <= 6; t += 0.02) pts.push([P.X(t), P.Y(Math.exp(-lambda * t))]);
        MV.line(ctx, pts, c.s1, 2.5);
        const tau = 1 / lambda;
        if (tau <= 6) {
          MV.line(ctx, [[P.X(tau), P.Y(-1)], [P.X(tau), P.Y(Math.exp(-1))]], c.muted, 1, [4, 4]);
          MV.text(ctx, "τ = 1/λ", P.X(tau) + 4, P.Y(-0.9), { size: 12, color: c.muted });
        }
        if (discrete) {
          P.clip();
          let e = 1;
          const dp = [];
          for (let t = 0; t <= 6 + 1e-9; t += dtS) { dp.push([P.X(t), P.Y(e)]); e = (1 - lambda * dtS) * e; }
          MV.line(ctx, dp, c.s2, 1.5, [3, 3]);
          dp.forEach((p) => MV.circle(ctx, p[0], p[1], 3.5, c.s2));
          P.unclip();
        }
      }
    });
    function info() {
      const f = 1 - lambda * dtS;
      v.readout.textContent = `ė = −λe  ⇒  e(t) = e₀·e^(−λt),   Zeitkonstante τ = 1/λ = ${fmt(1 / lambda, 2)} s` +
        (discrete ? `\nAbgetastet: e_{k+1} = (1 − λΔt)·e_k = ${fmt(f, 2)}·e_k   ` + (Math.abs(f) > 1 ? "→ instabil" : f < 0 ? "→ schwingt, klingt aber ab" : "→ klingt monoton ab") : "");
    }
    MV.slider(v.controls, { label: "Verstärkung λ", min: 0.2, max: 12, step: 0.1, value: 1, unit: "1/s", oninput(x) { lambda = x; cv.draw(); info(); } });
    MV.checkbox(v.controls, { label: "Abtastung zeigen (eigene Ergänzung)", value: false, onchange(x) { discrete = x; cv.draw(); info(); } });
    MV.slider(v.controls, { label: "Abtastzeit Δt", min: 0.05, max: 0.5, step: 0.01, value: 0.2, unit: "s", oninput(x) { dtS = x; cv.draw(); info(); } });
    info();
  });
})();
