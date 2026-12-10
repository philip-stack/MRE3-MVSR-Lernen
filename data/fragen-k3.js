/* Fragen zu Kapitel 3, Merkmalerkennung. Antworten sind HTML, Formeln in $…$ bzw. $$…$$. */
window.FRAGEN = window.FRAGEN || [];
window.FRAGEN.push(
  {
    id: "k3-01", k: 3, typ: "aufzaehlen", folie: "F3",
    frage: "Warum macht man Kantenerkennung? Nenne die drei Gründe der Folie.",
    hinweis: "Genau drei nennen.",
    antwort: String.raw`<ul><li>Sehr hoher Informationsgehalt in Bildern</li><li>Reduzierung der Information nötig</li><li>Annahme: Objektkanten sind relevant</li></ul>Das Kantenbild dient dann zur Extraktion simpler Merkmale wie Linien, Kreise und Konturen.`
  },
  {
    id: "k3-02", k: 3, typ: "aufzaehlen", folie: "F4",
    frage: "Nenne die vier Schritte der Beispiel-Pipeline zur Berechnung eines Greifpunkts.",
    hinweis: "Genau vier Schritte in der richtigen Reihenfolge.",
    antwort: String.raw`<ol><li>Segmentierung</li><li>Kantenerkennung</li><li>Hough Circles</li><li>Anschließend Greifpunkt berechnen</li></ol>`
  },
  {
    id: "k3-03", k: 3, typ: "definition", folie: "F5, F7",
    frage: "Was ist mathematisch eine Kante, und wie lauten Gradient, Betrag und Richtung für ein Bild $f(x, y)$?",
    antwort: String.raw`Eine Kante ist ein Hell-Dunkel- oder Dunkel-Hell-Übergang in einem Graustufenbild (mono8, Werte 0 bis 255). Gesucht ist der Gradient:
$$\nabla f(x, y) = \begin{pmatrix} \partial f / \partial x \\ \partial f / \partial y \end{pmatrix} = \begin{pmatrix} f'_x \\ f'_y \end{pmatrix}, \qquad |\nabla f| = \sqrt{(f'_x)^2 + (f'_y)^2}$$
Richtung auf der Folie: $\theta = \operatorname{atan2}(f'_x, f'_y)$. Üblich in der Literatur ist $\theta = \operatorname{atan2}(f'_y, f'_x)$.`
  },
  {
    id: "k3-04", k: 3, typ: "aufzaehlen", folie: "F8",
    frage: "Nenne die drei Interpretationen von $\\partial f / \\partial x$ auf der Folie. Welche ist typischerweise implementiert?",
    hinweis: "Genau drei Formeln.",
    antwort: String.raw`<ol><li>$f(x) - f(x-1)$</li><li>$f(x) - f(x+1)$</li><li>$f(x+1) - f(x-1)$, die Central Difference</li></ol>Typischerweise ist die Central Difference implementiert, in Software als Kernel ähnlich wie beim Entrauschen.`
  },
  {
    id: "k3-05", k: 3, typ: "rechnen", folie: "F8",
    frage: "Gegeben ist die Bildzeile $f = (10, 10, 10, 50, 200, 200, 200)$ für $x = 0 \\dots 6$. Berechne an der Stelle $x = 3$ alle drei Differenzen der Folie.",
    hinweis: "Rechenweg angeben.",
    antwort: String.raw`$f(2) = 10$, $f(3) = 50$, $f(4) = 200$.
<ol><li>$f(3) - f(2) = 50 - 10 = 40$</li><li>$f(3) - f(4) = 50 - 200 = -150$</li><li>$f(4) - f(2) = 200 - 10 = 190$</li></ol>`
  },
  {
    id: "k3-06", k: 3, typ: "definition", folie: "F8–F9",
    frage: "Gib die Kernel $K_x$ und $K_y$ von Folie F8 und die Sobel-Kernel von F9 an. Was ist der Unterschied?",
    antwort: String.raw`F8: $$K_x = \begin{bmatrix} -1 & 0 & 1 \\ -1 & 0 & 1 \\ -1 & 0 & 1 \end{bmatrix},\quad K_y = \begin{bmatrix} -1 & -1 & -1 \\ 0 & 0 & 0 \\ 1 & 1 & 1 \end{bmatrix}$$
F9 (Sobel): $$K_x = \begin{bmatrix} -1 & 0 & 1 \\ -2 & 0 & 2 \\ -1 & 0 & 1 \end{bmatrix},\quad K_y = \begin{bmatrix} -1 & -2 & -1 \\ 0 & 0 & 0 \\ 1 & 2 & 1 \end{bmatrix}$$
Sobel gewichtet die aktuelle Position mehr (Faktor 2). Berechnung: $G_x = K_x * I$, $G_y = K_y * I$. Der 1-1-1-Kernel heißt in der Literatur Prewitt.`
  },
  {
    id: "k3-07", k: 3, typ: "rechnen", folie: "F7, F9",
    frage: "Berechne $G_x$, $G_y$, Betrag und Richtung mit dem Sobel-Kernel für den Ausschnitt $I = \\begin{bmatrix} 10 & 10 & 10 \\\\ 10 & 10 & 10 \\\\ 100 & 100 & 100 \\end{bmatrix}$.",
    hinweis: "Rechenweg angeben, beide atan2-Varianten nennen.",
    antwort: String.raw`$$G_x = (-1\cdot10 - 2\cdot10 - 1\cdot100) + (1\cdot10 + 2\cdot10 + 1\cdot100) = -130 + 130 = 0$$
$$G_y = -(10 + 2\cdot10 + 10) + (100 + 2\cdot100 + 100) = -40 + 400 = 360$$
$$|G| = \sqrt{0^2 + 360^2} = 360$$
Richtung üblich: $\operatorname{atan2}(360, 0) = 90^\circ$, der Gradient zeigt nach unten zum Hellen. Folienversion: $\operatorname{atan2}(G_x, G_y) = \operatorname{atan2}(0, 360) = 0^\circ$.`
  },
  {
    id: "k3-08", k: 3, typ: "rechnen", folie: "F7",
    frage: "Gegeben sind $f'_x = 3$ und $f'_y = 4$. Berechne Gradientenbetrag und Richtung.",
    hinweis: "Beide atan2-Varianten angeben.",
    antwort: String.raw`$$|\nabla f| = \sqrt{3^2 + 4^2} = \sqrt{25} = 5$$
Üblich: $\theta = \operatorname{atan2}(4, 3) = 53{,}13^\circ$. Folie: $\theta = \operatorname{atan2}(3, 4) = 36{,}87^\circ$. Die beiden Winkel ergänzen sich auf $90^\circ$.`
  },
  {
    id: "k3-09", k: 3, typ: "rechnen", folie: "F10",
    frage: "Warum muss ein Gradientenbild normalisiert werden? Ein Gradientenbild hat $\\min = -360$ und $\\max = 360$. Auf welchen Grauwert wird $G = 90$ abgebildet?",
    hinweis: "Formel und Rechnung angeben.",
    antwort: String.raw`$G_x$ und $G_y$ sind nach der Subtraktion nicht mehr unsigned char, es gibt negative Werte. Zur Visualisierung wird normalisiert:
$$G := \frac{G - \min}{\max - \min}\cdot 255 = \frac{90 + 360}{720}\cdot 255 = 159{,}375 \approx 159$$
Zur Kontrolle: $G = 0$ ergibt $127{,}5$, also mittleres Grau.`
  },
  {
    id: "k3-10", k: 3, typ: "aufzaehlen", folie: "F12",
    frage: "Nenne die vier Schritte des Canny Edge Detectors.",
    hinweis: "Genau vier Schritte.",
    antwort: String.raw`<ol><li>Entrauschen mit Gaussian Kernel, $\mathcal I_{\text{smoothed}} = K_{\text{gauss}} * \mathcal I$</li><li>Sobel-Gradient und Berechnung von $\theta$</li><li>»Ausdünnen« der Kanten: Maxima finden (Non-Maximum Suppression)</li><li>Kanten bewerten und thresholden (minVal, maxVal)</li></ol>`
  },
  {
    id: "k3-11", k: 3, typ: "erklaeren", folie: "F14",
    frage: "Erkläre die Non-Maximum Suppression am Beispiel der Punkte A, B und C.",
    antwort: String.raw`Ziel ist eine Kantenbreite von 1 Pixel. »Dicke« Linien werden entlang des Gradienten geprüft. A liegt auf der Kante, B und C sind die Nachbarn entlang der Gradientenrichtung. Im Beispiel verläuft die Kante senkrecht, der Gradient horizontal. Ist der Gradient bei B und C niedriger, bleibt A erhalten (Pixelwert 255 auf der Folie). Alle anderen Pixel werden auf 0 gesetzt. Nur das Maximum entlang des Gradienten bleibt.`
  },
  {
    id: "k3-12", k: 3, typ: "erklaeren", folie: "F15",
    frage: "Welche zwei Schwellwerte verwendet Canny, und wann ist ein Pixel eine Kante?",
    antwort: String.raw`minVal ist der minimale Gradientenwert. maxVal ist der minimal zu erreichende Gradientenwert. Laut Abbildung ist die obere Linie mit A über maxVal eine Kante, die untere mit B nur zwischen den Schwellen nicht.<br>Vollständige Regel aus dem zitierten OpenCV-Tutorial: über maxVal sichere Kante, unter minVal verworfen, dazwischen nur Kante, wenn mit einer sicheren Kante verbunden (Hysterese). Deshalb gehört C zur Kante.`
  },
  {
    id: "k3-13", k: 3, typ: "mc", folie: "F11, F16",
    frage: "Welche Aussage zum Vergleich Sobel und Canny stimmt laut Folie?",
    optionen: ["Sobel liefert bereits klare Kanten mit 1 Pixel Breite", "Die Qualität von Sobel ist nicht ausreichend, Canny verbessert sie", "Canny verzichtet auf den Sobel-Gradienten", "Canny verwendet nur einen Schwellwert"],
    richtig: 1,
    antwort: String.raw`F11: Qualität nicht ausreichend, Kanten nicht klar, Verbesserung Canny. Canny ist eine Erweiterung von Sobel mit Glättung, NMS und zwei Schwellwerten.`
  },
  {
    id: "k3-14", k: 3, typ: "definition", folie: "F19–F20",
    frage: "Gib die Darstellung einer Linie in Polarkoordinaten an, Gleichungen (1) und (2) der Folie. Was bedeuten $r$ und $\\theta$?",
    antwort: String.raw`$$y = -\frac{\cos\theta}{\sin\theta}\,x + \frac{r}{\sin\theta} \quad (1), \qquad r = x\cos\theta + y\sin\theta \quad (2)$$
$x$ und $y$ sind Bildkoordinaten. $r$ entspricht $d$ der hesseschen Normalform, also dem Abstand der Linie vom Ursprung. $\theta$ ist der Winkel des Normalvektors. Das negative Vorzeichen entsteht durch den Normalvektor. Hinweis: Die Folie schreibt »Steigung $k$: $\Delta x / \Delta y$«, üblich ist $\Delta y / \Delta x$.`
  },
  {
    id: "k3-15", k: 3, typ: "aufzaehlen", folie: "F21",
    frage: "Beschreibe die Vorgehensweise bei Hough Lines in vier Schritten.",
    hinweis: "Genau vier Schritte.",
    antwort: String.raw`<ol><li>Arbeit im $\theta$-$r$-Raum</li><li>Für jeden Punkt Gleichung (2) $r = x\cos\theta + y\sin\theta$ für $\theta_{\min}$ bis $\theta_{\max}$ auswerten</li><li>Überlappungen suchen</li><li>Rücktransformation von Gleichung (2) in die hessesche Normalform</li></ol>`
  },
  {
    id: "k3-16", k: 3, typ: "rechnen", folie: "F22–F23",
    frage: "Die Punkte $(1,1)$, $(2,2)$ und $(3,3)$ werden in den Hough-Raum transformiert. Bestimme die Überlappung und die zugehörige Linie.",
    hinweis: "Überlappung und Rücktransformation mit Gleichung (1).",
    antwort: String.raw`Kurven: $r = k(\cos\theta + \sin\theta)$ mit $k = 1, 2, 3$. Alle sind null bei $\cos\theta + \sin\theta = 0$, also $\theta = \frac{3\pi}{4}$, $r = 0$.
$$y = -\frac{\cos(3\pi/4)}{\sin(3\pi/4)}\,x + \frac{0}{\sin(3\pi/4)} = -\frac{-\sqrt2/2}{\sqrt2/2}\,x = x$$`
  },
  {
    id: "k3-17", k: 3, typ: "erklaeren", folie: "F25–F26",
    frage: "Wie funktioniert Hough Circles? Was muss bekannt sein? Bestimme den Mittelpunkt für die Punkte $(0,2)$, $(2,2)$, $(1,3)$, $(1,1)$ mit $r = 1$.",
    antwort: String.raw`Grundstruktur ist $(x - a)^2 + (y - b)^2 = r^2$ mit Mittelpunkt $(a\ b)^T$. Für jeden Punkt wird die Gleichung gelöst: Sequenz an $b$ annehmen und $a = x \pm \sqrt{r^2 - (y-b)^2}$ berechnen. Jeder Punkt ergibt im a-b-Raum einen Kreis. Gesucht ist der Schnittpunkt. <strong>Der Radius muss bekannt sein</strong>, sonst muss man über die Möglichkeiten loopen.<br>Hier schneiden sich alle vier Kreise in $(a, b) = (1, 2)$. Kontrolle: $(0-1)^2 + 0 = 1$, $(2-1)^2 + 0 = 1$, $0 + (3-2)^2 = 1$, $0 + (1-2)^2 = 1$.`
  },
  {
    id: "k3-18", k: 3, typ: "aufzaehlen", folie: "F28",
    frage: "Warum geht man von Kanten zu Merkmalen über? Nenne die drei Gründe der Folie.",
    hinweis: "Genau drei nennen.",
    antwort: String.raw`Objekte sind häufig komplexer:<ul><li>Kanten und Segmentierungen zu wenig</li><li>Konturen und Konturmerkmale bzw. Eigenschaften zu wenig</li><li>Kanten sind nicht lokalisierbar, Ecken schon</li></ul>`
  },
  {
    id: "k3-19", k: 3, typ: "rechnen", folie: "F31",
    frage: "Template $T = \\begin{bmatrix} 10 & 20 \\\\ 30 & 40 \\end{bmatrix}$, Bild $I = \\begin{bmatrix} 0 & 10 & 20 \\\\ 0 & 30 & 40 \\\\ 5 & 5 & 5 \\end{bmatrix}$. Berechne $r(x, y)$ für alle Positionen und gib den besten Match an.",
    hinweis: "Formel angeben und alle vier Werte berechnen.",
    antwort: String.raw`$$r(x, y) = \sum_{x', y'} \big(T(x', y') - I(x + x', y + y')\big)^2$$
<ul><li>$r(0,0) = 10^2 + 10^2 + 30^2 + 10^2 = 1200$</li><li>$r(1,0) = 0$</li><li>$r(0,1) = 10^2 + 10^2 + 25^2 + 35^2 = 2050$</li><li>$r(1,1) = 20^2 + 20^2 + 25^2 + 35^2 = 2650$</li></ul>Minimum bei $(1, 0)$ mit $r = 0$, dort ist der beste Match.`
  },
  {
    id: "k3-20", k: 3, typ: "aufzaehlen", folie: "F32",
    frage: "Nenne drei Schwächen von Template Matching.",
    hinweis: "Genau drei nennen.",
    antwort: String.raw`<ul><li>Es gibt immer ein Minimum, auch bei Abwesenheit des Objekts.</li><li>Rotation und Translation der Kamera sind kritisch.</li><li>Eine Momentaufnahme des Objekts ist zu wenig.</li></ul>Folgerung: Merkmale sind nötig.`
  },
  {
    id: "k3-21", k: 3, typ: "aufzaehlen", folie: "F4",
    frage: "Wofür wird das Kantenbild verwendet? Nenne die zwei Arten simpler Merkmale der Folie und das Problem dabei.",
    hinweis: "Zwei Merkmalsarten und ein Problem mit Lösungsansatz.",
    antwort: String.raw`Extraktion von simplen Merkmalen:<ol><li>Linien und Kreise über die Hough-Transformation</li><li>Konturen und deren Eigenschaften</li></ol>Problem: Die Kante ist nicht immer repräsentativ. Dann hilft Machine Learning.`
  },
  {
    id: "k3-22", k: 3, typ: "aufzaehlen", folie: "F18",
    frage: "Welche zwei Annahmen trifft man, wenn man Kanten mit Kreisen und Linien beschreibt?",
    hinweis: "Genau zwei nennen.",
    antwort: String.raw`<ol><li>Die Kante am Objekt ist immer erkennbar.</li><li>Simple Kantenmerkmale wie Kreise und Linien sind repräsentativ.</li></ol>`
  },
  {
    id: "k3-23", k: 3, typ: "aufzaehlen", folie: "F24",
    frage: "Hough Lines wird zur Erkennung befahrbarer Fläche aus einem RGB-Bild eingesetzt. Nenne die vier Schritte der Vorgehensweise.",
    hinweis: "Genau vier Schritte in der richtigen Reihenfolge.",
    antwort: String.raw`<ol><li>Bildvorverarbeitung</li><li>Kantenerkennung</li><li>Hough Lines</li><li>eventuell Linien filtern (Neigungswinkel der Linie)</li></ol>`
  },
  {
    id: "k3-24", k: 3, typ: "aufzaehlen", folie: "F26",
    frage: "Nenne die vier Schritte des Hough-Circles-Beispiels der Folie.",
    hinweis: "Genau vier Schritte.",
    antwort: String.raw`<ol><li>Gegeben: Koordinaten von 4 Punkten und Radius</li><li>Für jeden Punkt Gleichung (3) $(x - a)^2 + (y - b)^2 = r^2$ lösen</li><li>Sequenz an $b$ annehmen und $a$ berechnen</li><li>Schnittpunkte suchen: gesuchter Mittelpunkt mit gegebenem Radius</li></ol>`
  },
  {
    id: "k3-25", k: 3, typ: "definition", folie: "F30",
    frage: "Was ist Template Matching? Beschreibe Ausgangslage und Suche.",
    antwort: String.raw`Template Matching ist eine Brute-Force-Alternative zu merkmalsbasierten Methoden.<ul><li>Ein Beispielbild ist vorhanden. Das Objekt wird ausgeschnitten und dient als »Schablone« (Template). Gesucht wird genau dieses Objekt.</li><li>Im neuen Bild wird an jeder möglichen Bildposition verglichen. Für den Vergleich gibt es unterschiedliche Metriken, z. B. den quadratischen Fehler zwischen Bildposition und Template.</li></ul>`
  },
  {
    id: "k3-26", k: 3, typ: "aufzaehlen", folie: "F6",
    frage: "Canny erweitert Sobel. Nenne die fünf Teilschritte, die Folie F6 für die Erweiterung Canny auflistet.",
    hinweis: "Genau fünf nennen.",
    antwort: String.raw`<ol><li>Bildglättung</li><li>Sobel</li><li>Kantenrichtung und Kantenstärke</li><li>Maxima finden (Non-Maximum Suppression)</li><li>Kantenfilterung</li></ol>`
  }
);
