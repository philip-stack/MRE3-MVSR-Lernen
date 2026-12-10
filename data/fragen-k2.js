/* Fragen zu Kapitel 2, Grundlagen der Bildverarbeitung. Antworten sind HTML, Formeln in $…$ bzw. $$…$$. */
window.FRAGEN = window.FRAGEN || [];
window.FRAGEN.push(
  {
    id: "k2-01", k: 2, typ: "aufzaehlen", folie: "F3",
    frage: "Nenne drei typische Features, die für die Robotik aus einem Kamerabild gewonnen werden.",
    hinweis: "Genau drei nennen. Bei mehr Angaben zählen die schlechtesten.",
    antwort: String.raw`Drei aus: Helligkeitsmaxima (Reflektoren, Lampen), bestimmte Farbbereiche (farbige Marker), Kanten und Linien (Fahrbahnmarkierungen), glatte bzw. uniforme Regionen ohne Störung (für stabile Messung).`
  },
  {
    id: "k2-02", k: 2, typ: "aufzaehlen", folie: "F5",
    frage: "Ideal zeigt jedes Pixel exakt die Lichtintensität der Szene. Nenne vier Gründe, warum das in der Realität nicht so ist.",
    hinweis: "Genau vier nennen. Bei mehr Angaben zählen die schlechtesten.",
    antwort: String.raw`Vier aus: thermisches Rauschen (zufällige Pixelwerte), Quantisierungsfehler (8 Bit, nur 256 Stufen), Bayer-Interpolation (Farben berechnet, nicht gemessen), unscharfe Kanten durch Bewegung oder Fokus, Qualitätsverlust durch Speichern in komprimierten Formaten.`
  },
  {
    id: "k2-03", k: 2, typ: "vergleich", folie: "F6, F8",
    frage: "Vergleiche BMP, JPEG, WebP und PNG. Welches Format empfiehlt die Folie für Masken und Debug-Bilder?",
    antwort: String.raw`<ul><li><strong>BMP:</strong> unkomprimiert oder einfach, sehr groß, verlustfrei</li><li><strong>JPEG:</strong> verlustbehaftet, sehr weit verbreitet, stark komprimierbar</li><li><strong>WebP:</strong> Google, verlustfrei und verlustbehaftet möglich, meist kleiner als JPEG bei gleicher Qualität</li><li><strong>PNG:</strong> verlustfrei, unterstützt Transparenz</li></ul>Für Masken und Debug-Bilder PNG. Kamera-Streams oft JPEG, aber Qualität beachten. Wenn möglich Rohdaten oder verlustfrei arbeiten.`
  },
  {
    id: "k2-04", k: 2, typ: "erklaeren", folie: "F7",
    frage: "Warum funktioniert verlustbehaftete Kompression? Nenne die fünf groben Schritte von JPEG.",
    antwort: String.raw`Das Auge ist deutlich empfindlicher für Helligkeit als für Farbe. Luminanz wird genauer gespeichert, Chrominanz stärker reduziert (Chroma-Subsampling). Feinheiten, die wir nicht wahrnehmen, werden verworfen.<ol><li>Bild in Blöcke zerlegen</li><li>Frequenztransformation (DCT)</li><li>Quantisierung (hohe Frequenzen stärker)</li><li>Chroma-Subsampling</li><li>Entropie-Codierung</li></ol>Ergebnis: deutlich kleinere Datei, aber Artefakte an Kanten möglich.`
  },
  {
    id: "k2-05", k: 2, typ: "erklaeren", folie: "F8",
    frage: "Welche Vor- und Nachteile hat Kompression für die Robotik?",
    antwort: String.raw`<strong>Vorteile:</strong> weniger Speicher, schnellere Übertragung (wichtig bei Kameras und ROS).<br><strong>Nachteile:</strong> Kompressionsartefakte besonders an Kanten, die Thresholding und Kantendetektion stören können, und mögliche Farbverschiebungen.<br>Merksatz: Kompression ist ein Kompromiss zwischen Dateigröße und Informationsgehalt. Für klassische Bildverarbeitung wollen wir möglichst wenig verlieren.`
  },
  {
    id: "k2-06", k: 2, typ: "vergleich", folie: "F9–F10",
    frage: "Vergleiche klassische Bildverarbeitung mit Machine Learning / Deep Learning. Aus welchen drei Stufen besteht die klassische Pipeline der Vorlesung?",
    antwort: String.raw`<strong>Klassisch:</strong> handgefertigte Regeln und Filter (Kernels, Schwellenwerte, Konturen), schnell, interpretierbar, deterministisch.<br><strong>ML/DL:</strong> neuronale Netze lernen Features aus Daten (YOLO, U-Net, CNNs), leistungsstark, aber rechenintensiv und datenhungrig.<br>Pipeline: Kernels (lokale Filter zur Glättung, Schärfung, Kantenfindung) → Segmentierung (Farb- und Helligkeitsschwellen) → Ergebnis (binäre Masken und Konturen für die Regelung).`
  },
  {
    id: "k2-07", k: 2, typ: "definition", folie: "F11–F13",
    frage: "Was ist ein Kernel und wie berechnet sich der Ausgangswert für eine 3 × 3-Region laut Folie?",
    antwort: String.raw`Ein Kernel ist eine kleine Gewichtsmatrix bzw. eine diskrete Faltung über lokale Nachbarschaften. Er gleitet pixelweise über das Bild und berechnet an jeder Position eine gewichtete Summe. $$\left(\begin{bmatrix} a&b&c\\d&e&f\\g&h&i\end{bmatrix} * \begin{bmatrix}1&2&3\\4&5&6\\7&8&9\end{bmatrix}\right)_{[2,2]} = i\cdot1 + h\cdot2 + g\cdot3 + f\cdot4 + e\cdot5 + d\cdot6 + c\cdot7 + b\cdot8 + a\cdot9$$ Die Folie nennt das Ergebnis trotzdem »Skalarprodukt aus Bildintensitäten und Kernelgewichten«. Laut Formel wird der Kernel aber um 180° gedreht ($a$ mal 9, $i$ mal 1). Ohne Drehung wäre es eine Korrelation, wie sie <code>cv2.filter2D</code> rechnet.`
  },
  {
    id: "k2-08", k: 2, typ: "definition", folie: "F14–F16",
    frage: "Gib die Kernels Box Blur, Gaussian Blur, Sharpening und Sobel (wie auf den Folien) an und beschreibe ihre Wirkung.",
    antwort: String.raw`$$\text{Box: } \tfrac19\begin{bmatrix}1&1&1\\1&1&1\\1&1&1\end{bmatrix}\quad \text{Gauß: } \tfrac1{16}\begin{bmatrix}1&2&1\\2&4&2\\1&2&1\end{bmatrix}\quad \text{Schärfen: } \begin{bmatrix}0&-1&0\\-1&5&-1\\0&-1&0\end{bmatrix}\quad \text{Sobel: } \begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix}$$ Box: gleichgewichtete Mittelung, Rauschen reduziert. Gauß: laut Folie »Gewichtung fällt zur Mitte«, gemeint ist Gewicht in der Mitte am größten, natürlichere Glättung. Schärfen: Kanten verstärken, Details hervorheben. Sobel: Übergänge extrahieren, Struktur finden. Identität $\begin{bmatrix}0&0&0\\0&1&0\\0&0&0\end{bmatrix}$ dient als Baseline.`
  },
  {
    id: "k2-09", k: 2, typ: "rechnen", folie: "F15–F16",
    frage: "Gegeben ist der Ausschnitt $\\begin{bmatrix}20&40&60\\\\20&40&60\\\\20&40&60\\end{bmatrix}$. Berechne den Ausgangswert am Zentrum für Gauß, Schärfen und Sobel x (ohne Spiegeln).",
    hinweis: "Rechenweg angeben.",
    antwort: String.raw`<strong>Gauß:</strong> $(1\cdot20 + 2\cdot40 + 1\cdot60) + (2\cdot20 + 4\cdot40 + 2\cdot60) + (1\cdot20 + 2\cdot40 + 1\cdot60) = 160 + 320 + 160 = 640$, also $640/16 = 40$.<br><strong>Schärfen:</strong> $5\cdot40 - (40 + 20 + 60 + 40) = 200 - 160 = 40$.<br><strong>Sobel x:</strong> $(60 - 20) + 2(60 - 20) + (60 - 20) = 160$. Mit Spiegeln wie auf F13 ergibt sich $-160$.<br>Bei einer linearen Rampe ändern Glättung und Schärfen nichts. Sobel misst die Steigung.`
  },
  {
    id: "k2-10", k: 2, typ: "erklaeren", folie: "F17",
    frage: "Welcher Filter eignet sich gegen Salt-and-Pepper-Rauschen und warum besser als ein Box-Filter?",
    antwort: String.raw`Der Medianfilter (auf F17 mit 5 × 5). Er sortiert die Werte im Fenster und nimmt den mittleren. Einzelne weiße oder schwarze Ausreißer landen am Rand der Sortierung und verschwinden. Kanten bleiben scharf. Der Box-Filter mittelt den Ausreißer nur in die Nachbarschaft und verschmiert Kanten. Begründung als eigene Ergänzung, auf der Folie steht nur das Bildbeispiel.`
  },
  {
    id: "k2-11", k: 2, typ: "definition", folie: "F18–F19",
    frage: "Was ist Segmentierung? Gib die binäre Maske als Formel an.",
    antwort: String.raw`Bei der Segmentierung werden die Pixel eines Bildes in Bereiche oder Klassen eingeteilt. Jeder Pixel erhält eine Bedeutung oder Zugehörigkeit. Es ist eine Entscheidung pro Pixel. $$M(x, y) = \begin{cases} 1 & \text{gehört zum gesuchten Bereich} \\ 0 & \text{gehört nicht dazu}\end{cases}$$ In OpenCV stehen statt 1 und 0 die Werte 255 und 0 (F33).`
  },
  {
    id: "k2-12", k: 2, typ: "vergleich", folie: "F21–F25",
    frage: "Vergleiche Klassifikation, Objektdetektion und Segmentierung anhand der Fragen Was?, Wo ungefähr?, Welche Pixel? und des Ergebnisses.",
    antwort: String.raw`<table><tr><th></th><th>Klassifikation</th><th>Detektion</th><th>Segmentierung</th></tr><tr><td>Was?</td><td>✓</td><td>✓</td><td>✓</td></tr><tr><td>Wo ungefähr?</td><td>–</td><td>✓</td><td>✓</td></tr><tr><td>Welche Pixel?</td><td>–</td><td>–</td><td>✓</td></tr><tr><td>Ergebnis</td><td>Klasse</td><td>Bounding Box $(x, y, w, h)$ + Klasse</td><td>Maske</td></tr></table>Je genauer die Position beschrieben werden soll, desto detaillierter wird das Ergebnis.`
  },
  {
    id: "k2-13", k: 2, typ: "erklaeren", folie: "F28–F29",
    frage: "Erkläre den OpenCV-Code zur RGB-Schwellwertbildung mit Threshold 128 in allen Kanälen. Welche Pixel bleiben im Ergebnisbild sichtbar?",
    antwort: String.raw`<code>cv2.split</code> trennt das Bild in die Kanäle B, G, R (OpenCV lädt BGR). <code>cv2.threshold(..., 128, 255, THRESH_BINARY)</code> setzt jeden Kanal auf 255, wenn der Wert größer als 128 ist, sonst auf 0. Zwei <code>bitwise_and</code> verknüpfen die drei Masken. <code>bitwise_and(img, img, mask=mask)</code> behält das Original nur dort, wo die Maske 255 ist.<br>Sichtbar bleiben Pixel, die in allen drei Kanälen über 128 liegen. Alle anderen werden schwarz, nicht weiß wie im Text von F28.`
  },
  {
    id: "k2-14", k: 2, typ: "rechnen", folie: "F31–F32",
    frage: "Gegeben <code>lower = (100, 100, 100)</code> und <code>upper = (180, 180, 180)</code>. Welchen Maskenwert liefert <code>cv2.inRange</code> für die Pixel (150, 140, 160), (100, 120, 180), (90, 150, 150) und (200, 200, 200)?",
    hinweis: "Für jeden Pixel kurz begründen.",
    antwort: String.raw`Geprüft wird $\text{lower} \le \text{pixel} \le \text{upper}$ in jedem Kanal.<ul><li>(150, 140, 160): alle im Bereich → 255</li><li>(100, 120, 180): Grenzen gehören dazu → 255</li><li>(90, 150, 150): 90 < 100 → 0</li><li>(200, 200, 200): 200 > 180 → 0</li></ul>Achtung: F31 schreibt $R_{min} < R < R_{max}$ mit echten Ungleichungen. <code>inRange</code> schließt die Grenzen ein.`
  },
  {
    id: "k2-15", k: 2, typ: "erklaeren", folie: "F34–F38",
    frage: "Warum ist ein fester RGB-Threshold empfindlich gegenüber Beleuchtungsänderungen? Nutze das Blau-Beispiel der Folie.",
    antwort: String.raw`Im RGB-Raum sind Farbe und Helligkeit gekoppelt. Ändert sich die Helligkeit, ändern sich alle drei Kanäle. Helles Blau $(20, 100, 200)$ und dunkleres Blau $(10, 50, 100)$ sind für uns beide Blau. Für einen RGB-Threshold sind es deutlich andere Werte. Gleicher Threshold ⇒ anderes Segmentierungsergebnis. Beim Logo hat RGB nur funktioniert, weil Farben klar definiert, Flächen gleichmäßig und Schatten, Reflexionen und Beleuchtungsänderungen nicht vorhanden waren.`
  },
  {
    id: "k2-16", k: 2, typ: "rechnen", folie: "F38–F39",
    frage: "Rechne $(R, G, B) = (20, 100, 200)$ und $(10, 50, 100)$ in HSV um ($H$ in Grad, $S$ und $V$ zwischen 0 und 1). Was fällt auf?",
    hinweis: "Die Umrechnungsformel ist eine eigene Ergänzung, sie steht nicht auf den Folien.",
    antwort: String.raw`$V = \max/255$, $S = (\max - \min)/\max$, für $\max = B$: $H = 60° \cdot \left(\frac{R - G}{\Delta} + 4\right)$.<br>$(20, 100, 200)$: $\Delta = 180$, $V = 0{,}78$, $S = 0{,}9$, $H = 60° \cdot (4 - 0{,}444) = 213{,}3°$.<br>$(10, 50, 100)$: $\Delta = 90$, $V = 0{,}39$, $S = 0{,}9$, $H = 213{,}3°$.<br>$H$ und $S$ sind gleich, nur $V$ halbiert sich. Ein HSV-Bereich auf $H$ und $S$ findet beide.`
  },
  {
    id: "k2-17", k: 2, typ: "mc", folie: "F39",
    frage: "Welche HSV-Bedingung kennzeichnet laut Folie einen grauen Pixel?",
    optionen: ["$H \\approx 0$", "$S \\approx 0$", "$V \\approx 0$", "$H \\approx 180°$"],
    richtig: 1,
    antwort: String.raw`Grau besitzt eine geringe Sättigung, $S \approx 0$. Der Farbton ist kaum interessant. Über $V$ unterscheidet man zusätzlich Schwarz, Grau und Weiß.`
  },
  {
    id: "k2-18", k: 2, typ: "erklaeren", folie: "F41–F43",
    frage: "»Segmentierung klassifiziert Pixel, nicht Objekte.« Erkläre den Satz und beschreibe, wie man trotzdem den TECHNIKUM-Bereich findet.",
    antwort: String.raw`Ein Threshold weiß nur, dass ein Pixel im Farbbereich liegt. Er weiß nicht, ob der Pixel zum TECHNIKUM-Logo gehört. Ein anderes graues Objekt landet auch in der Maske.<br>Lösung: Zusammenhängende Pixelgruppen als Konturen extrahieren (<code>cv2.findContours</code>). Man wechselt von »Welche Pixel passen?« zu »Welche Regionen gibt es?«. Für jede Kontur bestimmt man $x, y, \text{width}, \text{height}$. Mit Vorwissen wird gefiltert: Der Bereich ist groß, horizontal und deutlich breiter als hoch.`
  },
  {
    id: "k2-19", k: 2, typ: "aufzaehlen", folie: "F44",
    frage: "Nenne drei Bedingungen, unter denen klassische Segmentierung schwierig wird.",
    hinweis: "Genau drei nennen. Bei mehr Angaben zählen die schlechtesten.",
    antwort: String.raw`Drei aus: wechselnde Beleuchtung, Schatten und Reflexionen, ähnliche Farben, komplexe Hintergründe, stark variierende Objekte.<br>Die Pipeline funktioniert, weil man viel weiß: Farbe, ungefähre Helligkeit, Form, Größe und Seitenverhältnis des Objekts.`
  },
  {
    id: "k2-20", k: 2, typ: "mc", folie: "F13",
    frage: "Für welchen Kernel ändert sich das Ergebnis, je nachdem ob man echt faltet (Kernel gedreht) oder korreliert?",
    optionen: ["Box Blur", "Gaussian Blur", "Sharpening", "Sobel"],
    richtig: 3,
    antwort: String.raw`Box, Gauß und Schärfen sind punktsymmetrisch. Eine Drehung um 180° ändert sie nicht. Der Sobel-Kernel wechselt bei der Drehung das Vorzeichen. Faltung und Korrelation liefern dann Ergebnisse mit umgekehrtem Vorzeichen.`
  },
  {
    id: "k2-21", k: 2, typ: "aufzaehlen", folie: "F2",
    frage: "Nenne drei typische Aufgaben, für die ein Roboter Bildverarbeitung braucht.",
    hinweis: "Genau drei nennen. Bei mehr Angaben zählen die schlechtesten.",
    antwort: String.raw`Drei aus: Objekte erkennen und greifen, Linien oder Markierungen folgen, Hindernisse erkennen und ausweichen, Landmarken für Navigation finden.<br>Klassischer Sensor ist die Kamera. Sie ist günstig, vielseitig und liefert reichhaltige Information.`
  },
  {
    id: "k2-22", k: 2, typ: "erklaeren", folie: "F11",
    frage: "Ein einzelnes Pixel ist nur eine Zahl. Welche drei Fragen an die lokale Nachbarschaft nennt die Folie und worauf weist die jeweilige Antwort hin?",
    antwort: String.raw`<ol><li>Ist die Umgebung ähnlich? → Region</li><li>Ändert sich die Umgebung stark? → Kante</li><li>Gibt es eine Richtung? → Textur / Linie</li></ol>Schlussfolgerung: Man betrachtet Pixel im Kontext ihrer Nachbarn. Darauf beruhen die Kernels.`
  },
  {
    id: "k2-23", k: 2, typ: "aufzaehlen", folie: "F26",
    frage: "Nenne die drei Möglichkeiten zu segmentieren, die die Folie unterscheidet, mit der jeweiligen Leitfrage. Mit welcher beginnt die Einheit?",
    antwort: String.raw`<ol><li><strong>Helligkeit:</strong> Ist ein Pixel heller oder dunkler als ein Schwellenwert?</li><li><strong>Farbe:</strong> Liegt die Farbe eines Pixels in einem bestimmten Bereich?</li><li><strong>Gelernte Features:</strong> Ein Modell lernt, welche Pixel zu einer Klasse gehören.</li></ol>Die Einheit beginnt mit der einfachsten Variante, der Segmentierung über Pixelwerte und Schwellenwerte.`
  },
  {
    id: "k2-24", k: 2, typ: "erklaeren", folie: "F34",
    frage: "Was bedeutet Grau im RGB-Raum? Nenne die drei Probleme, die die Folie dabei sieht.",
    antwort: String.raw`Grau bedeutet ungefähr $R \approx G \approx B$, z. B. $(30, 30, 30)$ Dunkelgrau, $(128, 128, 128)$ Grau, $(220, 220, 220)$ Hellgrau, $(255, 255, 255)$ Weiß.<ol><li>Grau ist kein einzelner RGB-Wert.</li><li>Helligkeit verändert alle drei Kanäle.</li><li>Die Grenzwerte müssen passend gewählt werden.</li></ol>`
  },
  {
    id: "k2-25", k: 2, typ: "aufzaehlen", folie: "F20",
    frage: "Warum segmentieren wir Bilder? Nenne zwei Beispielfragen aus der Robotik und den Kernsatz der Folie.",
    hinweis: "Genau zwei Beispiele nennen.",
    antwort: String.raw`Zwei aus: Wo befindet sich das Werkstück? Welche Pixel gehören zu einer Fahrbahn? Wo befindet sich ein farbiger Marker? Welche Bereiche gehören zu einem Hindernis?<br>Kernsatz: Segmentierung reduziert ein komplexes Bild auf die für unsere Aufgabe relevanten Bereiche.`
  }
);
