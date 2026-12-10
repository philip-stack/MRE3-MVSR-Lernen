/* Automatisch erzeugt aus skript/k*.html mit node tools/build-merklisten.js. Nicht von Hand bearbeiten. */
window.MERKLISTEN = [
 {
  "id": "m1-beteiligte-teilgebiete",
  "k": 1,
  "titel": "Beteiligte Teilgebiete",
  "anzahl": 3,
  "folie": "F2–F8",
  "datei": "k1-einfuehrung.html",
  "anker": "nutshell",
  "items": [
   "Lokalisierung eines Roboters (PRO / PRO-Lab)",
   "Inverse Kinematik von Manipulatoren (Roboterkinematik)",
   "Computer Vision (Inhalt dieser LV)"
  ]
 },
 {
  "id": "m1-was-muessen-wir-machen-informationen-aus",
  "k": 1,
  "titel": "Was müssen wir machen? Informationen aus dem Bild extrahieren",
  "anzahl": 4,
  "folie": "F3",
  "datei": "k1-einfuehrung.html",
  "anker": "nutshell",
  "items": [
   "Form",
   "Farbe",
   "Merkmale",
   "Oberflächen"
  ]
 },
 {
  "id": "m1-ein-sensor-erkennt-noch-keine-objekte",
  "k": 1,
  "titel": "Ein Sensor erkennt noch keine Objekte",
  "anzahl": 4,
  "folie": "F4",
  "datei": "k1-einfuehrung.html",
  "anker": "schritt1",
  "items": [
   "Eine Kamera liefert Pixelwerte.",
   "Ein Tiefensensor liefert Tiefenwerte.",
   "Messwerte enthalten Rauschen und Fehler.",
   "Die Darstellung hängt vom Sensor und Farbraum ab."
  ]
 },
 {
  "id": "m1-in-der-lv-lernen-wir",
  "k": 1,
  "titel": "In der LV lernen wir",
  "anzahl": 5,
  "folie": "F4",
  "datei": "k1-einfuehrung.html",
  "anker": "schritt1",
  "items": [
   "Kameramodelle",
   "intrinsische und extrinsische Parameter",
   "RGB- und HSV-Darstellung",
   "Tiefenbilder und Tiefensensoren",
   "Eigenschaften digitaler Bilder"
  ]
 },
 {
  "id": "m1-rohdaten-sind-selten-direkt-nutzbar",
  "k": 1,
  "titel": "Rohdaten sind selten direkt nutzbar",
  "anzahl": 4,
  "folie": "F5",
  "datei": "k1-einfuehrung.html",
  "anker": "schritt2",
  "items": [
   "Bilder können verrauscht sein.",
   "Beleuchtung und Kontrast verändern die Messwerte.",
   "Objekte müssen vom Hintergrund getrennt werden.",
   "Relevante Strukturen müssen hervorgehoben werden."
  ]
 },
 {
  "id": "m1-welche-informationen-beschreiben-das-obj",
  "k": 1,
  "titel": "Welche Informationen beschreiben das Objekt?",
  "anzahl": 5,
  "folie": "F6",
  "datei": "k1-einfuehrung.html",
  "anker": "schritt3",
  "items": [
   "Kanten beschreiben starke Übergänge.",
   "Ecken markieren charakteristische Punkte.",
   "Konturen beschreiben Objektgrenzen.",
   "Regionen fassen ähnliche Pixel zusammen.",
   "Deskriptoren beschreiben lokale Bildbereiche."
  ]
 },
 {
  "id": "m1-merkmale-muessen-weiterverarbeitet-werde",
  "k": 1,
  "titel": "Merkmale müssen weiterverarbeitet werden",
  "anzahl": 5,
  "folie": "F7",
  "datei": "k1-einfuehrung.html",
  "anker": "merkmale-nutzen",
  "items": [
   "Merkmale beschreiben",
   "Merkmale vergleichen",
   "Übereinstimmungen finden",
   "Merkmale gruppieren",
   "Entscheidungen aus Merkmalen ableiten"
  ]
 },
 {
  "id": "m1-moegliche-ergebnisse",
  "k": 1,
  "titel": "Mögliche Ergebnisse",
  "anzahl": 4,
  "folie": "F7",
  "datei": "k1-einfuehrung.html",
  "anker": "merkmale-nutzen",
  "items": [
   "Objekt erkannt",
   "Objekt wiedergefunden",
   "Position bestimmt",
   "Bewegung geschätzt"
  ]
 },
 {
  "id": "m1-der-sensor-ccd-cmos",
  "k": 1,
  "titel": "Der Sensor (CCD/CMOS)",
  "anzahl": 3,
  "folie": "F10",
  "datei": "k1-einfuehrung.html",
  "anker": "photonen",
  "items": [
   "Jedes Pixel ist eine Photodiode.",
   "Photonen → Elektronen (photoelektrischer Effekt)",
   "Die Ladung wird gesammelt und gemessen."
  ]
 },
 {
  "id": "m1-was-kann-schiefgehen",
  "k": 1,
  "titel": "Was kann schiefgehen?",
  "anzahl": 3,
  "folie": "F10",
  "datei": "k1-einfuehrung.html",
  "anker": "photonen",
  "items": [
   "Dunkelstrom (thermische Elektronen) → Rauschen",
   "Quantisierung (A/D-Wandler, 8–16 Bit) → Diskretisierung",
   "Ungleichmäßige Beleuchtung → Schatten, Überbelichtung"
  ]
 },
 {
  "id": "m1-wichtige-begriffe-fuer-farbraeume",
  "k": 1,
  "titel": "Wichtige Begriffe für Farbräume",
  "anzahl": 3,
  "folie": "F16",
  "datei": "k1-einfuehrung.html",
  "anker": "farbraeume",
  "items": [
   "<strong>Gamut</strong> beschreibt den Bereich an darstellbaren Farben.",
   "<strong>Farbkanäle</strong> sind die Komponenten, die kombiniert werden, um eine Farbe darzustellen.",
   "<strong>Bit Depth</strong> beschreibt die Anzahl an Bits, die pro Farbkanal verwendet werden."
  ]
 },
 {
  "id": "m1-aufteilung-im-bayer-pattern",
  "k": 1,
  "titel": "Aufteilung im Bayer-Pattern",
  "anzahl": 3,
  "folie": "F18–F19",
  "datei": "k1-einfuehrung.html",
  "anker": "bayer",
  "items": [
   "Grün 50 %",
   "Rot 25 %",
   "Blau 25 %"
  ]
 },
 {
  "id": "m1-warum-mehr-gruen-menschliche-wahrnehmung",
  "k": 1,
  "titel": "Warum mehr Grün? Menschliche Wahrnehmung",
  "anzahl": 3,
  "folie": "F19",
  "datei": "k1-einfuehrung.html",
  "anker": "bayer",
  "items": [
   "Das menschliche Auge hat mehr Grün-Rezeptoren.",
   "Wir nehmen Helligkeit primär über Grün wahr.",
   "Mehr Grün ergibt eine höhere wahrgenommene Auflösung."
  ]
 },
 {
  "id": "m1-konsequenzen-des-demosaicing",
  "k": 1,
  "titel": "Konsequenzen des Demosaicing",
  "anzahl": 4,
  "folie": "F20",
  "datei": "k1-einfuehrung.html",
  "anker": "demosaicing",
  "items": [
   "Farbwerte sind berechnet, nicht gemessen.",
   "Rauschen wird über Nachbarn verteilt.",
   "Artefakte an Kanten sind möglich.",
   "Die Rauschcharakteristik ist pro Kanal unterschiedlich."
  ]
 },
 {
  "id": "m1-der-hsv-farbkegel",
  "k": 1,
  "titel": "Der HSV-Farbkegel",
  "anzahl": 3,
  "folie": "F22",
  "datei": "k1-einfuehrung.html",
  "anker": "hsv",
  "items": [
   "Achse: Value (Helligkeit)",
   "Winkel: Hue (Farbton)",
   "Radius: Saturation (Sättigung)"
  ]
 },
 {
  "id": "m1-funktionsprinzip",
  "k": 1,
  "titel": "Funktionsprinzip",
  "anzahl": 4,
  "folie": "F24",
  "datei": "k1-einfuehrung.html",
  "anker": "stereo",
  "items": [
   "Zwei Kameras mit bekanntem Abstand $B$",
   "Beide Kameras beobachten dieselbe Szene.",
   "Ein Objektpunkt erscheint an unterschiedlichen horizontalen Bildpositionen.",
   "Die Verschiebung zwischen beiden Positionen heißt Disparität $d$."
  ]
 },
 {
  "id": "m1-darstellung",
  "k": 1,
  "titel": "Darstellung",
  "anzahl": 3,
  "folie": "F26",
  "datei": "k1-einfuehrung.html",
  "anker": "tiefenkarte",
  "items": [
   "Grauwert oder Farbe",
   "nahe = hell/gelb, fern = dunkel/blau",
   "16 Bit für hohe Auflösung"
  ]
 },
 {
  "id": "m1-eigenschaften",
  "k": 1,
  "titel": "Eigenschaften",
  "anzahl": 4,
  "folie": "F26",
  "datei": "k1-einfuehrung.html",
  "anker": "tiefenkarte",
  "items": [
   "keine Farbinformation",
   "unabhängig von Beleuchtung",
   "rauscharm im Nahbereich",
   "Löcher an Kanten und Reflexionen"
  ]
 },
 {
  "id": "m2-typische-aufgaben",
  "k": 2,
  "titel": "Typische Aufgaben",
  "anzahl": 4,
  "folie": "F2–F4",
  "datei": "k2-bildverarbeitung.html",
  "anker": "warum",
  "items": [
   "Objekte erkennen und greifen",
   "Linien oder Markierungen folgen",
   "Hindernisse erkennen und ausweichen",
   "Landmarken für Navigation finden"
  ]
 },
 {
  "id": "m2-typische-features-fuer-die-robotik",
  "k": 2,
  "titel": "Typische Features für die Robotik",
  "anzahl": 4,
  "folie": "F2–F4",
  "datei": "k2-bildverarbeitung.html",
  "anker": "warum",
  "items": [
   "Helligkeitsmaxima (z. B. Reflektoren, Lampen)",
   "bestimmte Farbbereiche (z. B. farbige Marker)",
   "Kanten und Linien (z. B. Fahrbahnmarkierungen)",
   "glatte Regionen ohne Störung (für stabile Messung)"
  ]
 },
 {
  "id": "m2-realitaet",
  "k": 2,
  "titel": "Realität",
  "anzahl": 5,
  "folie": "F5",
  "datei": "k2-bildverarbeitung.html",
  "anker": "sensor",
  "items": [
   "thermisches Rauschen (zufällige Pixelwerte)",
   "Quantisierungsfehler (8 Bit, nur 256 Stufen)",
   "Bayer-Interpolation (Farben berechnet, nicht gemessen)",
   "unscharfe Kanten durch Bewegung oder Fokus",
   "Qualitätsverlust durch Abspeichern der Bilder in komprimierten Formaten"
  ]
 },
 {
  "id": "m2-prinzip",
  "k": 2,
  "titel": "Prinzip",
  "anzahl": 3,
  "folie": "F7",
  "datei": "k2-bildverarbeitung.html",
  "anker": "kompression",
  "items": [
   "Helligkeitsinformation (Luminanz) wird genauer gespeichert.",
   "Farbinformation (Chrominanz) wird stärker reduziert (Chroma-Subsampling).",
   "Feinheiten, die wir sowieso nicht wahrnehmen, werden verworfen."
  ]
 },
 {
  "id": "m2-grobes-prinzip-jpeg",
  "k": 2,
  "titel": "Grobes Prinzip JPEG",
  "anzahl": 5,
  "folie": "F7",
  "datei": "k2-bildverarbeitung.html",
  "anker": "kompression",
  "items": [
   "Bild in Blöcke zerlegen",
   "Frequenztransformation (DCT)",
   "Quantisierung (hohe Frequenzen stärker)",
   "Chroma-Subsampling",
   "Entropie-Codierung"
  ]
 },
 {
  "id": "m2-klassische-pipeline",
  "k": 2,
  "titel": "Klassische Pipeline",
  "anzahl": 3,
  "folie": "F10",
  "datei": "k2-bildverarbeitung.html",
  "anker": "ansaetze",
  "items": [
   "<strong>Kernels:</strong> lokale Filter zur Glättung, Schärfung und Kantenfindung",
   "<strong>Segmentierung:</strong> Farb- und Helligkeitsschwellen zur Regionenisolation",
   "<strong>Ergebnis:</strong> binäre Masken und Konturen für die Regelung"
  ]
 },
 {
  "id": "m2-was-die-umgebung-verraet",
  "k": 2,
  "titel": "Was die Umgebung verrät",
  "anzahl": 3,
  "folie": "F11",
  "datei": "k2-bildverarbeitung.html",
  "anker": "nachbarschaft",
  "items": [
   "Ist die Umgebung ähnlich? → Region",
   "Ändert sich die Umgebung stark? → Kante",
   "Gibt es eine Richtung? → Textur / Linie"
  ]
 },
 {
  "id": "m2-beispiele",
  "k": 2,
  "titel": "Beispiele",
  "anzahl": 4,
  "folie": "F18–F26",
  "datei": "k2-bildverarbeitung.html",
  "anker": "segmentierung",
  "items": [
   "Hintergrund oder Objekt",
   "Straße oder Umgebung",
   "Werkstück oder Förderband",
   "Pflanze oder Boden"
  ]
 },
 {
  "id": "m2-warum-segmentieren-wir",
  "k": 2,
  "titel": "Warum segmentieren wir?",
  "anzahl": 4,
  "folie": "F20",
  "datei": "k2-bildverarbeitung.html",
  "anker": "segmentierung",
  "items": [
   "Wo befindet sich das Werkstück?",
   "Welche Pixel gehören zu einer Fahrbahn?",
   "Wo befindet sich ein farbiger Marker?",
   "Welche Bereiche gehören zu einem Hindernis?"
  ]
 },
 {
  "id": "m2-wie-koennen-wir-segmentieren",
  "k": 2,
  "titel": "Wie können wir segmentieren?",
  "anzahl": 3,
  "folie": "F26",
  "datei": "k2-bildverarbeitung.html",
  "anker": "klass-det-seg",
  "items": [
   "<strong>Helligkeit:</strong> Ist ein Pixel heller oder dunkler als ein Schwellenwert?",
   "<strong>Farbe:</strong> Liegt die Farbe eines Pixels in einem bestimmten Bereich?",
   "<strong>Gelernte Features:</strong> Ein Modell lernt, welche Pixel zu einer Klasse gehören."
  ]
 },
 {
  "id": "m2-problem",
  "k": 2,
  "titel": "Problem",
  "anzahl": 3,
  "folie": "F34",
  "datei": "k2-bildverarbeitung.html",
  "anker": "grau-rgb",
  "items": [
   "Grau ist kein einzelner RGB-Wert.",
   "Helligkeit verändert alle drei Kanäle.",
   "Unsere Grenzwerte müssen passend gewählt werden."
  ]
 },
 {
  "id": "m2-gruende-beim-logo",
  "k": 2,
  "titel": "Gründe beim Logo",
  "anzahl": 5,
  "folie": "F35",
  "datei": "k2-bildverarbeitung.html",
  "anker": "funktioniert",
  "items": [
   "klar definierte Farben",
   "gleichmäßige Flächen",
   "keine Schatten",
   "keine Reflexionen",
   "keine Änderung der Beleuchtung"
  ]
 },
 {
  "id": "m2-vorwissen-ueber-technikum",
  "k": 2,
  "titel": "Vorwissen über TECHNIKUM",
  "anzahl": 3,
  "folie": "F43",
  "datei": "k2-bildverarbeitung.html",
  "anker": "regionen",
  "items": [
   "groß",
   "horizontal",
   "deutlich breiter als hoch"
  ]
 },
 {
  "id": "m2-die-pipeline-funktioniert-weil-wir-viel-",
  "k": 2,
  "titel": "Die Pipeline funktioniert, weil wir viel wissen",
  "anzahl": 5,
  "folie": "F44",
  "datei": "k2-bildverarbeitung.html",
  "anker": "grenzen",
  "items": [
   "Farbe des Objekts",
   "ungefähre Helligkeit",
   "Form",
   "Größe",
   "Seitenverhältnis"
  ]
 },
 {
  "id": "m2-schwieriger-wird-es-bei",
  "k": 2,
  "titel": "Schwieriger wird es bei",
  "anzahl": 5,
  "folie": "F44",
  "datei": "k2-bildverarbeitung.html",
  "anker": "grenzen",
  "items": [
   "wechselnder Beleuchtung",
   "Schatten und Reflexionen",
   "ähnlichen Farben",
   "komplexen Hintergründen",
   "stark variierenden Objekten"
  ]
 },
 {
  "id": "m3-gruende-fuer-kantenerkennung",
  "k": 3,
  "titel": "Gründe für Kantenerkennung",
  "anzahl": 3,
  "folie": "F3",
  "datei": "k3-merkmalerkennung.html",
  "anker": "kanten",
  "items": [
   "Sehr hoher Informationsgehalt in Bildern",
   "Reduzierung der Information nötig",
   "Annahme: Objektkanten sind relevant"
  ]
 },
 {
  "id": "m3-beispiel-pipeline",
  "k": 3,
  "titel": "Beispiel-Pipeline",
  "anzahl": 4,
  "folie": "F4",
  "datei": "k3-merkmalerkennung.html",
  "anker": "kanten",
  "items": [
   "Segmentierung",
   "Kantenerkennung",
   "Hough Circles",
   "Anschließend Greifpunkt berechnen"
  ]
 },
 {
  "id": "m3-uebersicht-und-vorgehensweise",
  "k": 3,
  "titel": "Übersicht und Vorgehensweise",
  "anzahl": 3,
  "folie": "F6",
  "datei": "k3-merkmalerkennung.html",
  "anker": "mathematik",
  "items": [
   "Berechnung Bildgradient",
   "Implementierung der Methodik und Sobel-Kantenerkennung",
   "Erweiterung Canny mit fünf Teilschritten: <ol> <li>Bildglättung</li> <li>Sobel</li> <li>Kantenrichtung und Kantenstärke</li> <li>Maxima finden (Non-Maximum Suppression)</li> <li>Kantenfilterung</li> </ol>"
  ]
 },
 {
  "id": "m3-drei-differenzen-auf-der-folie",
  "k": 3,
  "titel": "drei Differenzen auf der Folie",
  "anzahl": 3,
  "folie": "F8",
  "datei": "k3-merkmalerkennung.html",
  "anker": "differenzen",
  "items": [
   "$\\frac{\\partial f(x)}{\\partial x} = f(x) - f(x - 1)$",
   "$\\frac{\\partial f(x)}{\\partial x} = f(x) - f(x + 1)$",
   "$\\frac{\\partial f(x)}{\\partial x} = f(x + 1) - f(x - 1)$, die <strong>Central Difference</strong>"
  ]
 },
 {
  "id": "m3-ergebnis-sobel",
  "k": 3,
  "titel": "Ergebnis Sobel",
  "anzahl": 3,
  "folie": "F11",
  "datei": "k3-merkmalerkennung.html",
  "anker": "normalisieren",
  "items": [
   "Qualität nicht ausreichend",
   "Kanten nicht klar",
   "Verbesserung: Canny"
  ]
 },
 {
  "id": "m3-canny-als-erweiterung-von-sobel",
  "k": 3,
  "titel": "Canny als Erweiterung von Sobel",
  "anzahl": 4,
  "folie": "F12",
  "datei": "k3-merkmalerkennung.html",
  "anker": "canny",
  "items": [
   "Entrauschen mit Gaussian Kernel",
   "Sobel-Gradient und Berechnung von $\\theta$",
   "»Ausdünnen« der Kanten (Maxima finden)",
   "Kanten bewerten und thresholden"
  ]
 },
 {
  "id": "m3-zwei-schwellwerte",
  "k": 3,
  "titel": "zwei Schwellwerte",
  "anzahl": 2,
  "folie": "F15",
  "datei": "k3-merkmalerkennung.html",
  "anker": "hysterese",
  "items": [
   "Schwellwert 1: minimaler Gradientenwert (<strong>minVal</strong>)",
   "Schwellwert 2: minimal zu erreichender Gradientenwert (<strong>maxVal</strong>)"
  ]
 },
 {
  "id": "m3-annahmen",
  "k": 3,
  "titel": "Annahmen",
  "anzahl": 2,
  "folie": "F18",
  "datei": "k3-merkmalerkennung.html",
  "anker": "hough",
  "items": [
   "Die Kante am Objekt ist immer erkennbar.",
   "Simple Kantenmerkmale wie Kreise und Linien sind repräsentativ."
  ]
 },
 {
  "id": "m3-vorgehensweise",
  "k": 3,
  "titel": "Vorgehensweise",
  "anzahl": 4,
  "folie": "F21",
  "datei": "k3-merkmalerkennung.html",
  "anker": "hough-lines",
  "items": [
   "Arbeit im $\\theta$-$r$-Raum",
   "Für jeden Punkt Gleichung (2) für $\\theta_{\\min}$ bis $\\theta_{\\max}$ auswerten",
   "Überlappungen suchen",
   "Rücktransformation von Gleichung (2) in die hessesche Normalform"
  ]
 },
 {
  "id": "m3-applikation-befahrbare-flaeche-erkennen",
  "k": 3,
  "titel": "Applikation: befahrbare Fläche erkennen",
  "anzahl": 4,
  "folie": "F24",
  "datei": "k3-merkmalerkennung.html",
  "anker": "hough-lines",
  "items": [
   "Bildvorverarbeitung",
   "Kantenerkennung",
   "Hough Lines",
   "eventuell Linien filtern (Neigungswinkel der Linie)"
  ]
 },
 {
  "id": "m3-beispiel-der-folie-vorgehen",
  "k": 3,
  "titel": "Beispiel der Folie · Vorgehen",
  "anzahl": 4,
  "folie": "F26",
  "datei": "k3-merkmalerkennung.html",
  "anker": "hough-circles",
  "items": [
   "Gegeben: Koordinaten von 4 Punkten und Radius",
   "Für jeden Punkt Gleichung (3) lösen",
   "Sequenz an $b$ annehmen und $a$ berechnen",
   "Schnittpunkte suchen: gesuchter Mittelpunkt mit gegebenem Radius"
  ]
 },
 {
  "id": "m3-warum-von-kanten-zu-merkmalen",
  "k": 3,
  "titel": "Warum von Kanten zu Merkmalen?",
  "anzahl": 3,
  "folie": "F28",
  "datei": "k3-merkmalerkennung.html",
  "anker": "features",
  "items": [
   "Kanten und Segmentierungen sind zu wenig.",
   "Konturen und Konturmerkmale bzw. Eigenschaften sind zu wenig.",
   "Kanten sind nicht lokalisierbar, Ecken schon."
  ]
 },
 {
  "id": "m3-warum-kompliziertere-kantenmerkmale",
  "k": 3,
  "titel": "Warum kompliziertere Kantenmerkmale?",
  "anzahl": 3,
  "folie": "F32",
  "datei": "k3-merkmalerkennung.html",
  "anker": "template",
  "items": [
   "Es gibt immer ein Minimum, auch bei Abwesenheit des Objekts.",
   "Rotation und Translation der Kamera sind kritisch.",
   "Eine Momentaufnahme des Objekts ist zu wenig."
  ]
 },
 {
  "id": "m4-drei-faelle-beim-verschieben-des-fenster",
  "k": 4,
  "titel": "drei Fälle beim Verschieben des Fensters",
  "anzahl": 3,
  "folie": "F3–F4",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "harris",
  "items": [
   "<strong>»flat« region:</strong> keine Änderung in alle Richtungen",
   "<strong>»edge«:</strong> keine Änderung entlang der Kantenrichtung",
   "<strong>»corner«:</strong> deutliche Änderung in alle Richtungen"
  ]
 },
 {
  "id": "m4-methodik",
  "k": 4,
  "titel": "Methodik",
  "anzahl": 2,
  "folie": "F4",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "harris",
  "items": [
   "Partielle Ableitungen von Bildern",
   "Eigenwertanalysen und graphische Interpretation"
  ]
 },
 {
  "id": "m4-eigenwertzerlegung-von-m",
  "k": 4,
  "titel": "Eigenwertzerlegung von M",
  "anzahl": 3,
  "folie": "F8, F10",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "neu",
  "items": [
   "Einer groß, anderer klein: <strong>Kante</strong> ($\\lambda_1 \\gg \\lambda_2$ oder $\\lambda_2 \\gg \\lambda_1$)",
   "Beide klein: <strong>Fläche</strong>",
   "Beide groß: <strong>Ecke</strong> ($\\lambda_1 \\sim \\lambda_2$, $f$ steigt in alle Richtungen)"
  ]
 },
 {
  "id": "m4-harris-vorgehen",
  "k": 4,
  "titel": "Harris-Vorgehen",
  "anzahl": 3,
  "folie": "F11",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "vorgehen",
  "items": [
   "Eigenwerte im Suchfenster $W$ auf jeder möglichen Bildposition berechnen",
   "Eigenwerte analysieren",
   "Eigenwerte thresholden"
  ]
 },
 {
  "id": "m4-vorgehen-objekterkennung",
  "k": 4,
  "titel": "Vorgehen Objekterkennung",
  "anzahl": 3,
  "folie": "F15",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "deskriptoren",
  "items": [
   "Features am Objekt finden (z. B. Harris)",
   "Deskriptoren dort extrahieren",
   "Deskriptoren im neuen Bild suchen"
  ]
 },
 {
  "id": "m4-eigenschaften-von-sift",
  "k": 4,
  "titel": "Eigenschaften von SIFT",
  "anzahl": 3,
  "folie": "F16",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "sift",
  "items": [
   "Erweiterung von auf Ecken basierten Features",
   "Robust gegen Verdrehung (wie Harris)",
   "Robust gegen Skalierung"
  ]
 },
 {
  "id": "m4-sift-ist",
  "k": 4,
  "titel": "SIFT ist",
  "anzahl": 3,
  "folie": "F16",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "sift",
  "items": [
   "ein Konzept zur Merkmalsextraktion (Features)",
   "ein Konzept zur Berechnung von Deskriptoren",
   "kombinierbar: Harris + SIFT-Deskriptor"
  ]
 },
 {
  "id": "m4-prinzipielle-idee",
  "k": 4,
  "titel": "Prinzipielle Idee",
  "anzahl": 2,
  "folie": "F18",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "pyramide",
  "items": [
   "<strong>Skalierung:</strong> »Simulation« für ein Objekt, das näher oder weiter weg ist",
   "<strong>Glätten</strong> mit Gaussian Kernel: kleine Änderungen am Objekt werden entfernt"
  ]
 },
 {
  "id": "m4-extrema-suchen",
  "k": 4,
  "titel": "Extrema suchen",
  "anzahl": 3,
  "folie": "F20",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "pyramide",
  "items": [
   "Suchen im Bild und in den Nachbarn",
   "Anzahl der Bilder wird kleiner: äußere Nachbarn fallen weg",
   "Schwellwerte verhindern Rauschen"
  ]
 },
 {
  "id": "m4-nutzen-zur-objekterkennung",
  "k": 4,
  "titel": "Nutzen zur Objekterkennung",
  "anzahl": 2,
  "folie": "F26",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "objekterkennung",
  "items": [
   "<strong>»Lernen«:</strong> SIFT-Deskriptoren auf einem Testbild extrahieren",
   "<strong>Detektieren:</strong> gleiche SIFT-Merkmale auf neuem Bild suchen"
  ]
 },
 {
  "id": "m4-matching",
  "k": 4,
  "titel": "Matching",
  "anzahl": 2,
  "folie": "F28",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "objekterkennung",
  "items": [
   "ED für jeden erlernten Deskriptor zu jedem gefundenen berechnen",
   "Kürzeste Distanz ist Match (Schwellwerte möglich)"
  ]
 },
 {
  "id": "m4-achtung",
  "k": 4,
  "titel": "Achtung",
  "anzahl": 3,
  "folie": "F28",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "objekterkennung",
  "items": [
   "ED ist nur begrenzt aussagekräftig.",
   "Sind die Ecken wirklich gut gewählt?",
   "3D-Bewegungen sind problematisch."
  ]
 },
 {
  "id": "m4-objekte-sind-haeufig-sehr-komplex",
  "k": 4,
  "titel": "Objekte sind häufig sehr komplex",
  "anzahl": 3,
  "folie": "F31",
  "datei": "k4-merkmalverarbeitung.html",
  "anker": "grenzen",
  "items": [
   "Outdoor: Lichtfall, Schatten etc.",
   "Rotationen und mehrdeutige Kanten",
   "Zusammenhänge zwischen Kanten"
  ]
 },
 {
  "id": "m5-intuition-der-projektionsableitung",
  "k": 5,
  "titel": "Intuition der Projektionsableitung",
  "anzahl": 3,
  "folie": "F15–F16",
  "datei": "k5-pose-estimation.html",
  "anker": "jpi",
  "items": [
   "Änderung in $X$ bewegt den Punkt horizontal im Bild.",
   "Änderung in $Y$ bewegt den Punkt vertikal im Bild.",
   "Änderung in $Z$ verändert die perspektivische Skalierung."
  ]
 },
 {
  "id": "m5-ablauf-iteratives-pnp",
  "k": 5,
  "titel": "Ablauf · iteratives PnP",
  "anzahl": 6,
  "folie": "F23",
  "datei": "k5-pose-estimation.html",
  "anker": "ablauf",
  "items": [
   "3D-Punkte mit aktueller Pose transformieren",
   "Punkte in das Bild projizieren",
   "Reprojektionsfehler berechnen",
   "Jacobian berechnen",
   "LM-Update bestimmen",
   "Pose aktualisieren"
  ]
 },
 {
  "id": "m5-typische-ursachen-fuer-outlier",
  "k": 5,
  "titel": "Typische Ursachen für Outlier",
  "anzahl": 3,
  "folie": "F26",
  "datei": "k5-pose-estimation.html",
  "anker": "warum-robust",
  "items": [
   "ähnliche, symmetrische oder texturarme Bildstrukturen",
   "Verdeckungen und unvollständig sichtbare Objekte",
   "Rauschen, Bewegungsunschärfe und ungenaue Feature-Lokalisierung"
  ]
 },
 {
  "id": "m5-ransac-fuer-die-pose-schaetzung",
  "k": 5,
  "titel": "RANSAC für die Pose-Schätzung",
  "anzahl": 5,
  "folie": "F27",
  "datei": "k5-pose-estimation.html",
  "anker": "ransac",
  "items": [
   "Zufällige Auswahl einer kleinen Teilmenge der 2D–3D-Korrespondenzen.",
   "Berechnung einer Pose-Hypothese $(\\mathbf R, \\mathbf t)$ mit einem PnP-Verfahren.",
   "Projektion aller bekannten 3D-Punkte mit dieser Pose in das Bild.",
   "Vergleich der projizierten Punkte mit den gemessenen Bildpunkten.",
   "Korrespondenzen mit kleinem Reprojektionsfehler werden als Inlier gewertet."
  ]
 },
 {
  "id": "m5-wichtige-ransac-parameter",
  "k": 5,
  "titel": "Wichtige RANSAC-Parameter",
  "anzahl": 4,
  "folie": "F29",
  "datei": "k5-pose-estimation.html",
  "anker": "ransac-opencv",
  "items": [
   "<code>iterationsCount</code> Anzahl getesteter Hypothesen",
   "<code>reprojectionError</code> maximaler Fehler eines Inliers",
   "<code>confidence</code> gewünschte Zuverlässigkeit",
   "<code>inliers</code> unterstützende Korrespondenzen"
  ]
 },
 {
  "id": "m5-sinnvolle-qualitaetsmerkmale",
  "k": 5,
  "titel": "Sinnvolle Qualitätsmerkmale",
  "anzahl": 4,
  "folie": "F31",
  "datei": "k5-pose-estimation.html",
  "anker": "guete",
  "items": [
   "<strong>Anzahl der Inlier</strong>",
   "<strong>Inlier-Anteil</strong>",
   "<strong>mittlerer Reprojektionsfehler</strong>",
   "geometrische Plausibilität der resultierenden Pose"
  ]
 },
 {
  "id": "m5-grundidee",
  "k": 5,
  "titel": "Grundidee",
  "anzahl": 4,
  "folie": "F33",
  "datei": "k5-pose-estimation.html",
  "anker": "icp-idee",
  "items": [
   "Finde zu jedem Punkt den nächsten Punkt in der Zielpunktwolke.",
   "Schätze die Transformation zwischen diesen Punktpaaren.",
   "Wende die Transformation auf die bewegte Punktwolke an.",
   "Wiederhole den Vorgang."
  ]
 },
 {
  "id": "m5-begruendung",
  "k": 5,
  "titel": "Begründung",
  "anzahl": 3,
  "folie": "F35",
  "datei": "k5-pose-estimation.html",
  "anker": "icp-iterativ",
  "items": [
   "Die richtigen Korrespondenzen sind am Anfang unbekannt.",
   "Mit einer schlechten Startpose sind die nächsten Nachbarn oft noch ungenau.",
   "Nach jeder Verbesserung der Pose werden die Zuordnungen besser."
  ]
 },
 {
  "id": "m5-ablauf-icp",
  "k": 5,
  "titel": "Ablauf · ICP",
  "anzahl": 6,
  "folie": "F38",
  "datei": "k5-pose-estimation.html",
  "anker": "icp-ablauf",
  "items": [
   "Initiale Pose wählen",
   "Punkte transformieren",
   "nächste Nachbarn suchen",
   "Fehlerfunktion aufstellen",
   "beste Transformation bestimmen",
   "Abbruch bei kleiner Änderung"
  ]
 },
 {
  "id": "m5-typische-verbesserungen",
  "k": 5,
  "titel": "Typische Verbesserungen",
  "anzahl": 4,
  "folie": "F39",
  "datei": "k5-pose-estimation.html",
  "anker": "icp-grenzen",
  "items": [
   "Distanzschwelle für Korrespondenzen",
   "robuste Fehlerfunktionen",
   "Downsampling",
   "Normaleninformation"
  ]
 },
 {
  "id": "m5-was-kann-gelernt-werden",
  "k": 5,
  "titel": "Was kann gelernt werden?",
  "anzahl": 5,
  "folie": "F41–F43",
  "datei": "k5-pose-estimation.html",
  "anker": "gelernt",
  "items": [
   "gelernte Merkmale und Deskriptoren",
   "gelernte 2D–3D-Korrespondenzen",
   "direkte Vorhersage von Rotation und Translation",
   "Erzeugung und Bewertung mehrerer Pose-Hypothesen",
   "Verfeinerung einer initialen Pose"
  ]
 },
 {
  "id": "m5-haeufige-annahmen",
  "k": 5,
  "titel": "Häufige Annahmen",
  "anzahl": 3,
  "folie": "F42",
  "datei": "k5-pose-estimation.html",
  "anker": "instanz",
  "items": [
   "CAD-Modell oder 3D-Modell ist bekannt",
   "Objektinstanz ist definiert",
   "Objektregion im Bild ist bekannt oder wird detektiert"
  ]
 },
 {
  "id": "m5-render-and-compare",
  "k": 5,
  "titel": "Render-and-Compare",
  "anzahl": 3,
  "folie": "F42",
  "datei": "k5-pose-estimation.html",
  "anker": "instanz",
  "items": [
   "synthetische Ansichten des Objekts erzeugen",
   "mit realem Kamerabild vergleichen",
   "Pose-Hypothese verfeinern"
  ]
 },
 {
  "id": "m5-merkmale-von-foundation-modellen-fuer-po",
  "k": 5,
  "titel": "Merkmale von Foundation-Modellen für Pose",
  "anzahl": 3,
  "folie": "F45",
  "datei": "k5-pose-estimation.html",
  "anker": "fm-idee",
  "items": [
   "Ziel: Anwendung auf neue Objekte ohne objektspezifisches Training",
   "Nutzung von CAD-Modellen oder Referenzansichten",
   "Kombination aus Hypothesengenerierung, Bewertung und Tracking"
  ]
 },
 {
  "id": "m5-robotik-benoetigt-pose-schaetzung-fuer",
  "k": 5,
  "titel": "Robotik benötigt Pose-Schätzung für",
  "anzahl": 5,
  "folie": "F47",
  "datei": "k5-pose-estimation.html",
  "anker": "fp-robotik",
  "items": [
   "Greifen",
   "Fügen",
   "Sortieren",
   "visuelle Kontrolle",
   "Tracking während der Bewegung"
  ]
 },
 {
  "id": "m6-bis-jetzt",
  "k": 6,
  "titel": "Bis jetzt",
  "anzahl": 2,
  "folie": "F4",
  "datei": "k6-machine-learning.html",
  "anker": "bisher",
  "items": [
   "Manuelle Festlegung von statistischen Merkmalen",
   "Handmodellierte Funktionsabhängigkeiten (z. B. Harris(Bild) = Kante)"
  ]
 },
 {
  "id": "m6-kriterien-der-unterscheidung",
  "k": 6,
  "titel": "Kriterien der Unterscheidung",
  "anzahl": 3,
  "folie": "F6–F9",
  "datei": "k6-machine-learning.html",
  "anker": "lernarten",
  "items": [
   "Level an Überwachung → Verfügbarkeit von Beschriftungen",
   "Verlässlichkeit der Trainingsdaten (Widersprüche)",
   "Resultat → Stärken und Schwächen der resultierenden Modelle"
  ]
 },
 {
  "id": "m6-ziel-und-anforderungen-an",
  "k": 6,
  "titel": "Ziel und Anforderungen an $f$",
  "anzahl": 2,
  "folie": "F12–F14",
  "datei": "k6-machine-learning.html",
  "anker": "regression",
  "items": [
   "<strong>Flexibilität:</strong> $f$ passt sich an $X$ an, um $y$ zu erzeugen. Dazu werden die Parameter der Funktion geändert.",
   "<strong>Generalisierung:</strong> $f$ soll das Problem lösen und nicht nur auf $X$ anwendbar sein. Neue, noch nicht gesehene Beispiele sollen auch richtig erkannt werden."
  ]
 },
 {
  "id": "m6-anwendung-in-robotik-und-bildverarbeitun",
  "k": 6,
  "titel": "Anwendung in Robotik und Bildverarbeitung",
  "anzahl": 2,
  "folie": "F22",
  "datei": "k6-machine-learning.html",
  "anker": "ohne-gt",
  "items": [
   "<strong>Clustering:</strong> Zuordnung von Messdaten in Gruppen (Cluster). Die Daten werden auf eine Integer-Clusterzuordnung reduziert.",
   "<strong>Gelernte Merkmale:</strong> Hauptkomponentenanalyse (Principal Component Analysis). Dimensionsreduktion von Daten, Achtung Informationsverlust."
  ]
 },
 {
  "id": "m6-eigenschaften-von-clustern",
  "k": 6,
  "titel": "Eigenschaften von Clustern",
  "anzahl": 3,
  "folie": "F23–F25",
  "datei": "k6-machine-learning.html",
  "anker": "clustering",
  "items": [
   "Datenpunkte innerhalb eines Clusters sollen sich ähnlich sein.",
   "Datenpunkte aus verschiedenen Clustern sollen sich möglichst unterscheiden.",
   "Die Cluster sind vorher nicht bekannt."
  ]
 },
 {
  "id": "m6-ablauf-k-means",
  "k": 6,
  "titel": "Ablauf · k-Means",
  "anzahl": 5,
  "folie": "F28–F29",
  "datei": "k6-machine-learning.html",
  "anker": "kmeans",
  "items": [
   "Wähle die Anzahl der Cluster $k$.",
   "Initialisiere $k$ Clusterzentren.",
   "Ordne jeden Datenpunkt dem nächsten Zentrum zu.",
   "Berechne für jedes Cluster ein neues Zentrum.",
   "Wiederhole die Schritte 3 und 4, bis sich die Zuordnung kaum noch ändert."
  ]
 },
 {
  "id": "m6-pca-in-der-praxis",
  "k": 6,
  "titel": "PCA in der Praxis",
  "anzahl": 3,
  "folie": "F31–F38",
  "datei": "k6-machine-learning.html",
  "anker": "pca",
  "items": [
   "Sie lernt eine lineare Projektion aus den Trainingsdaten (Unsupervised Learning).",
   "Die Hauptkomponenten liegen entlang maximaler Varianz.",
   "Die Projektion ist auf neue Samples anwendbar."
  ]
 },
 {
  "id": "m6-anwendungen-der-pca",
  "k": 6,
  "titel": "Anwendungen der PCA",
  "anzahl": 4,
  "folie": "F38",
  "datei": "k6-machine-learning.html",
  "anker": "anwendungen-pca",
  "items": [
   "<strong>Dimensionsreduktion hochdimensionaler Daten:</strong> weniger Merkmale → geringerer Speicher- und Rechenaufwand",
   "<strong>Visualisierung:</strong> Projektion hochdimensionaler Merkmale auf 2 oder 3 Dimensionen, z. B. Visualisierung gelernter Bildmerkmale",
   "<strong>Vorverarbeitung für Machine Learning:</strong> Dekorrelation von Merkmalen, Reduktion redundanter oder schwach variierender Dimensionen → Feature Extraction",
   "<strong>Kompression und Rauschreduktion:</strong> Rekonstruktion nur aus den wichtigsten Hauptkomponenten → kleine bzw. für den Task irrelevante Varianzanteile werden verworfen"
  ]
 },
 {
  "id": "m7-probleme-der-einmaligen-messung",
  "k": 7,
  "titel": "Probleme der einmaligen Messung",
  "anzahl": 6,
  "folie": "F4",
  "datei": "k7-visual-servoing.html",
  "anker": "einmalig",
  "items": [
   "Kalibrierfehler",
   "ungenaue Pose-Schätzung",
   "Positioniergenauigkeit des Roboters",
   "Modellabweichungen",
   "Bewegung des Objekts",
   "externe Störungen"
  ]
 },
 {
  "id": "m7-ablauf",
  "k": 7,
  "titel": "Ablauf",
  "anzahl": 5,
  "folie": "F5",
  "datei": "k7-visual-servoing.html",
  "anker": "grundidee",
  "items": [
   "Die Kamera beobachtet den Roboter bzw. das Objekt kontinuierlich.",
   "Aus dem aktuellen Kamerabild wird ein visueller Zustand bestimmt.",
   "Dieser wird mit einem gewünschten visuellen Zustand verglichen.",
   "Der resultierende Fehler bestimmt die nächste Roboterbewegung.",
   "Nach der Bewegung wird erneut gemessen."
  ]
 },
 {
  "id": "m7-groessen-im-vs-regelkreis",
  "k": 7,
  "titel": "Größen im VS-Regelkreis",
  "anzahl": 4,
  "folie": "F7",
  "datei": "k7-visual-servoing.html",
  "anker": "vs-regelkreis",
  "items": [
   "Führungsgröße: gewünschte visuelle Merkmale $\\mathbf s^*$",
   "Regelgröße: aktuelle visuelle Merkmale $\\mathbf s(t)$",
   "Regelfehler: $\\mathbf e(t) = \\mathbf s(t) - \\mathbf s^*$",
   "Stellgröße: gewünschte Kamerageschwindigkeit $\\mathbf v_c$"
  ]
 },
 {
  "id": "m7-moegliche-visuelle-merkmale",
  "k": 7,
  "titel": "mögliche visuelle Merkmale",
  "anzahl": 5,
  "folie": "F8",
  "datei": "k7-visual-servoing.html",
  "anker": "zustand",
  "items": [
   "Bildpunkte $\\mathbf s = (x_1\\ y_1\\ x_2\\ y_2\\ \\dots)^T$",
   "Linien, Konturen oder Flächen",
   "Objektpose",
   "Bildintensitäten",
   "gelernte visuelle Features"
  ]
 },
 {
  "id": "m7-ursachen-des-optischen-flusses",
  "k": 7,
  "titel": "Ursachen des optischen Flusses",
  "anzahl": 3,
  "folie": "F10–F12",
  "datei": "k7-visual-servoing.html",
  "anker": "fluss",
  "items": [
   "Translation der Kamera",
   "Rotation der Kamera",
   "Bewegung des beobachteten Objekts"
  ]
 },
 {
  "id": "m7-eigenschaften-von",
  "k": 7,
  "titel": "Eigenschaften von $\\mathbf L_p$",
  "anzahl": 4,
  "folie": "F16–F17",
  "datei": "k7-visual-servoing.html",
  "anker": "punkt",
  "items": [
   "Eine Kamerabewegung hat sechs Freiheitsgrade.",
   "Ein Bildpunkt liefert zwei Messgrößen, $x$ und $y$. Deshalb hat $\\mathbf L_p$ die Dimension $2\\times 6$.",
   "Die translatorischen Terme hängen teilweise von der Tiefe $Z$ ab.",
   "Die rotatorischen Terme lassen sich direkt aus den Bildkoordinaten bestimmen."
  ]
 },
 {
  "id": "m7-warum-gelernte-methoden",
  "k": 7,
  "titel": "Warum gelernte Methoden?",
  "anzahl": 4,
  "folie": "F27–F30",
  "datei": "k7-visual-servoing.html",
  "anker": "gelernt",
  "items": [
   "Klassisches Visual Servoing benötigt geeignete Merkmale.",
   "Merkmale können bei Beleuchtungsänderungen, Verdeckungen oder Texturarmut instabil sein.",
   "Der Image Jacobian kann schwer exakt zu modellieren sein.",
   "Gelernte Methoden können Teile der Pipeline ersetzen oder unterstützen."
  ]
 },
 {
  "id": "m7-was-kann-gelernt-werden",
  "k": 7,
  "titel": "Was kann gelernt werden?",
  "anzahl": 5,
  "folie": "F27–F30",
  "datei": "k7-visual-servoing.html",
  "anker": "gelernt",
  "items": [
   "robuste visuelle Merkmale",
   "Korrespondenzen zwischen aktueller und gewünschter Ansicht",
   "visueller Fehler in einem latenten Raum",
   "Image Jacobian oder Bewegungsmodell",
   "direkte Abbildung von Bildpaaren auf Roboterbewegungen: (aktuelles Bild, Zielbild) → Regelkommando"
  ]
 },
 {
  "id": "m8-aufteilung-des-datensatzes",
  "k": 8,
  "titel": "Aufteilung des Datensatzes",
  "anzahl": 3,
  "folie": "F6",
  "datei": "k8-deep-learning.html",
  "anker": "validierung",
  "items": [
   "<strong>Trainingsset:</strong> wird genutzt, um die Parameter des Klassifizierungsmodells anzupassen.",
   "<strong>Validierungsset:</strong> unabhängig vom Trainingsset, wird verwendet, um eventuelle Hyperparameter anzupassen.",
   "<strong>Testset:</strong> unabhängig von Trainings- und Validierungsset. Hier wird die Performance des Modells getestet."
  ]
 },
 {
  "id": "m8-ziel-lernen-aus-messdaten-bzw-rohdaten",
  "k": 8,
  "titel": "Ziel: Lernen aus Messdaten bzw. Rohdaten",
  "anzahl": 3,
  "folie": "F10",
  "datei": "k8-deep-learning.html",
  "anker": "definition",
  "items": [
   "Extrahierung von Deskriptoren",
   "Feature Matching",
   "Generierung von Roboter-Stellgrößen"
  ]
 },
 {
  "id": "m8-darstellbarkeit-der-fehlerfunktion",
  "k": 8,
  "titel": "Darstellbarkeit der Fehlerfunktion",
  "anzahl": 3,
  "folie": "F11–F12",
  "datei": "k8-deep-learning.html",
  "anker": "loss",
  "items": [
   "1 Modellparameter → Linie",
   "2 Modellparameter → Ebene",
   "≥ 3 Modellparameter → nicht mehr geometrisch darstellbar"
  ]
 },
 {
  "id": "m8-vorgehen",
  "k": 8,
  "titel": "Vorgehen",
  "anzahl": 3,
  "folie": "F13–F14",
  "datei": "k8-deep-learning.html",
  "anker": "gd",
  "items": [
   "Partielle Ableitung der Fehlerfunktion nach jedem Modellparameter (= Gradient)",
   "Aktualisierung jedes Modellparameters in Richtung des geringsten Fehlers",
   "Anpassung in sehr kleinen Schritten (= Lernrate, Learning Rate $\\eta$)"
  ]
 },
 {
  "id": "m8-aufbau-in-neuronen-und-schichten",
  "k": 8,
  "titel": "Aufbau in Neuronen und Schichten",
  "anzahl": 3,
  "folie": "F15–F16",
  "datei": "k8-deep-learning.html",
  "anker": "mlp",
  "items": [
   "Eingabeschicht",
   "versteckte Schicht(en)",
   "Ausgabeschicht"
  ]
 },
 {
  "id": "m8-probleme-von-mlps",
  "k": 8,
  "titel": "Probleme von MLPs",
  "anzahl": 3,
  "folie": "F17",
  "datei": "k8-deep-learning.html",
  "anker": "familien",
  "items": [
   "limitierte Skalierbarkeit",
   "Lokalität der Daten",
   "Informationserhaltung durch das Modell"
  ]
 },
 {
  "id": "m8-probleme-des-flattenings",
  "k": 8,
  "titel": "Probleme des Flattenings",
  "anzahl": 3,
  "folie": "F18",
  "datei": "k8-deep-learning.html",
  "anker": "flatten",
  "items": [
   "Die Nachbarschaft im Bild geht verloren.",
   "Benachbarte Pixel werden als beliebige Dimensionen behandelt.",
   "Die Parameterzahl der Eingangsschicht skaliert mit der Bildauflösung."
  ]
 },
 {
  "id": "m8-merkmale-eines-cnn",
  "k": 8,
  "titel": "Merkmale eines CNN",
  "anzahl": 2,
  "folie": "F19–F20",
  "datei": "k8-deep-learning.html",
  "anker": "cnn",
  "items": [
   "lokale rezeptive Felder + geteilte Gewichte",
   "voll vernetztes MLP am Ende für die Voraussage"
  ]
 },
 {
  "id": "m8-eigenschaften",
  "k": 8,
  "titel": "Eigenschaften",
  "anzahl": 3,
  "folie": "F21",
  "datei": "k8-deep-learning.html",
  "anker": "transformer",
  "items": [
   "globale Abhängigkeiten in einer Schicht",
   "parallelisierbar (kein sequentieller RNN-Schritt)",
   "Multi-Head: mehrere Attention-Heads parallel"
  ]
 },
 {
  "id": "m8-vom-bild-zur-token-sequenz",
  "k": 8,
  "titel": "Vom Bild zur Token-Sequenz",
  "anzahl": 3,
  "folie": "F22–F23",
  "datei": "k8-deep-learning.html",
  "anker": "vit",
  "items": [
   "Das Eingangsbild wird in <strong>nicht überlappende Patches</strong> (Bildschnipsel) zerschnitten, z. B. $16 \\times 16$.",
   "Jeder Patch wird <strong>geflattet und linear projiziert</strong> → Patch-Token.",
   "<strong>Lernbare Positional Embeddings</strong> geben Reihenfolge bzw. Lage an."
  ]
 },
 {
  "id": "m8-aufbau-in-drei-bausteinen",
  "k": 8,
  "titel": "Aufbau in drei Bausteinen",
  "anzahl": 3,
  "folie": "F26",
  "datei": "k8-deep-learning.html",
  "anker": "vla-einfuehrung",
  "items": [
   "<strong>LLM</strong> = Sprachverständnis durch Next-Token-Prediction",
   "<strong>VLM</strong> = LLM + Vision-Encoder (gemeinsamer Einbettungsraum)",
   "<strong>VLA</strong> = VLM + Action Head bzw. Policy → Stellgrößen"
  ]
 },
 {
  "id": "m8-0-7-open-world-generalisierung",
  "k": 8,
  "titel": "π0.7: Open-World-Generalisierung",
  "anzahl": 3,
  "folie": "F31",
  "datei": "k8-deep-learning.html",
  "anker": "pi07",
  "items": [
   "sprachliche Zerlegung in semantische Teilaufgaben",
   "Co-Training mit Roboter- und Webdaten",
   "Haushaltsaufgaben in unbekannten Umgebungen"
  ]
 },
 {
  "id": "m8-vorteile",
  "k": 8,
  "titel": "Vorteile",
  "anzahl": 2,
  "folie": "F32",
  "datei": "k8-deep-learning.html",
  "anker": "so-what-vla",
  "items": [
   "Aufgabenstellung in natürlicher Sprache, Multi-Task, LLM-Prior",
   "eine Policy statt vieler händisch modellierter Servos"
  ]
 },
 {
  "id": "m8-nachteile-und-risiken",
  "k": 8,
  "titel": "Nachteile und Risiken",
  "anzahl": 2,
  "folie": "F32",
  "datei": "k8-deep-learning.html",
  "anker": "so-what-vla",
  "items": [
   "datenhungrig, Umgang mit Domain Shift (!), Verifizierung und Sicherheit",
   "keine geometrischen Stabilitätsgarantien wie z. B. beim klassischen Visual Servoing"
  ]
 }
];
