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
  const merklisten = (window.MERKLISTEN || []).slice().sort((a, b) => a.k - b.k);

  const state = { k: "alle", typ: "alle", status: "alle", zufall: false, ansicht: "fragen" };
  const hash = location.hash.replace("#", "");
  if (/^k[1-8]$/.test(hash)) state.k = hash.slice(1);
  if (hash === "rechnen" || hash === "merklisten") state.ansicht = hash;

  // Folienangaben werden anklickbar, sobald die Folienbilder lokal vorliegen
  let folienOk = false;
  function folienTag(k, folie) {
    const t = el("span", { class: "tag", text: "Folie " + folie });
    if (folienOk) MV.folienLink(t, k, folie);
    return t;
  }
  MV.folienDa(1, (ok) => { if (ok) { folienOk = true; render(); } });

  const host = document.getElementById("katalog");
  const filterBox = el("div", { class: "filters no-print" });
  const stats = el("div", { class: "stats" });
  const list = el("div");
  host.appendChild(filterBox);
  host.appendChild(stats);
  host.appendChild(list);

  const kapOpts = [["alle", "Alle Kapitel"]].concat(KAPITEL.map((c) => [String(c.k), "K" + c.k + " " + c.titel]));
  const ansichtSel = MV.select(filterBox, { label: "Ansicht", options: [["fragen", "Fragenkatalog"], ["merklisten", "Merklisten-Trainer"], ["rechnen", "Rechentrainer"]], value: state.ansicht, onchange(v) { state.ansicht = v; history.replaceState(null, "", v === "fragen" ? "#" : "#" + v); render(); } });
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
    if (f.typ && state.typ !== "alle" && f.typ !== state.typ) return false;
    const s = progress.get(f.id);
    if (state.status === "offen") return s === null;
    if (state.status === "schwach") return s === 0 || s === 1;
    if (state.status !== "alle") return String(s) === state.status;
    return true;
  }

  function updateStats() {
    const merk = state.ansicht === "merklisten";
    const scope = (merk ? merklisten : fragen).filter((f) => state.k === "alle" || String(f.k) === state.k);
    const p = progress.all();
    const n = { 2: 0, 1: 0, 0: 0, offen: 0 };
    scope.forEach((f) => { if (f.id in p) n[p[f.id]]++; else n.offen++; });
    stats.textContent = `${scope.length} ${merk ? "Merklisten" : "Fragen"}${state.k === "alle" ? "" : " in Kapitel " + state.k}: ${n[2]} gewusst, ${n[1]} teilweise, ${n[0]} nicht gewusst, ${n.offen} offen.`;
  }

  /* Grober Wortabgleich zwischen eigener Antwort und Folienpunkt, nur als Orientierung. */
  const STOPP = new Set("eine einer eines einem einen nicht oder und auch über unter durch nach beim sind wird werden kann können damit dann dass diese dieser diesem einen mehr sehr ohne wenn wie bei mit von vom zum zur den dem des der die das ist sich auf aus für".split(" "));
  function woerter(html) {
    const text = html.replace(/<[^>]+>/g, " ").replace(/\$[^$]*\$/g, " ").toLowerCase()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
    return [...new Set(text.split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOPP.has(w)).map((w) => w.slice(0, 6)))];
  }
  function abgedeckt(item, eingaben) {
    const iw = woerter(item);
    if (!iw.length) return false;
    const noetig = iw.length <= 3 ? 1 : 2;
    return eingaben.some((e) => { const ew = woerter(e); return iw.filter((w) => ew.includes(w)).length >= noetig; });
  }

  function merkCard(m) {
    const status = progress.get(m.id);
    const box = el("article", { class: "frage merkliste", "data-status": status === null ? "" : String(status), id: m.id });
    box.appendChild(el("div", { class: "frage-meta" }, [
      el("span", { class: "tag", text: "K" + m.k }),
      el("span", { class: "tag typ", text: "Merkliste" }),
      el("span", { class: "tag", text: m.anzahl + (m.anzahl === 1 ? " Punkt" : " Punkte") }),
      m.folie ? folienTag(m.k, m.folie) : null,
      status !== null ? el("span", { class: "tag", text: STATUS_TEXT[status] }) : null
    ]));
    box.appendChild(el("div", { class: "frage-text", html: m.titel }));
    box.appendChild(el("div", { class: "frage-hinweis", text: `⚑ Genau ${m.anzahl} nennen. Zusätzliche Punkte kosten in der Prüfung Punkte.` }));

    const felder = el("ol", { class: "mk-felder" });
    const inputs = [];
    for (let i = 0; i < m.anzahl; i++) {
      const inp = el("input", { type: "text", class: "mk-input", autocomplete: "off", spellcheck: "false", "aria-label": `Punkt ${i + 1}` });
      inp.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (i + 1 < inputs.length) inputs[i + 1].focus(); else aufloesen();
      });
      inputs.push(inp);
      felder.appendChild(el("li", {}, [inp]));
    }
    box.appendChild(felder);

    const antwort = el("div", { class: "antwort" });
    const actions = el("div", { class: "frage-actions" });
    const zeig = el("button", { class: "btn small primary", type: "button", text: "Auflösen" });
    const leer = el("button", { class: "btn small", type: "button", text: "Leeren" });
    const rate = el("div", { class: "rate" });

    function aufloesen() {
      const eingaben = inputs.map((x) => x.value.trim()).filter(Boolean);
      const treffer = m.items.map((it) => abgedeckt(it, eingaben));
      const eigene = el("ol", { class: "mk-eigene" }, eingaben.length
        ? eingaben.map((e) => el("li", { text: e }))
        : [el("li", { class: "mk-leer", text: "nichts eingetragen" })]);
      const folie = el("ol", { class: "mk-folie" }, m.items.map((it, i) =>
        el("li", { class: treffer[i] ? "mk-hit" : "", html: it + (treffer[i] ? ' <span class="mk-mark" title="ähnliche Wörter in deiner Antwort">≈</span>' : "") })));
      const n = treffer.filter(Boolean).length;
      antwort.innerHTML = "";
      antwort.appendChild(el("div", { class: "mk-cmp" }, [
        el("div", {}, [el("div", { class: "mk-head", text: "Deine Antwort" }), eigene]),
        el("div", {}, [el("div", { class: "mk-head", text: "Folienfassung" }), folie])
      ]));
      antwort.appendChild(el("p", { class: "mk-note", html:
        `Grober Wortabgleich: ${n} von ${m.anzahl} Folienpunkten mit ähnlichen Wörtern (≈). Er ersetzt nicht deine Bewertung. ` +
        `<a href="skript/${m.datei}#${m.anker}">Im Skript nachlesen</a>` }));
      box.classList.add("open");
      zeig.textContent = "Erneut auflösen";
      renderMath(antwort);
    }
    zeig.addEventListener("click", aufloesen);
    leer.addEventListener("click", () => {
      inputs.forEach((x) => { x.value = ""; });
      box.classList.remove("open");
      zeig.textContent = "Auflösen";
      inputs[0].focus();
    });

    function setRating(v) {
      progress.set(m.id, v);
      box.setAttribute("data-status", String(v));
      rate.querySelectorAll(".btn").forEach((b) => { b.className = "btn small" + (Number(b.dataset.v) === v ? " on-" + v : ""); });
      updateStats();
    }
    [[2, "✓ gewusst"], [1, "~ teilweise"], [0, "✗ nicht gewusst"]].forEach(([v, label]) => {
      const b = el("button", { class: "btn small" + (status === v ? " on-" + v : ""), type: "button", text: label, "data-v": v });
      b.addEventListener("click", () => setRating(v));
      rate.appendChild(b);
    });
    actions.appendChild(zeig);
    actions.appendChild(leer);
    actions.appendChild(rate);
    box.appendChild(actions);
    box.appendChild(antwort);
    return box;
  }

  function renderMerklisten() {
    typSel.el.style.display = "none";
    statusSel.el.style.display = "";
    let items = merklisten.filter(matches);
    if (state.zufall) items = shuffle(items.slice());
    list.innerHTML = "";
    if (!items.length) list.appendChild(el("p", { text: "Keine Merklisten für diese Auswahl." }));
    let lastK = null;
    items.forEach((m) => {
      if (!state.zufall && m.k !== lastK) {
        const kap = KAPITEL.find((c) => c.k === m.k);
        list.appendChild(el("h2", { id: "k" + m.k, text: "Kapitel " + m.k + " · " + (kap ? kap.titel : "") }));
        lastK = m.k;
      }
      list.appendChild(merkCard(m));
    });
    updateStats();
    renderMath(list);
  }

  function card(f) {
    const status = progress.get(f.id);
    const box = el("article", { class: "frage", "data-status": status === null ? "" : String(status), id: f.id });
    const meta = el("div", { class: "frage-meta" }, [
      el("span", { class: "tag", text: "K" + f.k }),
      el("span", { class: "tag typ", text: TYPEN[f.typ] || f.typ }),
      f.folie ? folienTag(f.k, f.folie) : null,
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
    if (state.ansicht === "rechnen") renderRechner();
    else if (state.ansicht === "merklisten") renderMerklisten();
    else renderFragen();
  }

  render();
  if (/^k[1-8]$/.test(hash)) {
    const h = document.getElementById(hash);
    if (h) h.scrollIntoView();
  }

  // Ansicht folgt dem Hash, etwa bei Zurück oder Links innerhalb der Seite
  window.addEventListener("hashchange", () => {
    const h = location.hash.replace("#", "");
    const v = h === "rechnen" || h === "merklisten" ? h : "fragen";
    if (v === state.ansicht) return;
    state.ansicht = v;
    ansichtSel.set(v);
    render();
  });
})();
