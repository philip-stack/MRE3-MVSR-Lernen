# MVSR Prüfungsvorbereitung

Lern-Website für die schriftliche Prüfung in Moderne Verfahren zur sensorbasierten Roboterregelung (MRE3, FH Technikum Wien).
Skript mit interaktiven Visualisierungen, Fragenkatalog, Merklisten-Trainer, Rechentrainer, Formelblatt und Altprüfung zu allen acht Foliensätzen.

**Online:** https://philip-stack.github.io/MRE3-MVSR-Lernen/

## Inhalt

| Teil | Umfang |
|---|---|
| Skript | 8 Kapitel, 36 interaktive Visualisierungen |
| Fragenkatalog | 200 Fragen mit Musterantworten und Folienangabe |
| Merklisten-Trainer | 104 Aufzählungen mit genauer Anzahl, eigene Antwort neben der Folienfassung |
| Rechentrainer | 36 Aufgabentypen mit Zufallszahlen und Rechenweg |
| Formelblatt | 117 Formeln, druckbar, mit Abfragemodus |
| Altprüfung | Prüfung vom 17.12.2026: Gruppe A aus dem Gedächtnis nachgestellt, Gruppen B bis E als Übungsvarianten, dazu ein Zufallsmodus, umschaltbar, mit Lösungen |

Die Texte sind eigene Zusammenfassungen der Vorlesung. Folien und Abbildungen der Lehrveranstaltung sind nicht enthalten, alle Grafiken sind selbst gezeichnet.
Folienangaben wie „F12“ verweisen auf die Foliennummer in der Fußzeile. Bei Unklarheiten gelten die Originalfolien.

## Lokal nutzen

`index.html` im Browser öffnen, per Doppelklick. Es braucht keinen Server und keine Internetverbindung.
KaTeX für die Formeln liegt in `vendor/katex/`.

Der Lernfortschritt im Fragenkatalog und im Merklisten-Trainer wird im localStorage des Browsers gespeichert. Er gilt je Browser und Gerät.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | Startseite mit Kapitelübersicht, Fortschritt und Prüfungsinfos |
| `skript/k1-…html` bis `k8-…html` | ein Kapitel je Foliensatz |
| `fragen.html` | Fragenkatalog, Merklisten-Trainer und Rechentrainer |
| `formelblatt.html` | alle Formeln, druckbar, mit Abfragemodus |
| `altpruefung.html` | nachgestellte Altprüfung mit Lösungen, Bilder in `altpruefung/` |
| `assets/core.js`, `assets/style.css` | gemeinsame Funktionen und Layout |
| `assets/viz/kN.js` | Visualisierungen je Kapitel |
| `data/fragen-kN.js`, `data/formeln-kN.js` | Fragen und Formeln je Kapitel |
| `data/rechner.js` | Generatoren des Rechentrainers |
| `data/merklisten.js` | Merklisten aus dem Skript, erzeugt mit `node tools/build-merklisten.js` |

Alle Skripte sind klassische `<script>`-Dateien ohne Module und ohne `fetch`. Deshalb läuft die Seite auch unter `file://`.
Es gibt keinen Build-Schritt, GitHub Pages liefert den Ordner direkt aus.
