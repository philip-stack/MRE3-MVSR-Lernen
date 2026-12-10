/* Fragen zu Kapitel 7, Visual Servoing. Antworten sind HTML, Formeln in $…$ bzw. $$…$$. */
window.FRAGEN = window.FRAGEN || [];
window.FRAGEN.push(
  {
    id: "k7-01", k: 7, typ: "aufzaehlen", folie: "F4",
    frage: "Warum reicht eine einmalige Pose-Schätzung für das Greifen nicht aus? Nenne vier Gründe.",
    hinweis: "Genau vier nennen. Bei mehr Angaben zählen die schlechtesten.",
    antwort: String.raw`Mögliche Gründe laut Folie (vier davon):
<ul><li>Kalibrierfehler</li><li>ungenaue Pose-Schätzung</li><li>Positioniergenauigkeit des Roboters</li><li>Modellabweichungen</li><li>Bewegung des Objekts</li><li>externe Störungen</li></ul>
Visual Servoing schließt den Kreis über die Kamera und gleicht diese Fehler aus.`
  },
  {
    id: "k7-02", k: 7, typ: "erklaeren", folie: "F5",
    frage: "Beschreibe die Grundidee von Visual Servoing.",
    antwort: String.raw`Die Kamera ist ein Sensor im geschlossenen Regelkreis. Sie beobachtet Roboter bzw. Objekt kontinuierlich. Aus dem aktuellen Bild wird ein visueller Zustand bestimmt und mit dem gewünschten verglichen. Der Fehler bestimmt die nächste Roboterbewegung. Danach wird erneut gemessen: <strong>Messen → Fehler bestimmen → Bewegen → erneut messen</strong>.`
  },
  {
    id: "k7-03", k: 7, typ: "vergleich", folie: "F6",
    frage: "Ordne die Begriffe des Standardregelkreises den Größen beim Visual Servoing zu: Führungsgröße, Regelfehler, Stellgröße, Strecke, Regelgröße, Rückführung.",
    antwort: String.raw`<table><tr><td>Führungsgröße</td><td>gewünschter visueller Zustand $\mathbf s^*$</td></tr><tr><td>Regelfehler</td><td>visueller Fehler $\mathbf e$</td></tr><tr><td>Stellgröße</td><td>Kamerageschwindigkeit $\mathbf v_c$</td></tr><tr><td>Strecke</td><td>Roboter + Kamera + Szene</td></tr><tr><td>Regelgröße</td><td>aktueller visueller Zustand $\mathbf s(t)$</td></tr><tr><td>Rückführung</td><td>Kamerabild</td></tr></table>Der Regler ist der Visual-Servoing-Regler.`
  },
  {
    id: "k7-04", k: 7, typ: "aufzaehlen", folie: "F8",
    frage: "Was kann ein visueller Zustand $\\mathbf s$ sein? Nenne drei Möglichkeiten.",
    hinweis: "Genau drei nennen.",
    antwort: String.raw`Drei aus: Bildpunkte $\mathbf s = (x_1\ y_1\ x_2\ y_2 \dots)^T$, Linien/Konturen/Flächen, Objektpose, Bildintensitäten, gelernte visuelle Features. Die Wahl von $\mathbf s$ bestimmt wesentlich die Struktur des Verfahrens.`
  },
  {
    id: "k7-05", k: 7, typ: "definition", folie: "F10–F11",
    frage: "Was ist optischer Fluss und wodurch entsteht er?",
    antwort: String.raw`Optischer Fluss ist die Bewegung der Bildpunkte, $\dot{\mathbf s} = (\dot x,\ \dot y)^T$. Er entsteht durch Translation der Kamera, Rotation der Kamera oder Bewegung des Objekts. Beim Visual Servoing nimmt man zunächst eine statische Szene an. Dann entsteht der Fluss allein aus der Kamerabewegung.`
  },
  {
    id: "k7-06", k: 7, typ: "definition", folie: "F14",
    frage: "Was beschreibt die Image Jacobian (Interaction Matrix)? Gib die Grundgleichung an.",
    antwort: String.raw`Sie beschreibt lokal den Zusammenhang zwischen Kamerabewegung und Änderung der visuellen Merkmale: $$\dot{\mathbf s} = \mathbf L_s\,\mathbf v_c$$ mit $\dot{\mathbf s}$ Änderung der Merkmale, $\mathbf L_s$ Interaction Matrix und $\mathbf v_c = (v_x\ v_y\ v_z\ \omega_x\ \omega_y\ \omega_z)^T$ Kamerageschwindigkeit.`
  },
  {
    id: "k7-07", k: 7, typ: "erklaeren", folie: "F15",
    frage: "Gib die lokale Strecke $\\mathbf G_S(s)$ im Laplace-Bereich an und deute ihre beiden Faktoren.",
    antwort: String.raw`$$\mathbf G_S(s) = \frac{1}{s}\,\mathbf L_s$$ $\mathbf L_s$ bildet die Kamerabewegung in den Bildraum ab. $\frac{1}{s}$ ist ein Integrator, er integriert die Merkmalsgeschwindigkeit zur Merkmalsposition. Voraussetzung ist eine lokal konstante Image Jacobian.`
  },
  {
    id: "k7-08", k: 7, typ: "definition", folie: "F16–F17",
    frage: "Gib die Interaction Matrix $\\mathbf L_p$ eines Bildpunktes an. Welche Dimension hat sie und welche Terme hängen von der Tiefe ab?",
    antwort: String.raw`$$\mathbf L_p = \begin{bmatrix} -\frac{1}{Z} & 0 & \frac{x}{Z} & xy & -(1+x^2) & y \\ 0 & -\frac{1}{Z} & \frac{y}{Z} & 1+y^2 & -xy & -x \end{bmatrix}$$ Dimension $2\times6$: ein Punkt liefert zwei Messgrößen, die Kamera hat sechs Freiheitsgrade. Die translatorischen Terme (erste drei Spalten) hängen von $Z$ ab, die rotatorischen nur von $x$ und $y$.`
  },
  {
    id: "k7-09", k: 7, typ: "rechnen", folie: "F17",
    frage: "Ein Punkt liegt bei den normalisierten Koordinaten $x = 0{,}2$, $y = -0{,}1$ in der Tiefe $Z = 0{,}5\,$m. Die Kamera fährt mit $v_z = 0{,}2\,$m/s vorwärts, sonst keine Bewegung. Berechne $\\dot x$ und $\\dot y$.",
    hinweis: "Rechenweg angeben.",
    antwort: String.raw`Nur die dritte Spalte von $\mathbf L_p$ wirkt: $$\dot x = \frac{x}{Z}\,v_z = \frac{0{,}2}{0{,}5}\cdot 0{,}2 = 0{,}08\ \text{s}^{-1}$$ $$\dot y = \frac{y}{Z}\,v_z = \frac{-0{,}1}{0{,}5}\cdot 0{,}2 = -0{,}04\ \text{s}^{-1}$$ Der Punkt wandert von der Bildmitte weg, das Bild wächst.`
  },
  {
    id: "k7-10", k: 7, typ: "herleiten", folie: "F18",
    frage: "Leite das Visual-Servoing-Regelgesetz her.",
    hinweis: "Alle Schritte nachvollziehbar angeben.",
    antwort: String.raw`<ol><li>Lokale Beziehung: $\dot{\mathbf s} = \mathbf L_s\mathbf v_c$.</li><li>Gefordert ist ein exponentieller Fehlerabbau: $\dot{\mathbf e} = -\lambda\mathbf e$.</li><li>Mit $\mathbf e = \mathbf s - \mathbf s^*$ und konstantem $\mathbf s^*$ gilt $\dot{\mathbf e} = \dot{\mathbf s} = \mathbf L_s\mathbf v_c$.</li><li>Gleichsetzen: $\mathbf L_s\mathbf v_c = -\lambda\mathbf e$.</li><li>Auflösen mit der Pseudoinversen: $\mathbf v_c = -\lambda\,\mathbf L_s^{+}\,\mathbf e$.</li></ol>`
  },
  {
    id: "k7-11", k: 7, typ: "erklaeren", folie: "F19",
    frage: "Welche Rolle spielen $\\lambda$ und $\\mathbf L_s^{+}$ im Regelgesetz $\\mathbf v_c = -\\lambda\\mathbf L_s^{+}\\mathbf e$?",
    antwort: String.raw`$\lambda$ ist die Verstärkung. Sie bestimmt, wie aggressiv der Fehler reduziert wird. $\mathbf L_s^{+}$ ist die Pseudoinverse der Image Jacobian. Sie übersetzt den Fehler aus dem Bildraum in eine Bewegung im 3D-Raum.`
  },
  {
    id: "k7-12", k: 7, typ: "mc", folie: "F21",
    frage: "Was ist bei IBVS die Regelgröße?",
    optionen: ["die geschätzte 3D-Pose des Objekts", "die Bildmerkmale direkt, z. B. Punktkoordinaten", "die Gelenkwinkel des Roboters", "die Tiefe Z jedes Punktes"],
    richtig: 1,
    antwort: String.raw`Bei IBVS sind die Bildmerkmale direkt die Regelgrößen, etwa $\mathbf s = (x_1\ y_1\ x_2\ y_2\dots)^T$. Der Fehler entsteht aus den Feature-Korrespondenzen im Bildraum.`
  },
  {
    id: "k7-13", k: 7, typ: "definition", folie: "F23",
    frage: "Gib den Posefehler, die Interaction Matrix und das Regelgesetz von PBVS an.",
    antwort: String.raw`$$\mathbf e_p = \begin{pmatrix}{}^{c^*}\mathbf t_c \\ \theta\mathbf u\end{pmatrix},\quad \dot{\mathbf e}_p = \mathbf L_p\mathbf v_c,\quad \mathbf L_p = \begin{bmatrix}\mathbf R & \mathbf 0\\ \mathbf 0 & \mathbf L_{\theta u}\end{bmatrix}$$ $$\mathbf L_{\theta u} = \mathbf I_3 - \frac{\theta}{2}[\mathbf u]_\times + \left(1 - \frac{\operatorname{sinc}\theta}{\operatorname{sinc}^2(\theta/2)}\right)[\mathbf u]_\times^2,\qquad \mathbf v_c = -\lambda\,\mathbf L_p^{-1}\mathbf e_p$$ $ {}^{c^*}\mathbf t_c$ ist die Translation, $\theta\mathbf u$ die Rotation als Achse-Winkel.`
  },
  {
    id: "k7-14", k: 7, typ: "vergleich", folie: "F22, F24",
    frage: "Vergleiche die Trajektorien von IBVS und PBVS im Bild und im 3D-Raum.",
    antwort: String.raw`<strong>IBVS:</strong> einfache, gut kontrollierte Bahnen der Merkmale im Bild. Die Kamerabahn im 3D-Raum kann gekrümmt oder wenig intuitiv sein. <br><strong>PBVS:</strong> Bei idealer Pose fährt der Kameraursprung auf einer Geraden zum Ziel. Die Featurebahnen im Bild werden nicht kontrolliert, Features können das Sichtfeld verlassen.`
  },
  {
    id: "k7-15", k: 7, typ: "vergleich", folie: "F25",
    frage: "Vergleiche PBVS und IBVS anhand von Regelgröße, Fehlerraum, Pose Estimation, Kalibrierung und Trajektorie.",
    antwort: String.raw`<table><tr><th></th><th>PBVS</th><th>IBVS</th></tr><tr><td>Regelgröße</td><td>3D-Pose</td><td>Bildmerkmale</td></tr><tr><td>Fehlerraum</td><td>kartesischer Raum</td><td>Bildraum</td></tr><tr><td>Pose Estimation</td><td>notwendig</td><td>nicht zwingend</td></tr><tr><td>Kalibrierung</td><td>wichtiger</td><td>oft toleranter</td></tr><tr><td>Trajektorie</td><td>intuitiver im Raum</td><td>besser im Bild kontrollierbar</td></tr></table>`
  },
  {
    id: "k7-16", k: 7, typ: "mc", folie: "F23",
    frage: "Warum steht bei PBVS $\\mathbf L_p^{-1}$ und nicht wie bei IBVS die Pseudoinverse?",
    optionen: ["Weil $\\mathbf L_p$ bei PBVS quadratisch ($6\\times6$) und invertierbar ist", "Weil PBVS keine Kalibrierung braucht", "Weil die Pseudoinverse bei PBVS zu ungenau wäre", "Weil $\\lambda$ bei PBVS null ist"],
    richtig: 0,
    antwort: String.raw`Der Posefehler hat genau sechs Komponenten wie $\mathbf v_c$. Damit ist $\mathbf L_p$ eine $6\times6$-Matrix und lässt sich direkt invertieren.`
  },
  {
    id: "k7-17", k: 7, typ: "aufzaehlen", folie: "F27",
    frage: "Nenne drei Gründe für gelernte Visual-Servoing-Methoden.",
    hinweis: "Genau drei nennen.",
    antwort: String.raw`Drei aus: Klassisches VS braucht geeignete Merkmale. Merkmale können bei Beleuchtungsänderung, Verdeckung oder Texturarmut instabil sein. Die Image Jacobian ist schwer exakt zu modellieren. Gelernte Methoden können Teile der Pipeline ersetzen oder unterstützen.`
  },
  {
    id: "k7-18", k: 7, typ: "vergleich", folie: "F29–F30",
    frage: "Unterscheide End-to-End Visual Servoing und Visual Servoing im gelernten Merkmalsraum.",
    antwort: String.raw`<strong>End-to-End:</strong> $(\mathbf I, \mathbf I^*) \to \text{CNN} \to \mathbf v_c$. Kein explizites Feature Matching und keine explizite Interaction Matrix. Die ganze Bild-zu-Geschwindigkeit-Abbildung wird gelernt. <br><strong>Latenter Raum:</strong> Derselbe Encoder bildet beide Bilder ab, $\mathbf z = f_\theta(\mathbf I)$, $\mathbf z^* = f_\theta(\mathbf I^*)$. Geregelt wird klassisch mit $\mathbf e_z = \mathbf z - \mathbf z^*$ und $\mathbf v_c = -\lambda\mathbf L_z^{+}\mathbf e_z$. Klassische Regelung mit gelernten Features.`
  },
  {
    id: "k7-19", k: 7, typ: "erklaeren", folie: "F32–F33",
    frage: "Wie funktioniert ViT-VS und was ist der Vorteil gegenüber klassischen Merkmalen?",
    antwort: String.raw`Ein vortrainierter Vision Transformer (z. B. DINO) liefert für aktuelles und Zielbild semantische Patch-Features $\mathbf F = f_\theta(\mathbf I)$, $\mathbf F^* = f_\theta(\mathbf I^*)$. Beide Bilder gehen durch denselben ViT. Korrespondenzen entstehen über Cosine Similarity. Diese gehen in das klassische IBVS-Gesetz $\mathbf v_c = -\lambda\mathbf L_s^{+}\mathbf e$. Vorteil: Matching nach semantischer Ähnlichkeit statt nur lokalem Aussehen, Zero-Shot ohne aufgabenspezifische Trainingsdaten, kein Nachtrainieren.`
  },
  {
    id: "k7-20", k: 7, typ: "mc", folie: "F34",
    frage: "Wann ist PBVS laut Vorlesung besonders attraktiv?",
    optionen: ["wenn keine Kamerakalibrierung vorliegt", "wenn die relative Pose zuverlässig geschätzt werden kann und eine kontrollierte Bewegung im 3D-Raum wichtig ist", "wenn nur Bildintensitäten verfügbar sind", "wenn die Merkmale im Bild auf geraden Linien laufen sollen"],
    richtig: 1,
    antwort: String.raw`PBVS ist attraktiv, wenn die relative Pose zuverlässig geschätzt werden kann und eine kontrollierte Bewegung im 3D-Raum wichtig ist. IBVS eignet sich, wenn zuverlässige Bildmerkmale bzw. Korrespondenzen zum Zielbild verfügbar sind.`
  },
  {
    id: "k7-21", k: 7, typ: "aufzaehlen", folie: "F28",
    frage: "Was kann beim Visual Servoing gelernt werden? Nenne drei Möglichkeiten.",
    hinweis: "Genau drei nennen.",
    antwort: String.raw`Drei aus:
<ul><li>robuste visuelle Merkmale</li><li>Korrespondenzen zwischen aktueller und gewünschter Ansicht</li><li>visueller Fehler in einem latenten Raum</li><li>Image Jacobian oder Bewegungsmodell</li><li>direkte Abbildung von Bildpaaren auf Roboterbewegungen: (aktuelles Bild, Zielbild) → Regelkommando</li></ul>`
  },
  {
    id: "k7-22", k: 7, typ: "aufzaehlen", folie: "F34",
    frage: "Nenne die drei Entwicklungsstufen der Merkmale beim Visual Servoing in der richtigen Reihenfolge.",
    antwort: String.raw`<strong>geometrische Merkmale → gelernte Merkmale → semantische Merkmale</strong>. Gelernte Merkmale erweitern VS auf schwierigere Bildbedingungen, ohne die klassische Regelstruktur zwingend zu ersetzen. Foundation-Model-Features ermöglichen semantische Korrespondenzen auch bei Perspektiv-, Erscheinungs- und Objektvariation.`
  },
  {
    id: "k7-23", k: 7, typ: "erklaeren", folie: "F7",
    frage: "Beschreibe den IBVS-Regelkreis. Was sind Führungsgröße, Regelgröße, Regelfehler und Stellgröße?",
    antwort: String.raw`Die gewünschten Merkmale werden mit den aktuellen Merkmalen verglichen. Der IBVS-Regler berechnet daraus die Kamerabewegung. Ein Gelenkregler (joint controller) mit Encoder-Rückführung bewegt den Roboter. Die Merkmalsextraktion liefert aus dem Kamerabild wieder die aktuellen Merkmale.
<ul><li>Führungsgröße: gewünschte visuelle Merkmale $\mathbf s^*$</li><li>Regelgröße: aktuelle visuelle Merkmale $\mathbf s(t)$</li><li>Regelfehler: $\mathbf e(t) = \mathbf s(t) - \mathbf s^*$</li><li>Stellgröße: gewünschte Kamerageschwindigkeit $\mathbf v_c$</li></ul>`
  },
  {
    id: "k7-24", k: 7, typ: "definition", folie: "F9",
    frage: "Definiere den visuellen Regelfehler. Was ist das Ziel der Regelung?",
    antwort: String.raw`Der Regelfehler beschreibt die Abweichung zwischen aktuellem und gewünschtem visuellen Zustand: $$\mathbf e = \mathbf s - \mathbf s^*$$ mit $\mathbf s$ aktuellem und $\mathbf s^*$ gewünschtem visuellen Zustand. Ziel der Regelung ist $\mathbf e(t) \to \mathbf 0$.`
  }
);
