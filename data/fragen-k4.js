/* Fragen zu Kapitel 4, Merkmalverarbeitung. Antworten sind HTML, Formeln in $…$ bzw. $$…$$. */
window.FRAGEN = window.FRAGEN || [];
window.FRAGEN.push(
  {
    id: "k4-01", k: 4, typ: "erklaeren", folie: "F3–F4",
    frage: "Was ist die Idee von Harris Corners? Beschreibe die drei Fälle beim Verschieben des Suchfensters.",
    antwort: String.raw`Ecken sind repräsentativer bzw. eindeutiger als Kanten oder Farben. Sie werden über partielle Ableitungen und ein Suchfenster gefunden.<ul><li>Fläche: keine Änderung in alle Richtungen</li><li>Kante: keine Änderung entlang der Kantenrichtung</li><li>Ecke: deutliche Änderung in alle Richtungen</li></ul>`
  },
  {
    id: "k4-02", k: 4, typ: "herleiten", folie: "F5–F7",
    frage: "Leite die Matrix $\\mathbf M$ des Harris-Detektors aus der Änderung $f(\\Delta x, \\Delta y)$ im Patch her.",
    hinweis: "Gleichungen (1) bis (4) mit allen Schritten.",
    antwort: String.raw`<ol><li>Änderung im Patch: $$f(\Delta x, \Delta y) = \sum_{x', y' \in W} \big(I(x', y') - I(\Delta x + x', \Delta y + y')\big)^2 \quad (1)$$</li>
<li>Taylorreihe 1. Ordnung: $$I(\Delta x + x', \Delta y + y') \approx I(x', y') + I_x(x', y')\Delta x + I_y(x', y')\Delta y \quad (2)$$</li>
<li>(2) in (1): $$f \approx \sum \big(I - I - I_x\Delta x - I_y\Delta y\big)^2 = \sum \big(-I_x\Delta x - I_y\Delta y\big)^2 = \sum \big(I_x\Delta x + I_y\Delta y\big)^2 \quad (3)$$</li>
<li>Ausmultiplizieren: $\Delta x^2\sum I_x^2 + 2\Delta x\Delta y\sum I_xI_y + \Delta y^2\sum I_y^2$.</li>
<li>Matrixform: $$f \approx (\Delta x\ \ \Delta y)\begin{bmatrix} \sum I_x^2 & \sum I_xI_y \\ \sum I_xI_y & \sum I_y^2 \end{bmatrix}\begin{pmatrix} \Delta x \\ \Delta y \end{pmatrix} = (\Delta x\ \ \Delta y)\,\mathbf M \begin{pmatrix} \Delta x \\ \Delta y \end{pmatrix} \quad (4)$$</li></ol>`
  },
  {
    id: "k4-03", k: 4, typ: "erklaeren", folie: "F8",
    frage: "Warum reicht es nicht, nur zu prüfen, ob $I_x$ und $I_y$ groß sind? Wie hilft die Matrix $\\mathbf M$?",
    antwort: String.raw`Problem sind verdrehte Ecken bzw. verdrehte Kanten. Eine um 45° gedrehte Kante hat große $I_x$ und große $I_y$, der naive Test würde eine Ecke melden. Die Eigenwerte von $\mathbf M$ hängen nicht von der Drehung ab. Eine gedrehte Kante hat weiterhin einen großen und einen kleinen Eigenwert. Beispiel: $\mathbf M = \begin{bmatrix} 2 & 2 \\ 2 & 2 \end{bmatrix}$ hat $\lambda_1 = 4$, $\lambda_2 = 0$, also Kante.`
  },
  {
    id: "k4-04", k: 4, typ: "aufzaehlen", folie: "F8, F10",
    frage: "Wie werden die drei Bildbereiche an den Eigenwerten $\\lambda_1, \\lambda_2$ von $\\mathbf M$ unterschieden?",
    hinweis: "Alle drei Fälle nennen.",
    antwort: String.raw`<ul><li>Einer groß, anderer klein: Kante</li><li>Beide klein: Fläche</li><li>Beide groß: Ecke ($\lambda_1 \sim \lambda_2$)</li></ul>`
  },
  {
    id: "k4-05", k: 4, typ: "rechnen", folie: "F8",
    frage: "Berechne die Eigenwerte von $\\mathbf M = \\begin{bmatrix} 4 & 0 \\\\ 0 & 4 \\end{bmatrix}$ und $\\mathbf M = \\begin{bmatrix} 2 & 2 \\\\ 2 & 2 \\end{bmatrix}$ und klassifiziere.",
    hinweis: "Rechenweg über die charakteristische Gleichung oder die 2×2-Formel.",
    antwort: String.raw`Für $\mathbf M = \begin{bmatrix} a & b \\ b & c \end{bmatrix}$ gilt $\lambda_{1,2} = \frac{a+c}{2} \pm \sqrt{\left(\frac{a-c}{2}\right)^2 + b^2}$.
<ul><li>$\begin{bmatrix} 4 & 0 \\ 0 & 4 \end{bmatrix}$: $\lambda_{1,2} = 4 \pm 0$, beide groß: Ecke.</li>
<li>$\begin{bmatrix} 2 & 2 \\ 2 & 2 \end{bmatrix}$: $\lambda_{1,2} = 2 \pm \sqrt{0 + 4} = 2 \pm 2$, also $4$ und $0$: Kante (verdreht).</li></ul>
Charakteristische Gleichung zur Kontrolle: $(2-\lambda)^2 - 4 = 0 \Rightarrow \lambda = 0$ oder $4$.`
  },
  {
    id: "k4-06", k: 4, typ: "aufzaehlen", folie: "F11",
    frage: "Nenne die drei Schritte der Harris-Vorgehensweise.",
    hinweis: "Genau drei Schritte.",
    antwort: String.raw`<ol><li>Eigenwerte im Suchfenster $W$ auf jeder möglichen Bildposition berechnen</li><li>Eigenwerte analysieren</li><li>Eigenwerte thresholden</li></ol>`
  },
  {
    id: "k4-07", k: 4, typ: "rechnen", folie: "F12",
    frage: "Berechne die Harris-Antwort für $\\lambda_1 = \\lambda_2 = 4$ und $k = 0{,}04$ mit der Formel der Folie und mit der Literaturformel.",
    hinweis: "Beide Formeln angeben.",
    antwort: String.raw`Folie: $$R = \lambda_1\lambda_2 - k(\lambda_1 - \lambda_2)^2 = 16 - 0{,}04\cdot 0 = 16$$
Literatur: $$R = \det\mathbf M - k(\operatorname{spur}\mathbf M)^2 = \lambda_1\lambda_2 - k(\lambda_1 + \lambda_2)^2 = 16 - 0{,}04\cdot 64 = 13{,}44$$
Beide sind groß und positiv: Ecke. Für eine Kante mit $\lambda_1 = 4$, $\lambda_2 = 0$ ergeben beide $R = -0{,}64$.`
  },
  {
    id: "k4-08", k: 4, typ: "mc", folie: "F12",
    frage: "Welche Harris-Formel steht in der Bildunterschrift von Folie F12?",
    optionen: ["$R = \\lambda_1\\lambda_2 - k(\\lambda_1 + \\lambda_2)^2$", "$R = \\lambda_1\\lambda_2 - k(\\lambda_1 - \\lambda_2)^2$", "$R = \\min(\\lambda_1, \\lambda_2)$", "$R = \\lambda_1 + \\lambda_2$"],
    richtig: 1,
    antwort: String.raw`Die Folie schreibt $R = \lambda_1\lambda_2 - k(\lambda_1 - \lambda_2)^2$. In der Literatur steht $\det\mathbf M - k(\operatorname{spur}\mathbf M)^2 = \lambda_1\lambda_2 - k(\lambda_1 + \lambda_2)^2$. $\min(\lambda_1, \lambda_2)$ ist das Kriterium von Shi-Tomasi.`
  },
  {
    id: "k4-09", k: 4, typ: "vergleich", folie: "F10, F13",
    frage: "Vergleiche Harris und Good Features to Track (Shi-Tomasi) anhand der Aufteilung der $\\lambda_1$-$\\lambda_2$-Ebene.",
    antwort: String.raw`<strong>Harris (F10):</strong> Die Bereiche werden durch schräge Linien getrennt. Fläche beim Ursprung (grau), Kante entlang der Achsen mit $\lambda_1 \gg \lambda_2$ bzw. $\lambda_2 \gg \lambda_1$ (orange), Ecke dazwischen, wenn beide Eigenwerte groß und ähnlich sind, $\lambda_1 \sim \lambda_2$ (pink).<br><strong>Shi-Tomasi:</strong> Ein Schwellwert $\lambda_{\min}$ auf beiden Achsen teilt die Ebene rechtwinklig. Beide über $\lambda_{\min}$: Ecke (grün). Nur einer darüber: Kante (orange). Beide darunter: Fläche (grau). Als Formel: $\min(\lambda_1, \lambda_2) > \lambda_{\min}$.`
  },
  {
    id: "k4-10", k: 4, typ: "definition", folie: "F14",
    frage: "Was ist der Unterschied zwischen einem Feature und einem Deskriptor?",
    antwort: String.raw`Die Ecke wird Feature genannt. Die »Beschreibung« um das Feature ist der Deskriptor. Ein simpler Deskriptor ist ein kleines Fenster um die Ecke. Dieser ist aber nicht rotationsinvariant.`
  },
  {
    id: "k4-11", k: 4, typ: "aufzaehlen", folie: "F15",
    frage: "Nenne die drei Schritte der Objekterkennung mit Features. Gegen was sind Ecken invariant und gegen was nicht?",
    hinweis: "Drei Schritte und die Invarianz.",
    antwort: String.raw`<ol><li>Features am Objekt finden (z. B. Harris)</li><li>Deskriptoren dort extrahieren</li><li>Deskriptoren im neuen Bild suchen</li></ol>Ecken sind rotationsinvariant, aber nicht skalierungsinvariant (Fenstergröße). Abhilfe: SIFT.`
  },
  {
    id: "k4-12", k: 4, typ: "aufzaehlen", folie: "F16",
    frage: "Nenne drei Eigenschaften von SIFT laut Folie.",
    hinweis: "Genau drei nennen.",
    antwort: String.raw`<ul><li>Erweiterung von auf Ecken basierten Features</li><li>Robust gegen Verdrehung (wie Harris)</li><li>Robust gegen Skalierung</li></ul>Außerdem ist SIFT ein Konzept zur Merkmalsextraktion und zur Deskriptorberechnung. Kombination Harris + SIFT-Deskriptor ist möglich.`
  },
  {
    id: "k4-13", k: 4, typ: "erklaeren", folie: "F17",
    frage: "Welche zwei Probleme löst SIFT, und wie?",
    antwort: String.raw`<strong>Problem Harris: Skalierungsvarianz.</strong> Eckenberechnung über unterschiedliche Skalierung ist schwer. Abhilfe: Bild hoch und runter skalieren (Bildpyramide).<br><strong>Problem Deskriptoren: nicht robust gegen Verdrehung.</strong> Abhilfe: Deskriptor »normieren«, also die Richtung der Ecke einbeziehen, und den Informationsgehalt erhöhen.`
  },
  {
    id: "k4-14", k: 4, typ: "erklaeren", folie: "F18–F21",
    frage: "Beschreibe, wie SIFT relevante Punkte über die Bildpyramide findet.",
    antwort: String.raw`<ul><li>Idee: Skalierung simuliert ein Objekt näher oder weiter weg. Glätten mit Gauß-Kernel entfernt kleine Änderungen.</li><li>Basis ist ein hochskaliertes Bild. In jeder Stufe (Oktave) wird mehrmals verwischt, danach wird die Auflösung halbiert.</li><li>Differenz zwischen benachbarten Bildern bilden. Die Anzahl der Bilder wird kleiner.</li><li>Extrema suchen im Bild und in den Nachbarn. Äußere Nachbarn fallen weg. Schwellwerte verhindern Rauschen.</li><li>F21: gelb unter Schwellwert, rot bleibende Extrema.</li></ul>Eigene Ergänzung: Die Differenzen heißen Difference of Gaussians, ein Extremum wird mit 26 Nachbarn verglichen.`
  },
  {
    id: "k4-15", k: 4, typ: "rechnen", folie: "F23–F24",
    frage: "Wie lang ist ein SIFT-Deskriptor? Wie groß wäre er mit $2 \\times 2$ Histogrammen zu 8 Bins?",
    hinweis: "Rechnung angeben.",
    antwort: String.raw`Standard: $4 \cdot 4$ Histogramme zu 8 Bins, also $16 \cdot 8 = 128$. Der Deskriptor besteht aus 16 Histogrammen, Position und Gradientenrichtung.<br>Variante: $2 \cdot 2 \cdot 8 = 32$ Einträge.`
  },
  {
    id: "k4-16", k: 4, typ: "erklaeren", folie: "F22–F23",
    frage: "Wie wird der SIFT-Deskriptor rotationsinvariant?",
    antwort: String.raw`Am Feature wird der maximale Gradient im Bildbereich bestimmt. Diese Hauptrichtung bewirkt Eindeutigkeit gegenüber Drehung. Das Histogramm über die Gradienten wird kreisförmig um diese Richtung gebildet. Dreht sich das Bild, dreht sich die Hauptrichtung mit und der Deskriptor bleibt gleich.`
  },
  {
    id: "k4-17", k: 4, typ: "rechnen", folie: "F27",
    frage: "Berechne die euklidische Distanz zwischen $\\vec x = (1, 2, 3)^T$ und $\\vec y = (4, 6, 3)^T$.",
    hinweis: "Formel angeben.",
    antwort: String.raw`$$ED(\vec x, \vec y) = \lVert\vec x - \vec y\rVert_2 = \sqrt{\sum_{i=1}^{d}(x_i - y_i)^2} = \sqrt{(1-4)^2 + (2-6)^2 + (3-3)^2} = \sqrt{9 + 16 + 0} = 5$$`
  },
  {
    id: "k4-18", k: 4, typ: "rechnen", folie: "F27–F28",
    frage: "Gelernte Deskriptoren $\\vec d_0^* = (2, 7)$, $\\vec d_1^* = (5, 3)$. Gefundene Deskriptoren $\\vec d_0 = (4, 6)$, $\\vec d_1 = (1, 1)$, $\\vec d_2 = (5, 4)$. Bestimme die Matches, einmal ohne und einmal mit Schwellwert 2.",
    hinweis: "Distanzmatrix aufstellen.",
    antwort: String.raw`<table><tr><th></th><th>$\vec d_0$</th><th>$\vec d_1$</th><th>$\vec d_2$</th></tr><tr><td>$\vec d_0^*$</td><td>$\sqrt5 = 2{,}24$</td><td>$\sqrt{37} = 6{,}08$</td><td>$\sqrt{18} = 4{,}24$</td></tr><tr><td>$\vec d_1^*$</td><td>$\sqrt{10} = 3{,}16$</td><td>$\sqrt{20} = 4{,}47$</td><td>$1{,}00$</td></tr></table>
Ohne Schwellwert: $\vec d_0^* \to \vec d_0$, $\vec d_1^* \to \vec d_2$. Mit Schwellwert 2 bleibt nur $\vec d_1^* \to \vec d_2$, weil $2{,}24 > 2$.`
  },
  {
    id: "k4-19", k: 4, typ: "aufzaehlen", folie: "F28",
    frage: "Worauf muss man beim Matching mit euklidischer Distanz achten? Nenne die drei Punkte der Folie.",
    hinweis: "Genau drei nennen.",
    antwort: String.raw`<ul><li>ED ist nur begrenzt aussagekräftig.</li><li>Sind die Ecken wirklich gut gewählt?</li><li>3D-Bewegungen sind problematisch.</li></ul>`
  },
  {
    id: "k4-20", k: 4, typ: "erklaeren", folie: "F31",
    frage: "Warum reichen handgemachte Merkmale wie Harris und SIFT nicht immer aus? Nenne die drei Gründe für die Komplexität von Objekten und die Abhilfe.",
    antwort: String.raw`Objekte sind häufig sehr komplex: Outdoor mit Lichtfall und Schatten, Rotationen und mehrdeutige Kanten, Zusammenhänge zwischen Kanten. Es ist fraglich, warum vom Menschen vorgegebene »Regeln« halten sollten. Deshalb werden Merkmale gelernt (statistical, machine, deep learning): markante Merkmale anhand von Daten lernen und statistische Analysen von Datensätzen.`
  },
  {
    id: "k4-21", k: 4, typ: "aufzaehlen", folie: "F26",
    frage: "Nenne die zwei Schritte, mit denen SIFT-Deskriptoren zur Objekterkennung genutzt werden. Warum war Objekterkennung mit dem Harris-Deskriptor schwer?",
    hinweis: "Zwei Schritte und der Vergleich der Deskriptoren.",
    antwort: String.raw`<ol><li>»Lernen«: SIFT-Deskriptoren auf einem Testbild extrahieren</li><li>Detektieren: gleiche SIFT-Merkmale auf neuem Bild suchen</li></ol>Der Harris-Deskriptor ist nur ein Suchfenster um die Ecke und hat wenig Aussagekraft (siehe Template Matching). Der SIFT-Deskriptor ist ein Histogramm um die Ecke, ein 128-dimensionaler Vektor.`
  },
  {
    id: "k4-22", k: 4, typ: "aufzaehlen", folie: "F4",
    frage: "Nenne die zwei Punkte der Methodik von Harris Corners.",
    hinweis: "Genau zwei nennen.",
    antwort: String.raw`<ol><li>Partielle Ableitungen von Bildern</li><li>Eigenwertanalysen und graphische Interpretation</li></ol>Ecken werden durch ein Suchfenster gefunden, dabei werden die Gradienten im Bild analysiert.`
  },
  {
    id: "k4-23", k: 4, typ: "mc", folie: "F14",
    frage: "Wofür ist ein Set an Harris-Eckpunkten ohne Deskriptor laut Folie bereits einsatzbereit?",
    optionen: ["Objekterkennung", "Tracking, also das Verfolgen von Objekten im Bild", "Skalierungsinvariante Erkennung", "Matching zwischen zwei Bildern mit euklidischer Distanz"],
    richtig: 1,
    antwort: String.raw`Eckpunkte sind einsatzbereit für Tracking. Für Objekterkennung sind sie noch nicht genug. Dafür braucht es eine »Beschreibung« um die Ecke, den Deskriptor.`
  }
);
