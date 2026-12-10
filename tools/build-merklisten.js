#!/usr/bin/env node
/* Liest alle Merklisten (Boxen mit .anzahl im Titel) aus skript/k*.html und schreibt data/merklisten.js.
   Aufruf im Repo-Wurzelverzeichnis: node tools/build-merklisten.js */
"use strict";
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const files = fs.readdirSync(path.join(root, "skript")).filter((f) => /^k\d-.*\.html$/.test(f)).sort();

const stripTags = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const slug = (s) => s.toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .replace(/\$[^$]*\$/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

/* Ende des Elements, das bei start mit <tag beginnt, über Verschachtelungstiefe. */
function closeIndex(html, start, tag) {
  const re = new RegExp(`<${tag}\\b|</${tag}>`, "g");
  re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    depth += m[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  return -1;
}

/* Oberste <li>-Einträge einer Liste, verschachtelte Listen bleiben im Eintrag. */
function topItems(listHtml) {
  const items = [];
  const re = /<li\b[^>]*>|<\/li>|<(ol|ul)\b[^>]*>|<\/(ol|ul)>/g;
  let listDepth = 0, liStart = -1, m;
  while ((m = re.exec(listHtml))) {
    const t = m[0];
    if (/^<(ol|ul)/.test(t)) listDepth++;
    else if (/^<\/(ol|ul)/.test(t)) listDepth--;
    else if (t.startsWith("<li") && listDepth === 1) liStart = m.index + t.length;
    else if (t === "</li>" && listDepth === 1 && liStart >= 0) {
      items.push(listHtml.slice(liStart, m.index).replace(/\s+/g, " ").trim());
      liStart = -1;
    }
  }
  return items;
}

const out = [], warnings = [], seen = new Set();
for (const file of files) {
  const k = Number(file[1]);
  const html = fs.readFileSync(path.join(root, "skript", file), "utf8");
  const reTitle = /<div class="box-title">([\s\S]*?)<\/div>/g;
  let m;
  while ((m = reTitle.exec(html))) {
    const titleHtml = m[1];
    const an = titleHtml.match(/<span class="anzahl">\s*(\d+)\s*<\/span>/);
    if (!an) continue;
    const anzahl = Number(an[1]);
    let folie = (titleHtml.match(/<span class="folie">([^<]*)<\/span>/) || [])[1] || "";
    const titel = stripTags(titleHtml.replace(/<span class="(anzahl|folie)">[^<]*<\/span>/g, ""))
      .replace(/^Merkliste\s*·\s*/, "");
    const boxStart = html.lastIndexOf('<div class="box ', m.index);
    const boxEnd = closeIndex(html, boxStart, "div");
    const body = html.slice(m.index + m[0].length, boxEnd);
    const lm = body.match(/<(ol|ul)\b/);
    if (!lm) { warnings.push(`${file}: »${titel}« ohne Liste`); continue; }
    const listStart = body.indexOf(lm[0]);
    const listHtml = body.slice(listStart, closeIndex(body, listStart, lm[1]));
    const items = topItems(listHtml);
    if (items.length !== anzahl) warnings.push(`${file}: »${titel}« Anzahl ${anzahl}, Liste hat ${items.length} Einträge`);

    const before = html.slice(0, m.index);
    const anchors = [...before.matchAll(/<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)];
    const last = anchors[anchors.length - 1];
    const anker = last ? last[2] : "";
    // Ohne eigene Folienangabe gilt die des Abschnitts
    if (!folie) {
      const withFolie = anchors.reverse().find((a) => /class="folie"/.test(a[3]));
      if (withFolie) folie = withFolie[3].match(/<span class="folie">([^<]*)<\/span>/)[1];
    }

    let id = `m${k}-${slug(titel) || "liste"}`;
    while (seen.has(id)) id += "-2";
    seen.add(id);
    out.push({ id, k, titel, anzahl, folie, datei: file, anker, items });
  }
}

const header = "/* Automatisch erzeugt aus skript/k*.html mit node tools/build-merklisten.js. Nicht von Hand bearbeiten. */\n";
fs.writeFileSync(path.join(root, "data", "merklisten.js"),
  header + "window.MERKLISTEN = " + JSON.stringify(out, null, 1) + ";\n", "utf8");
console.log(`${out.length} Merklisten geschrieben.`);
warnings.forEach((w) => console.log("Hinweis: " + w));
