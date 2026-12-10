/* Fragen zu Kapitel 5, Pose Estimation. Antworten sind HTML, Formeln in $…$ bzw. $$…$$. */
window.FRAGEN = window.FRAGEN || [];
window.FRAGEN.push(
  {
    id: "k5-01", k: 5, typ: "definition", folie: "F5",
    frage: "Was ist eine 6D-Pose? Gib die homogene Transformation $ {}^{c}\\mathbf T_o$ an und erkläre ihre Bestandteile. Wie kommt man vom Bild zur Pose?",
    antwort: String.raw`Eine Pose beschreibt die Lage eines Objekts im Raum. Sie besteht aus der Translation $x, y, z$ und der Rotation (Orientierung im Raum). Zusammen sind das sechs Freiheitsgrade. $$ {}^{c}\mathbf T_o = \begin{bmatrix} \mathbf R & \mathbf t \\ \mathbf 0^T & 1 \end{bmatrix}$$ $ {}^{c}\mathbf T_o$ ist die Transformation vom Objekt- ins Kamerakoordinatensystem, $\mathbf R$ die Rotation, $\mathbf t$ die Translation. <br>Pipeline: <strong>Bild → Merkmale → Matching → Korrespondenzen → Pose</strong>. Merkmale liefern nur Bildpunkte. Für die Pose werden sie bekannten 3D-Objektpunkten zugeordnet ($\mathbf P_i \leftrightarrow \mathbf p_i$).`
  },
  {
    id: "k5-02", k: 5, typ: "aufzaehlen", folie: "F8",
    frage: "Was ist beim Perspective-n-Point-Problem gegeben und was ist gesucht?",
    hinweis: "Drei gegebene und zwei gesuchte Größen nennen.",
    antwort: String.raw`<strong>Gegeben:</strong> 3D-Punkte des Objekts, zugehörige 2D-Bildpunkte, intrinsische Kameraparameter. <br><strong>Gesucht:</strong> Rotation $\mathbf R$ und Translation $\mathbf t$. $$\operatorname{PnP}(\mathbf P_i, \mathbf p_i, \mathbf K) \rightarrow \mathbf R, \mathbf t$$`
  },
  {
    id: "k5-03", k: 5, typ: "erklaeren", folie: "F9–F13",
    frage: "Formuliere PnP als Optimierungsproblem und beschreibe die Rechenkette $\\mathbf P_i \\to \\mathbf P_i^c \\to \\hat{\\mathbf p}_i \\to \\mathbf e_i$ mit allen Formeln.",
    antwort: String.raw`Eine Pose projiziert die bekannten 3D-Punkte ins Bild. Gesucht ist die Pose mit dem kleinsten Projektionsfehler: $$\min_{\mathbf R, \mathbf t} \sum_i e_i^2, \quad e_i = \lVert\mathbf p_i - \hat{\mathbf p}_i\rVert_2$$ <ol><li>Transformation: $\mathbf P_i^c = \mathbf R\mathbf P_i + \mathbf t$</li><li>Projektion: $\hat u_i = f_x \frac{X_i^c}{Z_i^c} + c_x$, $\hat v_i = f_y \frac{Y_i^c}{Z_i^c} + c_y$</li><li>Fehler: $\mathbf e_i = \mathbf p_i - \hat{\mathbf p}_i = (u_i - \hat u_i,\ v_i - \hat v_i)^T$, $E = \sum_i \lVert\mathbf e_i\rVert^2$</li></ol>`
  },
  {
    id: "k5-04", k: 5, typ: "rechnen", folie: "F11–F13",
    frage: "Gegeben: $f_x = f_y = 800\\,$px, $c_x = 320\\,$px, $c_y = 240\\,$px und ein Punkt im Kamerasystem $\\mathbf P^c = (0{,}1;\\ -0{,}05;\\ 2)^T\\,$m. Gemessen wurde $\\mathbf p = (363;\\ 216)^T\\,$px. Berechne die Projektion $\\hat{\\mathbf p}$, den Fehlervektor $\\mathbf e$ und $\\lVert\\mathbf e\\rVert$.",
    hinweis: "Rechenweg angeben.",
    antwort: String.raw`$$\hat u = 800 \cdot \frac{0{,}1}{2} + 320 = 360\,\text{px}, \qquad \hat v = 800 \cdot \frac{-0{,}05}{2} + 240 = 220\,\text{px}$$ $$\mathbf e = \mathbf p - \hat{\mathbf p} = (363 - 360;\ 216 - 220)^T = (3;\ -4)^T\,\text{px}$$ $$\lVert\mathbf e\rVert = \sqrt{3^2 + 4^2} = 5\,\text{px}, \qquad \lVert\mathbf e\rVert^2 = 25\,\text{px}^2$$`
  },
  {
    id: "k5-05", k: 5, typ: "herleiten", folie: "F15–F16",
    frage: "Leite die Projektions-Jacobian $\\mathbf J_\\pi = \\partial(\\hat u, \\hat v)/\\partial(X, Y, Z)$ her und deute ihre Einträge.",
    hinweis: "Partielle Ableitungen einzeln angeben.",
    antwort: String.raw`Aus $\hat u = f_x X/Z + c_x$ und $\hat v = f_y Y/Z + c_y$ folgt $\partial\hat u/\partial X = f_x/Z$, $\partial\hat u/\partial Y = 0$, $\partial\hat u/\partial Z = -f_x X/Z^2$ und analog für $\hat v$: $$\mathbf J_\pi = \begin{bmatrix} \frac{f_x}{Z} & 0 & -\frac{f_x X}{Z^2} \\ 0 & \frac{f_y}{Z} & -\frac{f_y Y}{Z^2} \end{bmatrix}$$ Änderung in $X$ bewegt den Punkt horizontal, Änderung in $Y$ vertikal, Änderung in $Z$ verändert die perspektivische Skalierung. Die Matrix beschreibt, wie eine kleine 3D-Bewegung im Kameraraum den Bildpunkt verschiebt.`
  },
  {
    id: "k5-06", k: 5, typ: "rechnen", folie: "F15, F17–F18",
    frage: "Für $\\mathbf P^c = (0{,}1;\\ -0{,}05;\\ 2)^T\\,$m und $f_x = f_y = 800\\,$px: Berechne $\\mathbf J_\\pi$, die Kreuzproduktmatrix $[\\mathbf P^c]_\\times$ und die Punkt-Jacobian $\\mathbf J_i = \\mathbf J_\\pi[-[\\mathbf P^c]_\\times\\ \\ \\mathbf I]$.",
    hinweis: "Rechenweg angeben.",
    antwort: String.raw`$$\mathbf J_\pi = \begin{bmatrix} 400 & 0 & -20 \\ 0 & 400 & 10 \end{bmatrix}, \qquad [\mathbf P^c]_\times = \begin{bmatrix} 0 & -Z & Y \\ Z & 0 & -X \\ -Y & X & 0 \end{bmatrix} = \begin{bmatrix} 0 & -2 & -0{,}05 \\ 2 & 0 & -0{,}1 \\ 0{,}05 & 0{,}1 & 0 \end{bmatrix}$$ Rotationsteil $\mathbf J_\pi\cdot(-[\mathbf P^c]_\times)$: erste Zeile $400\cdot(0;\ 2;\ 0{,}05) - 20\cdot(-0{,}05;\ -0{,}1;\ 0) = (1;\ 802;\ 20)$, zweite Zeile $400\cdot(-2;\ 0;\ 0{,}1) + 10\cdot(-0{,}05;\ -0{,}1;\ 0) = (-800{,}5;\ -1;\ 40)$. Translationsteil ist $\mathbf J_\pi$. $$\mathbf J_i = \begin{bmatrix} 1 & 802 & 20 & 400 & 0 & -20 \\ -800{,}5 & -1 & 40 & 0 & 400 & 10 \end{bmatrix}$$`
  },
  {
    id: "k5-07", k: 5, typ: "herleiten", folie: "F17–F19",
    frage: "Wie entsteht die Jacobian $\\mathbf J$ für alle Punkte? Gib die Ableitung nach der Pose, die Kettenregel und alle Dimensionen an.",
    antwort: String.raw`Eine kleine Poseänderung ändert den Punkt im Kamerasystem: $\delta\mathbf P^c = -[\mathbf P^c]_\times\Delta\mathbf r + \Delta\mathbf t$, also $\frac{\partial\mathbf P^c}{\partial\boldsymbol\xi} = [-[\mathbf P^c]_\times\ \ \mathbf I]$ ($3\times6$). Kettenregel: $$\frac{\partial\hat{\mathbf p}_i}{\partial\boldsymbol\xi} = \frac{\partial\hat{\mathbf p}_i}{\partial\mathbf P_i^c}\frac{\partial\mathbf P_i^c}{\partial\boldsymbol\xi}, \qquad \mathbf J_i = \mathbf J_\pi[-[\mathbf P_i^c]_\times\ \ \mathbf I] \in \mathbb R^{2\times6}$$ Für $N$ Korrespondenzen werden alle $\mathbf J_i$ untereinander gestapelt: $\mathbf J \in \mathbb R^{2N\times6}$. Der Fehlervektor $\mathbf e = (u_1 - \hat u_1,\ v_1 - \hat v_1,\ \dots,\ u_N - \hat u_N,\ v_N - \hat v_N)^T$ hat $2N$ Einträge.`
  },
  {
    id: "k5-08", k: 5, typ: "erklaeren", folie: "F20–F21",
    frage: "Gib das Levenberg-Marquardt-Update an und erkläre die Bedeutung von $\\mathbf J^T\\mathbf J$, $\\mathbf J^T\\mathbf e$ und $\\lambda$. Woher kommt das Gleichungssystem und wie wird danach die Pose aktualisiert?",
    antwort: String.raw`Die nichtlineare Projektion wird lokal linearisiert: $\hat{\mathbf p}(\boldsymbol\xi + \Delta\boldsymbol\xi) \approx \hat{\mathbf p}(\boldsymbol\xi) + \mathbf J\Delta\boldsymbol\xi$, also $\mathbf e \approx \mathbf J\Delta\boldsymbol\xi$. Daraus folgt $$(\mathbf J^T\mathbf J + \lambda\mathbf I)\,\Delta\boldsymbol\xi = \mathbf J^T\mathbf e, \qquad \boldsymbol\xi \leftarrow \boldsymbol\xi + \Delta\boldsymbol\xi$$ $\mathbf J^T\mathbf J$ ist die lokale Krümmungsinformation, $\mathbf J^T\mathbf e$ die Richtung der Fehlerreduktion, $\lambda$ die Dämpfung zur Stabilisierung. Kleines $\lambda$ nähert Gauß-Newton an, großes $\lambda$ macht kleine Schritte entlang des Gradienten. <br>Pose-Update (F22): Mit $\Delta\boldsymbol\xi = (\Delta\mathbf r,\ \Delta\mathbf t)^T$ und $\Delta\mathbf R = \operatorname{Rodrigues}(\Delta\mathbf r)$ gilt $\mathbf R_{neu} = \Delta\mathbf R\,\mathbf R$ und $\mathbf t_{neu} = \Delta\mathbf R\,\mathbf t + \Delta\mathbf t$.`
  },
  {
    id: "k5-09", k: 5, typ: "aufzaehlen", folie: "F23",
    frage: "Nenne die sechs Schritte des iterativen PnP-Ablaufs. Wann wird abgebrochen?",
    hinweis: "Alle sechs Schritte in der richtigen Reihenfolge.",
    antwort: String.raw`<ol><li>3D-Punkte mit aktueller Pose transformieren</li><li>Punkte in das Bild projizieren</li><li>Reprojektionsfehler berechnen</li><li>Jacobian berechnen</li><li>LM-Update bestimmen</li><li>Pose aktualisieren</li></ol>$\mathbf R, \mathbf t \to \hat{\mathbf p}_i \to \mathbf e_i \to \mathbf J \to \Delta\boldsymbol\xi \to \mathbf R_{neu}, \mathbf t_{neu}$. Wiederholt wird, bis der Reprojektionsfehler kaum noch kleiner wird.`
  },
  {
    id: "k5-10", k: 5, typ: "aufzaehlen", folie: "F26",
    frage: "Was sind Inlier und Outlier? Nenne drei typische Ursachen für Outlier.",
    hinweis: "Zwei Definitionen und genau drei Ursachen.",
    antwort: String.raw`<strong>Inlier:</strong> Die Korrespondenz beschreibt tatsächlich denselben Punkt am Objekt. <strong>Outlier:</strong> fehlerhafte Zuordnung zwischen 3D- und 2D-Punkt. Ursachen: <ul><li>ähnliche, symmetrische oder texturarme Bildstrukturen</li><li>Verdeckungen und unvollständig sichtbare Objekte</li><li>Rauschen, Bewegungsunschärfe und ungenaue Feature-Lokalisierung</li></ul>Klassisches PnP nutzt alle Korrespondenzen. Wenige starke Outlier verfälschen die Pose deutlich.`
  },
  {
    id: "k5-11", k: 5, typ: "erklaeren", folie: "F27–F28",
    frage: "Beschreibe RANSAC für die Pose-Schätzung. Wie wird die beste Hypothese ausgewählt?",
    antwort: String.raw`RANSAC (Random Sample Consensus) sucht ein Modell, das von möglichst vielen Messungen unterstützt wird. <ol><li>Zufällige Auswahl einer kleinen Teilmenge der 2D–3D-Korrespondenzen</li><li>Pose-Hypothese $(\mathbf R, \mathbf t)$ mit einem PnP-Verfahren</li><li>Projektion aller 3D-Punkte mit dieser Pose</li><li>Vergleich mit den gemessenen Bildpunkten</li><li>Korrespondenzen mit kleinem Reprojektionsfehler sind Inlier</li></ol>Das wird für viele Teilmengen wiederholt ($H_1, \dots, H_K$). Für jede Hypothese gilt $N_{\text{inlier}} = \sum_i \mathbf 1(e_i \lt e_{\max})$. Gewählt wird die Hypothese mit dem größten Konsens. Danach kann die Pose mit allen Inliern neu berechnet werden.`
  },
  {
    id: "k5-12", k: 5, typ: "aufzaehlen", folie: "F29",
    frage: "Nenne die vier wichtigen RANSAC-Parameter von cv::solvePnPRansac und ihre Bedeutung.",
    hinweis: "Genau vier Parameter.",
    antwort: String.raw`<ul><li><code>iterationsCount</code>: Anzahl getesteter Hypothesen</li><li><code>reprojectionError</code>: maximaler Fehler eines Inliers</li><li><code>confidence</code>: gewünschte Zuverlässigkeit</li><li><code>inliers</code>: unterstützende Korrespondenzen</li></ul>`
  },
  {
    id: "k5-13", k: 5, typ: "rechnen", folie: "F30–F31",
    frage: "Zehn Korrespondenzen haben die Reprojektionsfehler in px: $0{,}8$; $1{,}5$; $0{,}4$; $12{,}0$; $2{,}1$; $0{,}9$; $25{,}3$; $1{,}2$; $3{,}5$; $0{,}6$. Bestimme mit $e_{\\max} = 3\\,$px die Zahl der Inlier, den Inlier-Anteil und $e_{\\text{mean}}$. Nenne außerdem die vier Qualitätsmerkmale einer Pose nach RANSAC.",
    hinweis: "Rechenweg angeben, genau vier Qualitätsmerkmale.",
    antwort: String.raw`Inlier gilt für $e_i \lt e_{\max}$: 0,8, 1,5, 0,4, 2,1, 0,9, 1,2, 0,6. Outlier sind 12,0, 25,3 und 3,5. $$N_{\text{inlier}} = 7, \qquad \text{Anteil} = \frac{7}{10} = 70\,\%$$ $$e_{\text{mean}} = \frac{1}{N_{\text{inlier}}}\sum_{i\in\mathcal I}\lVert\mathbf p_i - \hat{\mathbf p}_i\rVert_2 = \frac{7{,}5}{7} \approx 1{,}07\,\text{px}$$ Qualitätsmerkmale: Anzahl der Inlier, Inlier-Anteil, mittlerer Reprojektionsfehler, geometrische Plausibilität der Pose. <br>Deutung: viele Inlier + kleiner Fehler → hohe geometrische Konsistenz (wie hier). Wenige Inlier → Pose möglicherweise nicht zuverlässig. Großer Fehler → schlechte Matches, Kalibrierungsfehler oder falsche Pose.`
  },
  {
    id: "k5-14", k: 5, typ: "vergleich", folie: "F34–F37",
    frage: "Gib die Zielfunktion von ICP an und vergleiche Point-to-Point mit Point-to-Plane. Warum ist ICP iterativ?",
    antwort: String.raw`$$\min_{\mathbf R, \mathbf t}\sum_i \lVert\mathbf q_i - (\mathbf R\mathbf p_i + \mathbf t)\rVert^2$$ <strong>Point-to-Point:</strong> $e_i = \lVert\mathbf q_i - (\mathbf R\mathbf p_i + \mathbf t)\rVert$, $E = \sum_i e_i^2$. Einfach zu implementieren, kann langsam konvergieren. <br><strong>Point-to-Plane:</strong> $e_i = \mathbf n_i^T(\mathbf q_i - (\mathbf R\mathbf p_i + \mathbf t))$ mit der Normalen $\mathbf n_i$ am Zielpunkt. Misst den Fehler senkrecht zur Oberfläche und konvergiert oft schneller. <br><strong>Iterativ:</strong> Die richtigen Korrespondenzen sind am Anfang unbekannt. Mit schlechter Startpose sind die nächsten Nachbarn ungenau. Nach jeder Verbesserung der Pose werden die Zuordnungen besser.`
  },
  {
    id: "k5-15", k: 5, typ: "rechnen", folie: "F36–F37",
    frage: "Ein transformierter Punkt liegt bei $\\mathbf R\\mathbf p_i + \\mathbf t = (1{,}0;\\ 0{,}2)$, sein nächster Nachbar bei $\\mathbf q_i = (1{,}3;\\ 0{,}0)$ mit Normale $\\mathbf n_i = (0;\\ 1)$. Berechne den Point-to-Point- und den Point-to-Plane-Fehler.",
    hinweis: "Beide Werte und eine kurze Deutung.",
    antwort: String.raw`Differenz $\mathbf q_i - (\mathbf R\mathbf p_i + \mathbf t) = (0{,}3;\ -0{,}2)$. <br>Point-to-Point: $e_i = \sqrt{0{,}09 + 0{,}04} = \sqrt{0{,}13} \approx 0{,}36$. <br>Point-to-Plane: $e_i = (0;\ 1)\cdot(0{,}3;\ -0{,}2) = -0{,}2$, also $e_i^2 = 0{,}04$. <br>Der Versatz entlang der Fläche wird bei Point-to-Plane nicht bestraft. Nur der Abstand senkrecht zur Oberfläche zählt.`
  },
  {
    id: "k5-16", k: 5, typ: "aufzaehlen", folie: "F39",
    frage: "Nenne die Grenzen von ICP und vier typische Verbesserungen.",
    hinweis: "Drei Grenzen und genau vier Verbesserungen.",
    antwort: String.raw`Grenzen: ICP benötigt eine gute Initialpose. Bei schlechter Initialisierung kann es in ein falsches Minimum laufen. Ausreißer und Teilüberlappungen verschlechtern die Registrierung. <br>Verbesserungen: Distanzschwelle für Korrespondenzen, robuste Fehlerfunktionen, Downsampling, Normaleninformation.`
  },
  {
    id: "k5-17", k: 5, typ: "aufzaehlen", folie: "F41–F43",
    frage: "Was kann an Pose Estimation gelernt werden? Nenne fünf Punkte und beschreibe das Prinzip Render-and-Compare.",
    hinweis: "Fünf Punkte plus Render-and-Compare.",
    antwort: String.raw`Gelernt werden können: Merkmale und Deskriptoren, 2D–3D-Korrespondenzen, direkte Vorhersage von Rotation und Translation, Erzeugung und Bewertung mehrerer Pose-Hypothesen, Verfeinerung einer initialen Pose. <br><strong>Render-and-Compare:</strong> CAD-Modell + Pose-Hypothese → Rendering. Rendering + Kamerabild → Pose-Korrektur. Ein gelerntes Modell schätzt, wie die Pose verbessert werden muss. MegaPose nutzt das für neue Objektinstanzen mit bekanntem CAD-Modell.`
  },
  {
    id: "k5-18", k: 5, typ: "mc", folie: "F46",
    frage: "Welche Aussage über FoundationPose ist richtig?",
    optionen: ["Es braucht für jedes neue Objekt ein eigenes Nachtraining.", "Es arbeitet modellbasiert mit CAD-Modell oder modellfrei mit Referenzbildern und braucht zur Laufzeit kein objektspezifisches Nachtraining.", "Es braucht keinerlei Information über die konkrete Objektinstanz.", "Es schätzt nur die Kategorie, nicht die Pose."],
    richtig: 1,
    antwort: String.raw`FoundationPose schätzt 6D-Pose und Tracking neuer Objekte. Es arbeitet modellbasiert (CAD) oder modellfrei (Referenzbilder), ohne objektspezifisches Nachtraining. Einschränkung: Informationen über die konkrete Objektinstanz werden weiterhin benötigt.`
  },
  {
    id: "k5-19", k: 5, typ: "vergleich", folie: "F49–F51",
    frage: "Vergleiche Instanz-Level und Category-Level Pose Estimation. Welche Idee nutzt NOCS?",
    antwort: String.raw`<table><tr><th></th><th>Instanz-Level</th><th>Category-Level</th></tr><tr><td>Objektwissen</td><td>konkretes Objekt</td><td>Objektkategorie</td></tr><tr><td>CAD-Modell</td><td>häufig notwendig</td><td>meist nicht exakt notwendig</td></tr><tr><td>Generalisierung</td><td>neue Pose desselben Objekts</td><td>neue Instanzen einer Kategorie</td></tr><tr><td>Robotikbeispiel</td><td>bekanntes Werkstück greifen</td><td>unbekannte Tasse greifen</td></tr></table>Instanz-Level ist oft genauer, Category-Level flexibler. NOCS beschreibt alle Instanzen einer Kategorie in einem normalisierten kanonischen Objektraum. Das Modell lernt Korrespondenzen Bildpunkt → Punkt im kanonischen Raum, daraus folgen Pose und Skalierung.`
  },
  {
    id: "k5-20", k: 5, typ: "mc", folie: "F53",
    frage: "Welche Methode passt laut Vorlesung zu Bin Picking?",
    optionen: ["PnP mit Markern", "Gelernte Instanz-Pose (CAD-Modell oder Trainingsdaten)", "Category-Level", "ICP ohne Initialpose"],
    richtig: 1,
    antwort: String.raw`Tabelle F53: PnP → Marker, Werkstücke. PnP + RANSAC → robuste Lokalisierung. Gelernte Instanz-Pose → Bin Picking. FoundationPose → neue Objektinstanzen. Category-Level → Alltagsobjekte.`
  },
  {
    id: "k5-21", k: 5, typ: "aufzaehlen", folie: "F32–F33",
    frage: "Was macht ICP? Nenne die vier Schritte der ICP-Grundidee.",
    hinweis: "Kurze Definition mit $\\mathcal P$ und $\\mathcal Q$, dann genau vier Schritte.",
    antwort: String.raw`ICP (Iterative Closest Point) richtet zwei Punktwolken oder ein Modell und eine Punktwolke aneinander aus. Eine Punktwolke dient als Referenz, die andere wird iterativ transformiert. $\mathcal P \to \mathcal Q$ mit $\mathcal P$ bewegte Punktwolke, $\mathcal Q$ Zielpunktwolke, gesucht $\mathbf R, \mathbf t$. <ol><li>Finde zu jedem Punkt den nächsten Punkt in der Zielpunktwolke.</li><li>Schätze die Transformation zwischen diesen Punktpaaren.</li><li>Wende die Transformation auf die bewegte Punktwolke an.</li><li>Wiederhole den Vorgang.</li></ol>$\mathbf p_i \leftrightarrow \mathbf q_i$, $\mathbf p_i' = \mathbf R\mathbf p_i + \mathbf t$.`
  },
  {
    id: "k5-22", k: 5, typ: "aufzaehlen", folie: "F38",
    frage: "Nenne die sechs Schritte des ICP-Ablaufs.",
    hinweis: "Alle sechs Schritte in der richtigen Reihenfolge.",
    antwort: String.raw`<ol><li>Initiale Pose wählen</li><li>Punkte transformieren</li><li>nächste Nachbarn suchen</li><li>Fehlerfunktion aufstellen</li><li>beste Transformation bestimmen</li><li>Abbruch bei kleiner Änderung</li></ol>$\mathbf R, \mathbf t \to$ transformieren $\to$ matchen $\to$ optimieren $\to \mathbf R_{neu}, \mathbf t_{neu}$`
  },
  {
    id: "k5-23", k: 5, typ: "aufzaehlen", folie: "F42",
    frage: "Was ist das Ziel der gelernten Instanz-Pose? Nenne die drei häufigen Annahmen und die drei Schritte von Render-and-Compare.",
    hinweis: "Ziel, genau drei Annahmen, genau drei Schritte.",
    antwort: String.raw`Ziel: Pose eines konkreten bekannten Objekts schätzen. <br><strong>Annahmen:</strong> <ul><li>CAD-Modell oder 3D-Modell ist bekannt</li><li>Objektinstanz ist definiert</li><li>Objektregion im Bild ist bekannt oder wird detektiert</li></ul><strong>Render-and-Compare:</strong> <ol><li>synthetische Ansichten des Objekts erzeugen</li><li>mit realem Kamerabild vergleichen</li><li>Pose-Hypothese verfeinern</li></ol>`
  },
  {
    id: "k5-24", k: 5, typ: "erklaeren", folie: "F45",
    frage: "Erkläre die Idee von Foundation-Modellen für Pose Estimation. Welche Schwächen bisheriger Verfahren adressieren sie und welche drei Ziele bzw. Merkmale haben sie?",
    hinweis: "Zwei Schwächen, Datenidee, genau drei Merkmale.",
    antwort: String.raw`Klassische Verfahren sind stark von manuell gewählten Merkmalen abhängig. Gelernte Instanz-Modelle generalisieren oft nur begrenzt. Foundation-Modelle sollen breiter einsetzbare Repräsentationen lernen: <strong>viele Objekte + viele Ansichten + synthetische Daten → generalisierbares Pose-Modell</strong>. <ul><li>Ziel: Anwendung auf neue Objekte ohne objektspezifisches Training</li><li>Nutzung von CAD-Modellen oder Referenzansichten</li><li>Kombination aus Hypothesengenerierung, Bewertung und Tracking</li></ul>`
  },
  {
    id: "k5-25", k: 5, typ: "aufzaehlen", folie: "F47, F54",
    frage: "Wofür benötigt die Robotik Pose-Schätzung? Nenne fünf Aufgaben und skizziere die robotische Gesamtpipeline.",
    hinweis: "Genau fünf Aufgaben, Pipeline mit fünf Stationen.",
    antwort: String.raw`<ul><li>Greifen</li><li>Fügen</li><li>Sortieren</li><li>visuelle Kontrolle</li><li>Tracking während der Bewegung</li></ul>Die Pose ist Eingang für Planung, Greifpunktwahl oder Visual Servoing (Pose → Greifpose → Roboterbewegung). <br><strong>Gesamtpipeline (F54):</strong> Kamerabild → Objekterkennung → Pose Estimation → Zielpose → Roboterbewegung. Pose Estimation verbindet Wahrnehmung und Aktion. Die Genauigkeit der Pose beeinflusst direkt die Roboterbewegung. Industriell zählt robuste und reproduzierbare Lokalisierung, in offenen Umgebungen werden gelernte und generalisierende Verfahren wichtiger.`
  },
  {
    id: "k5-26", k: 5, typ: "mc", folie: "F24",
    frage: "Was liefert <code>cv::solvePnP</code> im Ausgabeparameter <code>rvec</code>?",
    optionen: ["Die intrinsische Kameramatrix", "Den geschätzten Rotationsvektor", "Den geschätzten Translationsvektor", "Die Liste der Inlier"],
    richtig: 1,
    antwort: String.raw`<code>rvec</code> ist der geschätzte Rotationsvektor, <code>tvec</code> der geschätzte Translationsvektor. <code>cameraMatrix</code> ist die intrinsische Kameramatrix und Eingabe. Eine Inlier-Liste liefert erst <code>cv::solvePnPRansac</code> (F29). Eigene Ergänzung: <code>cv::Rodrigues</code> wandelt <code>rvec</code> in eine Rotationsmatrix um.`
  }
);
