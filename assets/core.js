/* MVSR Prüfungsvorbereitung, gemeinsame Funktionen. Klassisches Skript, läuft auch unter file://. */
(function () {
  "use strict";

  const KAPITEL = [
    { k: 1, datei: "k1-einfuehrung.html", titel: "Einführung", sub: "Kameramodell, Farbräume, Tiefensensoren" },
    { k: 2, datei: "k2-bildverarbeitung.html", titel: "Grundlagen der Bildverarbeitung", sub: "Bildformate, Kernels, Segmentierung" },
    { k: 3, datei: "k3-merkmalerkennung.html", titel: "Merkmalerkennung", sub: "Kanten, Sobel, Canny, Hough, Template Matching" },
    { k: 4, datei: "k4-merkmalverarbeitung.html", titel: "Merkmalverarbeitung", sub: "Harris, Shi-Tomasi, SIFT, Feature Matching" },
    { k: 5, datei: "k5-pose-estimation.html", titel: "Pose Estimation", sub: "PnP, Levenberg-Marquardt, RANSAC, ICP, gelernte Pose" },
    { k: 6, datei: "k6-machine-learning.html", titel: "Machine Learning", sub: "Lernarten, Regression, Clustering, PCA" },
    { k: 7, datei: "k7-visual-servoing.html", titel: "Visual Servoing", sub: "Image Jacobian, IBVS, PBVS, gelernte Verfahren" },
    { k: 8, datei: "k8-deep-learning.html", titel: "Deep Learning", sub: "MLP, CNN, Transformer, ViT, VLA" }
  ];

  const STORE_KEY = "mvsr-fortschritt-v1";
  const THEME_KEY = "mvsr-theme";
  const vizRegistry = {};
  const redrawers = [];

  /* ---------- Speicher ---------- */
  function load(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function save(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ohne Speicher weiter */ }
  }
  const progress = {
    all() { return load(STORE_KEY, {}); },
    get(id) { const p = load(STORE_KEY, {}); return id in p ? p[id] : null; },
    set(id, value) {
      const p = load(STORE_KEY, {});
      if (value === null) delete p[id]; else p[id] = value;
      save(STORE_KEY, p);
    },
    reset() { save(STORE_KEY, {}); }
  };

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") document.documentElement.setAttribute("data-theme", theme);
    else document.documentElement.removeAttribute("data-theme");
  }
  applyTheme(load(THEME_KEY, null));
  function currentTheme() {
    const t = document.documentElement.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function toggleTheme() {
    const next = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next);
    save(THEME_KEY, next);
    redrawAll();
  }

  /* ---------- Farben aus CSS ---------- */
  function col() {
    const s = getComputedStyle(document.documentElement);
    const v = (n) => s.getPropertyValue(n).trim();
    return {
      bg: v("--bg"), surface: v("--surface"), surface2: v("--surface-2"), border: v("--border"),
      text: v("--text"), muted: v("--muted"), accent: v("--accent"), grid: v("--grid"),
      s1: v("--s1"), s2: v("--s2"), s3: v("--s3"), s4: v("--s4"), s5: v("--s5"),
      ok: v("--rechnen"), warn: v("--merk"), bad: v("--hinweis")
    };
  }

  /* ---------- Hilfen ---------- */
  function el(tag, attrs, children) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === "class") e.className = v;
        else if (k === "html") e.innerHTML = v;
        else if (k === "text") e.textContent = v;
        else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
        else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? "" : v);
      }
    }
    for (const c of [].concat(children || [])) {
      if (c === null || c === undefined) continue;
      e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return e;
  }

  /** Zahl mit deutschem Dezimalkomma. */
  function fmt(x, digits) {
    if (!isFinite(x)) return x > 0 ? "∞" : x < 0 ? "−∞" : "–";
    const d = digits === undefined ? 2 : digits;
    let s = Number(x).toFixed(d);
    if (s.startsWith("-")) s = "−" + s.slice(1);
    if (/^−0(\.0+)?$/.test(s)) s = s.slice(1);
    return s.replace(".", ",");
  }

  function renderMath(root) {
    if (typeof window.renderMathInElement !== "function") return;
    window.renderMathInElement(root || document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false }
      ],
      throwOnError: false,
      ignoredClasses: ["no-math"]
    });
  }

  /* ---------- Navigation ---------- */
  function root() { return document.body.getAttribute("data-root") || ""; }

  function buildNav() {
    const page = document.body.getAttribute("data-page") || "";
    const r = root();
    const chap = Number(document.body.getAttribute("data-kapitel") || 0);
    const menu = el("div", { class: "dropdown-menu" },
      KAPITEL.map((c) => el("a", { href: r + "skript/" + c.datei, html: `<strong>K${c.k}</strong> ${c.titel}<br><small>${c.sub}</small>` })));
    const dd = el("div", { class: "dropdown" }, [
      el("button", { class: "nav" + (page === "skript" ? " active" : ""), type: "button", "aria-haspopup": "true", text: "Skript ▾",
        onclick: (ev) => { ev.stopPropagation(); dd.classList.toggle("open"); } }),
      menu
    ]);
    document.addEventListener("click", () => dd.classList.remove("open"));
    const bar = el("nav", { class: "topbar no-print" }, [
      el("a", { class: "brand", href: r + "index.html", html: "MVSR <span>Prüfung</span>" }),
      el("a", { class: "nav" + (page === "start" ? " active" : ""), href: r + "index.html", text: "Start" }),
      dd,
      el("a", { class: "nav" + (page === "fragen" ? " active" : ""), href: r + "fragen.html" + (chap ? "#k" + chap : ""), text: "Fragen" }),
      el("a", { class: "nav" + (page === "formeln" ? " active" : ""), href: r + "formelblatt.html", text: "Formelblatt" }),
      el("a", { class: "nav" + (page === "alt" ? " active" : ""), href: r + "altpruefung.html", text: "Altprüfung" }),
      el("span", { class: "spacer" }),
      el("button", { class: "nav", type: "button", title: "Hell/Dunkel umschalten", text: "◐ Theme", onclick: toggleTheme })
    ]);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  function buildToc() {
    const toc = document.querySelector(".toc");
    const main = document.querySelector("main");
    if (!toc || !main) return;
    toc.appendChild(el("div", { class: "toc-title", text: "Inhalt" }));
    const heads = main.querySelectorAll("h2, h3");
    let n = 0;
    heads.forEach((h) => {
      if (!h.id) h.id = "abschnitt-" + (++n);
      toc.appendChild(el("a", { href: "#" + h.id, class: h.tagName.toLowerCase(), text: h.textContent.replace(/F\d+.*$/, "").trim() }));
    });
    const links = Array.from(toc.querySelectorAll("a"));
    const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
        }
      });
    }, { rootMargin: "-80px 0px -70% 0px" }) : null;
    if (io) heads.forEach((h) => io.observe(h));
  }

  /* Aufdecken: <div class="reveal" data-label="Antwort zeigen">…</div> */
  function initReveals(scope) {
    (scope || document).querySelectorAll(".reveal:not([data-done])").forEach((box) => {
      box.setAttribute("data-done", "1");
      const wrap = el("div", { class: "reveal-wrap" });
      const body = el("div", { class: "reveal-body" });
      while (box.firstChild) body.appendChild(box.firstChild);
      const label = box.getAttribute("data-label") || "Antwort zeigen";
      const btn = el("button", { class: "btn small", type: "button", text: label });
      btn.addEventListener("click", () => {
        wrap.classList.toggle("open");
        btn.textContent = wrap.classList.contains("open") ? "Ausblenden" : label;
      });
      wrap.appendChild(btn);
      wrap.appendChild(body);
      box.appendChild(wrap);
    });
  }

  /* ---------- Bedienelemente ---------- */
  function slider(parent, o) {
    const out = el("output");
    const input = el("input", { type: "range", min: o.min, max: o.max, step: o.step || 1, value: o.value });
    const show = () => { out.textContent = (o.fmt ? o.fmt(Number(input.value)) : fmt(Number(input.value), o.digits === undefined ? 2 : o.digits)) + (o.unit ? " " + o.unit : ""); };
    input.addEventListener("input", () => { show(); if (o.oninput) o.oninput(Number(input.value)); });
    show();
    const wrap = el("label", { class: "ctl" }, [el("span", { class: "ctl-row" }, [el("span", { html: o.label }), out]), input]);
    parent.appendChild(wrap);
    return {
      el: wrap,
      get: () => Number(input.value),
      set: (v, fire) => { input.value = v; show(); if (fire && o.oninput) o.oninput(Number(input.value)); }
    };
  }

  function select(parent, o) {
    const s = el("select", null, o.options.map((opt) => {
      const [value, label] = Array.isArray(opt) ? opt : [opt, opt];
      return el("option", { value: value, text: label });
    }));
    if (o.value !== undefined) s.value = o.value;
    s.addEventListener("change", () => o.onchange && o.onchange(s.value));
    const wrap = el("label", { class: "ctl" }, [el("span", { html: o.label }), s]);
    parent.appendChild(wrap);
    return { el: wrap, get: () => s.value, set: (v) => { s.value = v; } };
  }

  function checkbox(parent, o) {
    const c = el("input", { type: "checkbox" });
    c.checked = !!o.value;
    c.addEventListener("change", () => o.onchange && o.onchange(c.checked));
    const wrap = el("label", { class: "check" }, [c, el("span", { html: o.label })]);
    parent.appendChild(wrap);
    return { el: wrap, get: () => c.checked, set: (v) => { c.checked = v; } };
  }

  function button(parent, label, onclick, cls) {
    const b = el("button", { class: "btn " + (cls || ""), type: "button", html: label, onclick: onclick });
    parent.appendChild(b);
    return b;
  }

  /* ---------- Canvas ---------- */
  /**
   * Canvas mit HiDPI und fester logischer Größe. Gezeichnet wird in logischen Pixeln (w x h),
   * die CSS-Breite passt sich an. draw(ctx, w, h, c) bekommt die aktuellen Theme-Farben.
   */
  function canvas(parent, o) {
    const w = o.width || 640;
    const h = o.height || 360;
    const cvs = el("canvas", { width: w, height: h, "aria-label": o.label || "Visualisierung", role: "img" });
    parent.appendChild(cvs);
    const ctx = cvs.getContext("2d");
    const api = {
      cvs, ctx, w, h, drawFn: o.draw || null,
      draw() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        if (cvs.width !== Math.round(w * dpr)) {
          cvs.width = Math.round(w * dpr);
          cvs.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const c = col();
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = c.bg;
        ctx.fillRect(0, 0, w, h);
        if (api.drawFn) api.drawFn(ctx, w, h, c);
      },
      /** Zeigerposition in logischen Koordinaten. */
      toLocal(ev) {
        const r = cvs.getBoundingClientRect();
        const p = ev.touches ? ev.touches[0] : ev;
        return { x: (p.clientX - r.left) * w / r.width, y: (p.clientY - r.top) * h / r.height };
      }
    };
    redrawers.push(api.draw);
    requestAnimationFrame(api.draw);
    return api;
  }

  /** Ziehen mit Maus und Touch. handlers: down(p) gibt true zurück, wenn gezogen werden soll. */
  function drag(api, handlers) {
    let active = false;
    const start = (ev) => {
      const p = api.toLocal(ev);
      active = handlers.down ? handlers.down(p) !== false : true;
      if (active) ev.preventDefault();
    };
    const move = (ev) => {
      if (!active) { if (handlers.hover) handlers.hover(api.toLocal(ev)); return; }
      ev.preventDefault();
      handlers.move && handlers.move(api.toLocal(ev));
    };
    const end = () => { if (active && handlers.up) handlers.up(); active = false; };
    api.cvs.addEventListener("mousedown", start);
    api.cvs.addEventListener("touchstart", start, { passive: false });
    window.addEventListener("mousemove", move);
    api.cvs.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("mouseup", end);
    api.cvs.addEventListener("touchend", end);
  }

  function redrawAll() { redrawers.forEach((f) => f()); }

  /* ---------- Zeichenhilfen ---------- */
  function arrow(ctx, x1, y1, x2, y2, color, width, head) {
    const hl = head || 9;
    const a = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.hypot(x2 - x1, y2 - y1);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width || 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(a) * Math.min(hl * 0.6, len * 0.5), y2 - Math.sin(a) * Math.min(hl * 0.6, len * 0.5));
    ctx.stroke();
    if (len > 2) {
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - hl * Math.cos(a - 0.4), y2 - hl * Math.sin(a - 0.4));
      ctx.lineTo(x2 - hl * Math.cos(a + 0.4), y2 - hl * Math.sin(a + 0.4));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function text(ctx, s, x, y, o) {
    o = o || {};
    ctx.save();
    ctx.font = (o.bold ? "600 " : "") + (o.size || 13) + "px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillStyle = o.color || col().text;
    ctx.textAlign = o.align || "left";
    ctx.textBaseline = o.base || "alphabetic";
    ctx.fillText(s, x, y);
    ctx.restore();
  }

  function circle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }

  function line(ctx, pts, color, width, dash) {
    if (pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 2;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Koordinatensystem in einem Rechteck. Liefert Umrechnung X(), Y() und zeichnet Gitter und Achsen.
   * o: {x, y, w, h, xmin, xmax, ymin, ymax, xlabel, ylabel, xticks, yticks, grid, logY}
   */
  function plot(ctx, o, c) {
    const logY = !!o.logY;
    const ty = (v) => (logY ? Math.log10(v) : v);
    const X = (v) => o.x + (v - o.xmin) / (o.xmax - o.xmin) * o.w;
    const Y = (v) => o.y + o.h - (ty(v) - ty(o.ymin)) / (ty(o.ymax) - ty(o.ymin)) * o.h;
    ctx.save();
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    const xt = o.xticks || [];
    const yt = o.yticks || [];
    if (o.grid !== false) {
      xt.forEach((t) => { ctx.beginPath(); ctx.moveTo(X(t), o.y); ctx.lineTo(X(t), o.y + o.h); ctx.stroke(); });
      yt.forEach((t) => { ctx.beginPath(); ctx.moveTo(o.x, Y(t)); ctx.lineTo(o.x + o.w, Y(t)); ctx.stroke(); });
    }
    ctx.strokeStyle = c.muted;
    ctx.strokeRect(o.x, o.y, o.w, o.h);
    ctx.restore();
    xt.forEach((t) => text(ctx, o.xfmt ? o.xfmt(t) : fmt(t, o.xdigits === undefined ? 0 : o.xdigits), X(t), o.y + o.h + 14, { size: 11, color: c.muted, align: "center" }));
    yt.forEach((t) => text(ctx, o.yfmt ? o.yfmt(t) : fmt(t, o.ydigits === undefined ? 0 : o.ydigits), o.x - 5, Y(t) + 4, { size: 11, color: c.muted, align: "right" }));
    if (o.xlabel) text(ctx, o.xlabel, o.x + o.w / 2, o.y + o.h + 30, { size: 12, color: c.muted, align: "center" });
    if (o.ylabel) {
      ctx.save();
      ctx.translate(o.x - (o.ylabelOffset || 38), o.y + o.h / 2);
      ctx.rotate(-Math.PI / 2);
      text(ctx, o.ylabel, 0, 0, { size: 12, color: c.muted, align: "center" });
      ctx.restore();
    }
    return { X, Y, clip() { ctx.save(); ctx.beginPath(); ctx.rect(o.x, o.y, o.w, o.h); ctx.clip(); }, unclip() { ctx.restore(); } };
  }

  /* ---------- Animation ---------- */
  /** Schleife mit Start/Stopp. step(dt) gibt false zurück, um anzuhalten. */
  function loop(step) {
    let running = false;
    let last = 0;
    let handle = 0;
    function frame(t) {
      if (!running) return;
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      if (step(dt) === false) { running = false; return; }
      handle = requestAnimationFrame(frame);
    }
    return {
      start() { if (!running) { running = true; last = 0; handle = requestAnimationFrame(frame); } },
      stop() { running = false; cancelAnimationFrame(handle); },
      get running() { return running; }
    };
  }

  /* ---------- Visualisierungen ---------- */
  /** Registrierung in viz/kN.js: MV.viz("id", function (v) { … }). */
  function viz(id, build) { vizRegistry[id] = build; }

  function mountViz() {
    document.querySelectorAll("[data-viz]").forEach((host) => {
      const id = host.getAttribute("data-viz");
      const build = vizRegistry[id];
      const title = host.getAttribute("data-title") || "";
      const caption = host.innerHTML.trim();
      host.innerHTML = "";
      host.classList.add("viz");
      const head = el("div", { class: "viz-head" }, [el("span", { class: "viz-badge", text: host.getAttribute("data-badge") || "Interaktiv" }), el("span", { class: "viz-title", text: title })]);
      const stage = el("div", { class: "viz-stage" });
      const readout = el("div", { class: "viz-readout" });
      const controls = el("div", { class: "viz-controls" });
      const cap = el("div", { class: "viz-caption", html: caption });
      host.appendChild(head);
      host.appendChild(stage);
      host.appendChild(readout);
      host.appendChild(controls);
      host.appendChild(cap);
      if (!build) { stage.textContent = "Visualisierung »" + id + "« nicht gefunden."; return; }
      try {
        build({ host, stage, controls, readout, caption: cap });
      } catch (e) {
        stage.textContent = "Fehler in der Visualisierung: " + e.message;
        console.error(e);
      }
      if (!readout.textContent) readout.remove();
      if (!controls.children.length) controls.remove();
    });
  }

  /* ---------- Mathe-Hilfen ---------- */
  const M = {
    clamp: (x, a, b) => Math.max(a, Math.min(b, x)),
    lerp: (a, b, t) => a + (b - a) * t,
    deg: (r) => r * 180 / Math.PI,
    rad: (d) => d * Math.PI / 180,
    matMul(A, B) {
      return A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)));
    },
    matVec(A, v) { return A.map((row) => row.reduce((s, a, k) => s + a * v[k], 0)); },
    transpose(A) { return A[0].map((_, j) => A.map((r) => r[j])); },
    /** Rotationsmatrix aus Achse-Winkel-Vektor (Rodrigues). */
    rodrigues(r) {
      const th = Math.hypot(r[0], r[1], r[2]);
      if (th < 1e-12) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      const [x, y, z] = r.map((v) => v / th);
      const c = Math.cos(th), s = Math.sin(th), C = 1 - c;
      return [
        [c + x * x * C, x * y * C - z * s, x * z * C + y * s],
        [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
        [z * x * C - y * s, z * y * C + x * s, c + z * z * C]
      ];
    },
    /** Achse-Winkel-Vektor θu aus Rotationsmatrix. */
    logR(R) {
      const tr = R[0][0] + R[1][1] + R[2][2];
      const th = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
      if (th < 1e-9) return [0, 0, 0];
      const k = th / (2 * Math.sin(th));
      return [k * (R[2][1] - R[1][2]), k * (R[0][2] - R[2][0]), k * (R[1][0] - R[0][1])];
    },
    /** Lösung eines kleinen linearen Gleichungssystems (Gauß mit Pivot). */
    solve(A, b) {
      const n = A.length;
      const m = A.map((row, i) => row.concat([b[i]]));
      for (let c = 0; c < n; c++) {
        let p = c;
        for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
        [m[c], m[p]] = [m[p], m[c]];
        if (Math.abs(m[c][c]) < 1e-12) return null;
        for (let r = 0; r < n; r++) {
          if (r === c) continue;
          const f = m[r][c] / m[c][c];
          for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k];
        }
      }
      return m.map((row, i) => row[n] / row[i]);
    },
    /** Pseudoinverse-Lösung x = (AᵀA)⁻¹Aᵀb für überbestimmte Systeme. */
    lstsq(A, b) {
      const At = M.transpose(A);
      return M.solve(M.matMul(At, A), M.matVec(At, b));
    },
    /** Reproduzierbarer Zufall. */
    rng(seed) {
      let s = seed >>> 0 || 1;
      return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    }
  };

  /* ---------- Folienbilder (nur wenn der Ordner folien/ vorhanden ist) ---------- */
  const folienPfad = (k, n) => root() + "folien/k" + k + "/F" + n + ".jpg";

  // "F2–F8", "F7, F9" → [2..8], [7, 9]
  function folienListe(s) {
    const out = [];
    String(s).replace(/F(\d+)(?:\s*[–-]\s*F?(\d+))?/g, (_, a, b) => {
      for (let n = +a; n <= +(b || a); n++) out.push(n);
    });
    return out;
  }

  function folienDa(k, cb) {
    const img = new Image();
    img.onload = () => cb(true);
    img.onerror = () => cb(false);
    img.src = folienPfad(k, 1);
  }

  let lb = null;
  function lightbox(k, liste, start) {
    if (!lb) {
      lb = el("div", { class: "lightbox", tabindex: "-1" });
      lb.innerHTML = '<button class="lb-x" type="button" aria-label="Schließen">×</button><button class="lb-prev" type="button" aria-label="Vorherige Folie">‹</button><img alt=""><button class="lb-next" type="button" aria-label="Nächste Folie">›</button><div class="lb-cap"></div>';
      document.body.appendChild(lb);
      lb.addEventListener("click", (e) => {
        if (e.target === lb || e.target.classList.contains("lb-x")) lb.classList.remove("open");
        else if (e.target.classList.contains("lb-prev")) lb.go(-1);
        else if (e.target.classList.contains("lb-next")) lb.go(1);
      });
      document.addEventListener("keydown", (e) => {
        if (!lb.classList.contains("open")) return;
        if (e.key === "Escape") lb.classList.remove("open");
        if (e.key === "ArrowLeft") lb.go(-1);
        if (e.key === "ArrowRight") lb.go(1);
      });
    }
    let i = Math.max(0, liste.indexOf(start));
    lb.go = (d) => {
      i = Math.min(liste.length - 1, Math.max(0, i + d));
      lb.querySelector("img").src = folienPfad(k, liste[i]);
      lb.querySelector(".lb-cap").textContent = "K" + k + " · Folie F" + liste[i] + (liste.length > 1 ? "  (" + (i + 1) + "/" + liste.length + ")" : "");
      lb.querySelector(".lb-prev").hidden = i === 0;
      lb.querySelector(".lb-next").hidden = i === liste.length - 1;
    };
    lb.go(0);
    lb.classList.add("open");
    lb.focus();
  }

  // Macht ein Element mit Folienangabe anklickbar
  function folienLink(node, k, text) {
    const liste = folienListe(text);
    if (!liste.length) return;
    node.classList.add("folie-link");
    node.title = "Folie anzeigen";
    node.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); lightbox(k, liste, liste[0]); });
  }

  function folienBilder() {
    const k = document.body.getAttribute("data-kapitel");
    if (!k) return;
    folienDa(k, (ok) => {
      if (!ok) return;
      document.body.classList.add("mit-folien");
      const spans = [...document.querySelectorAll("main span.folie")];
      // jede Folie genau einmal, beim genauesten Verweis
      const ziel = {};
      spans.forEach((s, idx) => {
        const liste = folienListe(s.textContent);
        folienLink(s, k, s.textContent);
        liste.forEach((n) => {
          if (!ziel[n] || liste.length < ziel[n].len) ziel[n] = { idx, len: liste.length };
        });
      });
      const proSpan = {};
      Object.keys(ziel).map(Number).sort((a, b) => a - b).forEach((n) => (proSpan[ziel[n].idx] = proSpan[ziel[n].idx] || []).push(n));
      Object.keys(proSpan).forEach((idx) => {
        const s = spans[idx], liste = proSpan[idx];
        let anker = s.closest("h2, h3, h4, p, li, td, .box-title, div");
        if (!anker) return;
        if (anker.matches("li, td, .box-title")) anker = anker.closest("ul, ol, table, .box") || anker;
        const fig = el("div", { class: "folien" + (liste.length === 1 ? " einzeln" : "") }, liste.map((n) => {
          const img = el("img", { loading: "lazy", alt: "Folie F" + n, src: folienPfad(k, n) });
          img.addEventListener("error", () => fig2.remove());
          const fig2 = el("figure", {}, [img, el("figcaption", { text: "F" + n })]);
          fig2.addEventListener("click", () => lightbox(k, liste, n));
          return fig2;
        }));
        anker.insertAdjacentElement("afterend", fig);
      });
    });
  }

  /* ---------- Start ---------- */
  function init() {
    buildNav();
    buildToc();
    mountViz();
    initReveals();
    folienBilder();
    renderMath(document.body);
    let t = 0;
    window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(redrawAll, 120); });
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const h = () => redrawAll();
      if (mq.addEventListener) mq.addEventListener("change", h); else if (mq.addListener) mq.addListener(h);
    }
  }

  window.MV = {
    KAPITEL, progress, el, fmt, renderMath, initReveals, slider, select, checkbox, button,
    canvas, drag, redrawAll, arrow, text, circle, line, plot, loop, viz, col, M, load, save,
    folienDa, folienLink
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
