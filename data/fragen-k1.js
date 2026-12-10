/* Fragen zu Kapitel 1, Einführung. Antworten sind HTML, Formeln in $…$ bzw. $$…$$. */
window.FRAGEN = window.FRAGEN || [];
window.FRAGEN.push(
  {
    id: "k1-01", k: 1, typ: "aufzaehlen", folie: "F4",
    frage: "Ein Sensor erkennt noch keine Objekte. Nenne vier Eigenschaften der Sensordaten, die die Folie dazu aufzählt.",
    hinweis: "Genau vier nennen. Bei mehr Angaben zählen die schlechtesten.",
    antwort: String.raw`<ul><li>Eine Kamera liefert Pixelwerte.</li><li>Ein Tiefensensor liefert Tiefenwerte.</li><li>Messwerte enthalten Rauschen und Fehler.</li><li>Die Darstellung hängt vom Sensor und Farbraum ab.</li></ul>Der Roboter erhält zunächst nur numerische Daten, z. B. $I_{\text{RGB}}[y, x] = [R\ G\ B]$.`
  },
  {
    id: "k1-02", k: 1, typ: "aufzaehlen", folie: "F6",
    frage: "Welche Informationen beschreiben ein Objekt als Merkmale? Nenne vier.",
    hinweis: "Genau vier nennen. Bei mehr Angaben zählen die schlechtesten.",
    antwort: String.raw`Vier aus: Kanten (starke Übergänge), Ecken (charakteristische Punkte), Konturen (Objektgrenzen), Regionen (fassen ähnliche Pixel zusammen), Deskriptoren (beschreiben lokale Bildbereiche). Ablauf: verarbeitetes Bild → Merkmalsextraktion → Merkmalsvektor $\mathbf x = [x_1\ x_2 \dots x_n]$.`
  },
  {
    id: "k1-03", k: 1, typ: "vergleich", folie: "F7",
    frage: "Unterscheide klassische Verfahren, Machine Learning und Deep Learning danach, wer Merkmale und Entscheidungen festlegt.",
    antwort: String.raw`<strong>Klassisch:</strong> Merkmale und Verarbeitungsschritte werden von uns entworfen.<br><strong>Machine Learning:</strong> Ein Modell lernt Entscheidungen aus vorgegebenen Merkmalen.<br><strong>Deep Learning:</strong> Das Modell lernt Merkmale und Verarbeitungsschritte direkt aus Daten.`
  },
  {
    id: "k1-04", k: 1, typ: "erklaeren", folie: "F9",
    frage: "Beschreibe das Lochkameramodell. Welches Problem hat es und wie wird es gelöst?",
    antwort: String.raw`Licht einer Szene passiert eine kleine Öffnung (Blende) und wird auf einen Bildsensor (CCD/CMOS) projiziert. Es entsteht ein umgekehrtes, verkleinertes Bild.<br><strong>Problem:</strong> wenig Licht → lange Belichtungszeit → Bewegungsunschärfe.<br><strong>Lösung:</strong> Linse statt Loch → mehr Licht, aber Verzerrung.`
  },
  {
    id: "k1-05", k: 1, typ: "aufzaehlen", folie: "F10",
    frage: "Was kann bei der Umwandlung von Photonen in Pixelwerte schiefgehen? Nenne drei Effekte mit ihrer Folge.",
    hinweis: "Genau drei nennen. Bei mehr Angaben zählen die schlechtesten.",
    antwort: String.raw`<ul><li>Dunkelstrom (thermische Elektronen) → Rauschen</li><li>Quantisierung (A/D-Wandler, 8–16 Bit) → Diskretisierung</li><li>ungleichmäßige Beleuchtung → Schatten, Überbelichtung</li></ul>Grundlage: Jedes Pixel ist eine Photodiode. Photonen werden zu Elektronen, die Ladung wird gesammelt und gemessen.`
  },
  {
    id: "k1-06", k: 1, typ: "definition", folie: "F11",
    frage: "Wie wird ein Farbbild als Array beschrieben? Erkläre die Indizierung und nenne die drei Bildtypen mit Wertebereich.",
    antwort: String.raw`$I \in \mathbb R^{H \times W \times C}$ mit Höhe $H$, Breite $W$ und Kanälen $C$ (RGB: 3, Grau: 1). $I[0, 0]$ ist typischerweise oben links. $y$ ist die Zeile, $x$ die Spalte.<ul><li>Grauwertbild: $I[y, x] \in [0, 255]$, ein Helligkeitswert</li><li>RGB-Bild: $I[y, x] = [R, G, B]$, drei Farbanteile</li><li>Binärbild: $I[y, x] \in \{0, 1\}$, Maske Objekt ja oder nein</li></ul>`
  },
  {
    id: "k1-07", k: 1, typ: "rechnen", folie: "F11",
    frage: "Wie viele Byte belegt ein unkomprimiertes RGB-Bild mit 1280 × 720 Pixeln und 8 Bit pro Kanal? Wie viele Byte ein Tiefenbild gleicher Größe mit 16 Bit?",
    hinweis: "Rechenweg angeben.",
    antwort: String.raw`RGB: $H \cdot W \cdot C \cdot 1\,\text{Byte} = 720 \cdot 1280 \cdot 3 = 2\,764\,800$ Byte $\approx 2{,}76$ MB.<br>Tiefe: $720 \cdot 1280 \cdot 2\,\text{Byte} = 1\,843\,200$ Byte $\approx 1{,}84$ MB.`
  },
  {
    id: "k1-08", k: 1, typ: "definition", folie: "F12",
    frage: "Gib die Projektionsgleichung von Folie 12 und die intrinsische Matrix $K$ an. Erkläre alle Parameter.",
    antwort: String.raw`$$p = K \cdot [R \mid t] \cdot P_w,\qquad K = \begin{bmatrix} f_x & s & c_x \\ 0 & f_y & c_y \\ 0 & 0 & 1\end{bmatrix}$$<ul><li>$R \in SO(3)$ Rotation, $t \in \mathbb R^3$ Translation der Kamera: extrinsisch, 6 Freiheitsgrade, Wo steht die Kamera im Raum?</li><li>$f_x, f_y$ Brennweite in Pixel</li><li>$c_x, c_y$ Hauptpunkt (Bildmitte)</li><li>$s$ Scherung, meist 0</li></ul>$K$ ist fest für eine Kamera und wandelt Kamerakoordinaten $(X_c, Y_c, Z_c)$ in Pixelkoordinaten $(u, v)$ um. Genau genommen gilt die Gleichung in homogenen Koordinaten bis auf den Faktor $\lambda = Z_c$.`
  },
  {
    id: "k1-09", k: 1, typ: "mc", folie: "F12",
    frage: "Welche Parameter ändern sich, wenn ein Roboter die montierte Kamera an eine andere Stelle fährt?",
    optionen: ["nur $K$", "nur $R$ und $t$", "$K$, $R$ und $t$", "nur $c_x$ und $c_y$"],
    richtig: 1,
    antwort: String.raw`Die extrinsischen Parameter $[R \mid t]$ beschreiben, wo die Kamera im Raum steht. Sie ändern sich mit der Pose. $K$ ist fest für eine Kamera.`
  },
  {
    id: "k1-10", k: 1, typ: "rechnen", folie: "F12",
    frage: String.raw`Gegeben $f_x = f_y = 800$ px, $c_x = 640$ px, $c_y = 360$ px, $s = 0$. Ein Punkt hat im Kamerasystem die Koordinaten $(X_c, Y_c, Z_c) = (0{,}3\ \text{m},\ 0{,}15\ \text{m},\ 1{,}5\ \text{m})$. Berechne den Pixel $(u, v)$.`,
    hinweis: "Rechenweg angeben.",
    antwort: String.raw`$$K P_c = \begin{pmatrix} 800 \cdot 0{,}3 + 640 \cdot 1{,}5 \\ 800 \cdot 0{,}15 + 360 \cdot 1{,}5 \\ 1{,}5\end{pmatrix} = \begin{pmatrix} 1200 \\ 660 \\ 1{,}5\end{pmatrix}$$ Durch $Z_c = 1{,}5$ teilen: $u = 800$ px, $v = 440$ px.<br>Kurzform: $u = f_x X/Z + c_x = 800 \cdot 0{,}2 + 640 = 800$ und $v = f_y Y/Z + c_y = 800 \cdot 0{,}1 + 360 = 440$.`
  },
  {
    id: "k1-11", k: 1, typ: "vergleich", folie: "F15",
    frage: "Vergleiche radiale und tangentiale Linsenverzerrung.",
    antwort: String.raw`<strong>Radial:</strong> Fischaugeneffekt (Barrel) oder Kissenform (Pincushion). Abhängig vom Abstand zum Bildzentrum. Korrigiert durch ein Polynom in $r^2, r^4, r^6$.<br><strong>Tangential:</strong> Linse nicht parallel zum Sensor. Verursacht durch Montagefehler.`
  },
  {
    id: "k1-12", k: 1, typ: "rechnen", folie: "F15, Eigenstudium 1",
    frage: "Radiale Verzeichnung mit $k_1 = 0{,}1$, $k_2 = k_3 = 0$. Ein Punkt hat die normierten Koordinaten $x = 0{,}6$, $y = 0{,}8$. Berechne den Faktor $s$ und die verzeichneten Koordinaten. Ist die Verzeichnung tonnen- oder kissenförmig?",
    hinweis: "Formel aus dem Eigenstudium: $s = 1 + k_1 r^2 + k_2 r^4 + k_3 r^6$.",
    antwort: String.raw`$r^2 = 0{,}36 + 0{,}64 = 1$. $s = 1 + 0{,}1 \cdot 1 = 1{,}1$. Verzeichnet: $x_d = 0{,}6 \cdot 1{,}1 = 0{,}66$, $y_d = 0{,}8 \cdot 1{,}1 = 0{,}88$. Der Punkt wandert nach außen. Mit $k_1 > 0$ ist die Verzeichnung kissenförmig (Pincushion).`
  },
  {
    id: "k1-13", k: 1, typ: "definition", folie: "F16",
    frage: "Erkläre die Begriffe Gamut, Farbkanäle und Bit Depth.",
    antwort: String.raw`<strong>Gamut:</strong> Bereich an darstellbaren Farben.<br><strong>Farbkanäle:</strong> Komponenten, die kombiniert werden, um eine Farbe darzustellen.<br><strong>Bit Depth:</strong> Anzahl der Bits, die pro Farbkanal verwendet werden. Bei 8 Bit sind das 256 Stufen pro Kanal.`
  },
  {
    id: "k1-14", k: 1, typ: "erklaeren", folie: "F18–F19",
    frage: "Wie ist ein Bayer-Filter aufgebaut und warum enthält er mehr grüne Pixel?",
    antwort: String.raw`Ein Sensorpixel misst nur Helligkeit. Ein Farbfilter vor jedem Pixel lässt nur gewisse Wellenlängen durch. Der Bayer-Filter hat ein schachbrettartiges Muster mit Grün 50 %, Rot 25 %, Blau 25 %.<br>Mehr Grün wegen der menschlichen Wahrnehmung: Das Auge hat mehr Grün-Rezeptoren, Helligkeit wird primär über Grün wahrgenommen, mehr Grün ergibt eine höhere wahrgenommene Auflösung.`
  },
  {
    id: "k1-15", k: 1, typ: "aufzaehlen", folie: "F20",
    frage: "Was ist Demosaicing? Nenne drei Konsequenzen.",
    hinweis: "Genau drei Konsequenzen nennen. Bei mehr Angaben zählen die schlechtesten.",
    antwort: String.raw`Jedes Pixel bekommt nur einen Farbwert. Die fehlenden Farben werden aus den Nachbarpixeln interpoliert. Drei aus:<ul><li>Farbwerte sind berechnet, nicht gemessen.</li><li>Rauschen wird über Nachbarn verteilt.</li><li>Artefakte an Kanten möglich.</li><li>Unterschiedliche Rauschcharakteristik pro Kanal.</li></ul>`
  },
  {
    id: "k1-16", k: 1, typ: "definition", folie: "F21–F22",
    frage: "Beschreibe den HSV-Farbraum und den HSV-Farbkegel.",
    antwort: String.raw`HSV teilt Farbe in Farbton (H, welche Farbe?), Sättigung (S, wie bunt?) und Helligkeit (V, wie hell?). Er wurde für intuitive Farbauswahl in Grafikprogrammen entwickelt und ist nicht hardwarenah, sondern menschlich lesbar.<br>Kegel: Achse = Value, Winkel = Hue, Radius = Saturation. Oben Weiß ($V = 1$), unten Schwarz ($V = 0$, egal welcher $H$), Mitte: Farben voller Sättigung (Folienwortlaut). Im Kegelmodell liegen volle Sättigungen genau genommen am Rand mit $S = 1$, auf der Achse liegen die Grautöne.`
  },
  {
    id: "k1-17", k: 1, typ: "rechnen", folie: "F24",
    frage: "Eine Stereokamera hat $f = 500$ px und $B = 6$ cm. Ein Punkt erscheint links bei $x_l = 350$ px und rechts bei $x_r = 335$ px. Wie weit ist er entfernt? Wie ändert sich die Tiefe, wenn die Disparität doppelt so groß ist?",
    hinweis: "Rechenweg angeben.",
    antwort: String.raw`$d = x_l - x_r = 350 - 335 = 15$ px. $$Z = \frac{f \cdot B}{d} = \frac{500 \cdot 0{,}06\ \text{m}}{15} = 2\ \text{m}$$ Bei $d = 30$ px halbiert sich die Tiefe auf $Z = 1$ m. Großes $d$ bedeutet nahes Objekt.`
  },
  {
    id: "k1-18", k: 1, typ: "vergleich", folie: "F25",
    frage: "Vergleiche strukturiertes Licht und Time-of-Flight nach Prinzip und typischen Eigenschaften.",
    antwort: String.raw`<strong>Strukturiertes Licht:</strong> Ein Projektor wirft ein bekanntes Muster auf die Szene. Die Kamera erfasst dessen Verformung. Die Tiefe folgt per Triangulation. Gute Genauigkeit im Nahbereich, abhängig von Oberflächen und Umgebungslicht, häufig in Innenräumen.<br><strong>ToF:</strong> Der Sensor sendet moduliertes oder gepulstes Licht aus und empfängt die Reflexion. Die Entfernung folgt aus Laufzeit oder Phasenverschiebung. Direkte Tiefenmessung pro Pixel, funktioniert auch bei strukturarmen Flächen, störanfällig gegenüber Fremdlicht und Reflexionen.`
  },
  {
    id: "k1-19", k: 1, typ: "mc", folie: "F26",
    frage: "Welche Aussage über Tiefenkarten steht so auf der Folie?",
    optionen: ["Tiefenkarten enthalten Farbinformation.", "Tiefenkarten haben Löcher an Kanten und Reflexionen.", "Tiefenkarten werden immer mit 8 Bit gespeichert.", "Ferne Bereiche werden hell/gelb dargestellt."],
    richtig: 1,
    antwort: String.raw`Eigenschaften laut F26: keine Farbinformation, unabhängig von Beleuchtung, rauscharm im Nahbereich, Löcher an Kanten und Reflexionen. Darstellung als Grauwert oder Farbe, nahe = hell/gelb, fern = dunkel/blau, 16 Bit für hohe Auflösung.`
  },
  {
    id: "k1-20", k: 1, typ: "aufzaehlen", folie: "F2",
    frage: "Ein Objekt liegt auf einer Oberfläche und soll gegriffen werden. Nenne die drei Teilgebiete, die laut Folie dafür zusammenspielen.",
    hinweis: "Genau drei nennen.",
    antwort: String.raw`<ul><li>Lokalisierung eines Roboters (PRO / PRO-Lab)</li><li>Inverse Kinematik von Manipulatoren (Roboterkinematik)</li><li>Computer Vision (Inhalt dieser LV)</li></ul>`
  },
  {
    id: "k1-21", k: 1, typ: "aufzaehlen", folie: "F3",
    frage: "Was müssen wir aus dem Bild extrahieren? Nenne vier Arten von Information.",
    hinweis: "Genau vier nennen.",
    antwort: String.raw`<ul><li>Form</li><li>Farbe</li><li>Merkmale</li><li>Oberflächen</li></ul>Beispiel auf der Folie: Kanten, die der Canny-Algorithmus findet.`
  },
  {
    id: "k1-22", k: 1, typ: "aufzaehlen", folie: "F5",
    frage: "Warum sind Rohdaten selten direkt nutzbar? Nenne vier Gründe und den Ablauf der Verarbeitung.",
    hinweis: "Genau vier Gründe nennen. Bei mehr Angaben zählen die schlechtesten.",
    antwort: String.raw`<ul><li>Bilder können verrauscht sein.</li><li>Beleuchtung und Kontrast verändern die Messwerte.</li><li>Objekte müssen vom Hintergrund getrennt werden.</li><li>Relevante Strukturen müssen hervorgehoben werden.</li></ul>Ablauf: Rohdaten → Verarbeitung → strukturierte Daten. Die Verarbeitung wird durch gezielte Transformationen vorgegeben.`
  },
  {
    id: "k1-23", k: 1, typ: "aufzaehlen", folie: "F7",
    frage: "Merkmale müssen weiterverarbeitet werden. Nenne vier Verarbeitungsschritte und drei mögliche Ergebnisse.",
    hinweis: "Genau vier Schritte und drei Ergebnisse nennen.",
    antwort: String.raw`Verarbeitungsschritte (vier aus fünf):<ul><li>Merkmale beschreiben</li><li>Merkmale vergleichen</li><li>Übereinstimmungen finden</li><li>Merkmale gruppieren</li><li>Entscheidungen aus Merkmalen ableiten</li></ul>Mögliche Ergebnisse (drei aus vier):<ul><li>Objekt erkannt</li><li>Objekt wiedergefunden</li><li>Position bestimmt</li><li>Bewegung geschätzt</li></ul>`
  },
  {
    id: "k1-24", k: 1, typ: "definition", folie: "F23",
    frage: "Wie ergänzt die Tiefe ein Bild? Gib die Koordinaten pro Pixel und mögliche Einheiten an.",
    antwort: String.raw`Ein Bild hat 2D-Koordinaten $(u, v)$. Die Tiefe $Z$ ergänzt die dritte Dimension. Sie ist die Distanz vom Sensor zur Szene. Pro Pixel hat man $(u, v, Z)$.<br>Einheit: Millimeter, Zentimeter oder Meter. Die Tiefe kann relativ (normalisiert) oder absolut sein.`
  },
  {
    id: "k1-25", k: 1, typ: "erklaeren", folie: "F24",
    frage: "Erkläre das Funktionsprinzip einer Stereokamera in vier Punkten und gib die Tiefenberechnung an.",
    antwort: String.raw`<ul><li>Zwei Kameras mit bekanntem Abstand $B$</li><li>Beide Kameras beobachten dieselbe Szene.</li><li>Ein Objektpunkt erscheint an unterschiedlichen horizontalen Bildpositionen.</li><li>Die Verschiebung zwischen beiden Positionen heißt Disparität $d$.</li></ul>$$d = x_l - x_r, \qquad Z = \frac{f \cdot B}{d}$$ mit $f$ Brennweite und $B$ Kameraabstand. Großes $d$ → Objekt nahe, kleines $d$ → Objekt weit entfernt.`
  },
  {
    id: "k1-26", k: 1, typ: "aufzaehlen", folie: "F26",
    frage: "Nenne vier Eigenschaften einer Tiefenkarte und drei Angaben zu ihrer Darstellung.",
    hinweis: "Genau vier Eigenschaften und drei Angaben zur Darstellung nennen.",
    antwort: String.raw`Eigenschaften:<ul><li>keine Farbinformation</li><li>unabhängig von Beleuchtung</li><li>rauscharm im Nahbereich</li><li>Löcher an Kanten und Reflexionen</li></ul>Darstellung:<ul><li>Grauwert oder Farbe</li><li>nahe = hell/gelb, fern = dunkel/blau</li><li>16 Bit für hohe Auflösung</li></ul>`
  }
);
