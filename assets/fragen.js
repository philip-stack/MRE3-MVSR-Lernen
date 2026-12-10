/* Fragenkatalog und Rechentrainer */
(function () {
  "use strict";
  const { el, progress, renderMath, KAPITEL } = MV;

  const TYPEN = {
    definition: "Definition",
    erklaeren: "Erklären",
    vergleich: "Vergleichen",
    aufzaehlen: "Aufzählen",
    rechnen: "Rechnen",
    herleiten: "Herleiten",
    mc: "Multiple Choice"
  };
  const STATUS_TEXT = { 2: "gewusst", 1: "teilweise", 0: "nicht gewusst" };

  const fragen = (window.FRAGEN || []).slice().sort((a, b) => a.k - b.k || a.id.localeCompare(b.id, "de", { numeric: true }));
  const rechner = (window.RECHNER || []).slice().sort((a, b) => a.k - b.k);

  const state = { k: "alle", typ: "alle", status: "alle", zufall: false, ansicht: "fragen" };
  const hash = location.hash.replace("#", "");
  if (/^k[1-8]$/.test(hash)) state.k = hash.slice(1);
  if (hash === "rechnen") state.ansicht = "rechnen";

  const host = document.getElementById("katalog");
  const filterBox = el("div", { class: "filters no-print" });
  const stats = el("div", { class: "stats" });
  const list = el("div");
  host.appendChild(filterBox);
  host.appendChild(stats);
  host.appendChild(list);

  const kapOpts = [["alle", "Alle Kapitel"]].concat(KAPITEL.map((c) => [String(c.k), "K" + c.k + " " + c.titel]));
  MV.select(filterBox, { label: "Ansicht", options: [["fragen", "Fragenkatalog"], ["rechnen", "Rechentrainer"]], value: state.ansicht, onchange(v) { state.ansicht = v; render(); } });
  MV.select(filterBox, { label: "Kapitel", options: kapOpts, value: state.k, onchange(v) { state.k = v; history.replaceState(null, "", v === "alle" ? "#" : "#k" + v); render(); } });
  const typSel = MV.select(filterBox, { label: "Fragetyp", options: [["alle", "Alle Typen"]].concat(Object.entries(TYPEN)), value: "alle", onchange(v) { state.typ = v; render(); } });
  const statusSel = MV.select(filterBox, {
    label: "Status",
    options: [["alle", "Alle"], ["offen", "noch nicht bewertet"], ["0", "nicht gewusst"], ["1", "teilweise"], ["schwach", "nicht gewusst + teilweise"], ["2", "gewusst"]],
    value: "alle", onchange(v) { state.status = v; render(); }
  });
  MV.checkbox(filterBox, { label: "zufällige Reihenfolge", value: false, onchange(v) { state.zufall = v; render(); } });
  MV.button(filterBox, "Fortschritt zurücksetzen", () => {
    if (window.confirm("Alle Bewertungen löschen?")) { progress.reset(); render(); }
  }, "small");

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function matches(f) {
    if (state.k !== "alle" && String(f.k) !== state.k) return false;
    if (state.typ !== "alle" && f.typ !== state.typ) return false;
    const s = progress.get(f.id);
    if (state.status === "offen") return s === null;
    if (state.status === "schwach") return s === 0 || s === 1;
    if (state.status !== "alle") return String(s) === state.status;
    return true;
  }

  function updateStats() {
    const scope = fragen.filter((f) => state.k === "alle" || String(f.k) === state.k);
    const p = progress.all();
    const n = { 2: 0, 1: 0, 0: 0, offen: 0 };
    scope.forEach((f) => { if (f.id in p) n[p[f.id]]++; else n.offen++; });
    stats.textContent = `${scope.length} Fragen${state.k === "alle" ? "" : " in Kapitel " + state.k}: ${n[2]} gewusst, ${n[1]} teilweise, ${n[0]} nicht gewusst, ${n.offen} offen.`;
  }

  function card(f) {
    const status = progress.get(f.id);
    const box = el("article", { class: "frage", "data-status": status === null ? "" : String(status), id: f.id });
    const meta = el("div", { class: "frage-meta" }, [
      el("span", { class: "tag", text: "K" + f.k }),
      el("span", { class: "tag typ", text: TYPEN[f.typ] || f.typ }),
      f.folie ? el("span", { class: "tag", text: "Folie " + f.folie }) : null,
      status !== null ? el("span", { class: "tag", text: STATUS_TEXT[status] }) : null
    ]);
    box.appendChild(meta);
    box.appendChild(el("div", { class: "frage-text", html: f.frage }));
    if (f.hinweis) box.appendChild(el("div", { class: "frage-hinweis", html: "⚑ " + f.hinweis }));

    const antwort = el("div", { class: "antwort", html: f.antwort });
    const actions = el("div", { class: "frage-actions" });
    const rate = el("div", { class: "rate" });

    if (f.typ === "mc" && Array.isArray(f.optionen)) {
      const opts = el("div", { class: "mc-opts" });
      f.optionen.forEach((o, i) => {
        const b = el("button", { class: "btn", type: "button", html: String.fromCharCode(97 + i) + ") " + o });
        b.addEventListener("click", () => {
          if (box.classList.contains("open")) return;
          opts.querySelectorAll(".btn").forEach((x, j) => { if (j === f.richtig) x.classList.add("richtig"); });
          if (i !== f.richtig) b.classList.add("falsch");
          box.classList.add("open");
          setRating(i === f.richtig ? 2 : 0);
        });
        opts.appendChild(b);
      });
      box.appendChild(opts);
    } else {
      const show = el("button", { class: "btn small primary", type: "button", text: "Musterantwort zeigen" });
      show.addEventListener("click", () => {
        box.classList.toggle("open");
        show.textContent = box.classList.contains("open") ? "Antwort ausblenden" : "Musterantwort zeigen";
      });
      actions.appendChild(show);
    }

    function setRating(v) {
      progress.set(f.id, v);
      box.setAttribute("data-status", String(v));
      rate.querySelectorAll(".btn").forEach((b) => { b.className = "btn small" + (Number(b.dataset.v) === v ? " on-" + v : ""); });
      updateStats();
    }
    [[2, "✓ gewusst"], [1, "~ teilweise"], [0, "✗ nicht gewusst"]].forEach(([v, label]) => {
      const b = el("button", { class: "btn small" + (status === v ? " on-" + v : ""), type: "button", text: label, "data-v": v });
      b.addEventListener("click", () => setRating(v));
      rate.appendChild(b);
    });
    actions.appendChild(rate);
    box.appendChild(actions);
    box.appendChild(antwort);
    return box;
  }

  function renderFragen() {
    typSel.el.style.display = "";
    statusSel.el.style.display = "";
    let items = fragen.filter(matches);
    if (state.zufall) items = shuffle(items.slice());
    list.innerHTML = "";
    if (!items.length) {
      list.appendChild(el("p", { text: "Keine Fragen für diese Auswahl." }));
    }
    let lastK = null;
    items.forEach((f) => {
      if (!state.zufall && f.k !== lastK) {
        const kap = KAPITEL.find((c) => c.k === f.k);
        list.appendChild(el("h2", { id: "k" + f.k, text: "Kapitel " + f.k + " · " + (kap ? kap.titel : "") }));
        lastK = f.k;
      }
      list.appendChild(card(f));
    });
    updateStats();
    renderMath(list);
  }

  function renderRechner() {
    typSel.el.style.display = "none";
    statusSel.el.style.display = "none";
    list.innerHTML = "";
    const items = rechner.filter((r) => state.k === "alle" || String(r.k) === state.k);
    stats.textContent = `${items.length} Aufgabentypen mit Zufallszahlen. Erst selbst rechnen, dann die Lösung mit Rechenweg aufdecken.`;
    let lastK = null;
    items.forEach((r) => {
      if (r.k !== lastK) {
        const kap = KAPITEL.find((c) => c.k === r.k);
        list.appendChild(el("h2", { text: "Kapitel " + r.k + " · " + (kap ? kap.titel : "") }));
        lastK = r.k;
      }
      const box = el("article", { class: "frage" });
      box.appendChild(el("div", { class: "frage-meta" }, [el("span", { class: "tag", text: "K" + r.k }), el("span", { class: "tag typ", text: "Rechnen" })]));
      box.appendChild(el("div", { class: "frage-text", text: r.titel }));
      const aufgabe = el("div", { class: "rechner-aufgabe" });
      const loesung = el("div", { class: "antwort" });
      const actions = el("div", { class: "frage-actions" });
      const neu = el("button", { class: "btn small", type: "button", text: "↻ Neue Zahlen" });
      const zeig = el("button", { class: "btn small primary", type: "button", text: "Lösung zeigen" });
      function fresh() {
        const g = r.gen();
        aufgabe.innerHTML = g.frage;
        loesung.innerHTML = g.loesung;
        box.classList.remove("open");
        zeig.textContent = "Lösung zeigen";
        renderMath(box);
      }
      neu.addEventListener("click", fresh);
      zeig.addEventListener("click", () => {
        box.classList.toggle("open");
        zeig.textContent = box.classList.contains("open") ? "Lösung ausblenden" : "Lösung zeigen";
      });
      actions.appendChild(zeig);
      actions.appendChild(neu);
      box.appendChild(aufgabe);
      box.appendChild(actions);
      box.appendChild(loesung);
      list.appendChild(box);
      fresh();
    });
  }

  function render() {
    if (state.ansicht === "rechnen") renderRechner(); else renderFragen();
  }

  render();
  if (/^k[1-8]$/.test(hash)) {
    const h = document.getElementById(hash);
    if (h) h.scrollIntoView();
  }
})();
