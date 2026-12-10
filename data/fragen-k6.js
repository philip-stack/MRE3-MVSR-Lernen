/* Fragen zu Kapitel 6, Machine Learning. Antworten sind HTML, Formeln in $…$ bzw. $$…$$. */
window.FRAGEN = window.FRAGEN || [];
window.FRAGEN.push(
  {
    id: "k6-01", k: 6, typ: "vergleich", folie: "F4",
    frage: "Wie wurden Merkmale bisher bestimmt und was ist die Lösung des Machine Learnings? Nenne Vor- und Nachteile.",
    hinweis: "Zwei Vorteile und drei Nachteile.",
    antwort: String.raw`Bisher: manuelle Festlegung statistischer Merkmale und handmodellierte Funktionsabhängigkeiten, z. B. Harris(Bild) = Kante. <br>Lösung: eigenständiges Lernen von Abhängigkeiten aus aufgenommenen Daten. <br><strong>+</strong> flexibel, Abbildung von nicht modellierbaren Abhängigkeiten. <br><strong>−</strong> Rechenleistung, instabiles Training, qualitative Trainingsdaten benötigt.`
  },
  {
    id: "k6-02", k: 6, typ: "aufzaehlen", folie: "F5",
    frage: "Nenne drei Anwendungen des Machine Learnings aus der Vorlesung mit der jeweils gelernten Abbildung.",
    hinweis: "Genau drei, jeweils mit Ein- und Ausgabe.",
    antwort: String.raw`<ul><li>Zero-Shot-Segmentierung: $f(\text{Bild}) \to (\text{Region} + \text{Text})$</li><li>Vorhersage der 3D-Proteinstruktur (AlphaFold): $f(\text{Aminosäuresequenz}) \to$ 3D-Proteinstruktur</li><li>Bildgenerierung durch Diffusionsmodelle: $f(\text{Prompt}, \text{Rauschen}) \to \text{Bild}$</li></ul>`
  },
  {
    id: "k6-03", k: 6, typ: "aufzaehlen", folie: "F6",
    frage: "Anhand welcher drei Kriterien werden die Lernarten unterschieden?",
    hinweis: "Genau drei Kriterien.",
    antwort: String.raw`Unterschieden wird anhand der Information, aus der gelernt wird: <ul><li>Level an Überwachung → Verfügbarkeit von Beschriftungen</li><li>Verlässlichkeit der Trainingsdaten (Widersprüche)</li><li>Resultat → Stärken und Schwächen der resultierenden Modelle</li></ul>`
  },
  {
    id: "k6-04", k: 6, typ: "vergleich", folie: "F6–F9",
    frage: "Vergleiche Supervised, Unsupervised und Reinforcement Learning. Gib je Leitidee, Daten und ein Beispiel an. Was bedeutet Ground Truth?",
    antwort: String.raw`<table><tr><th></th><th>Supervised</th><th>Unsupervised</th><th>Reinforcement</th></tr><tr><td>Leitidee</td><td>Lernen durch Nachahmung</td><td>Modell erkennt selbst Muster und Strukturen</td><td>Lernen durch Interaktion (ähnlich Regelkreis)</td></tr><tr><td>Daten</td><td>$X$ mit Label $y$, gelernt wird $f: X \mapsto y$</td><td>nur Eingabe $X$</td><td>Zustand $s_t$, Aktion $a_t$, neuer Zustand $s_{t+1}$, Reward</td></tr><tr><td>Beispiel</td><td>Bildklassifikation, Objektdetektion</td><td>PCA, Repräsentations-Lernen (DINO, BERT)</td><td>Greifen, Navigation, Balancieren</td></tr></table>Ground Truth: Jedes Label $y$ gilt als »wahre« Referenzantwort. Beim Supervised Learning ist der Fehler deshalb direkt aus der Differenz zwischen Voraussage $y'$ und Label $y$ messbar.`
  },
  {
    id: "k6-05", k: 6, typ: "erklaeren", folie: "F9",
    frage: "Was ist das zentrale Problem des Reinforcement Learning gegenüber Supervised Learning?",
    antwort: String.raw`Das Feedback (Reward) kommt nur verzögert und spärlich. Daraus folgt das <strong>Credit Assignment Problem</strong>. Es ist unklar, welche Aktion einer langen Folge die Belohnung verursacht hat. Beim Supervised Learning gibt es für jedes Beispiel sofort einen Fehler.`
  },
  {
    id: "k6-06", k: 6, typ: "mc", folie: "F8",
    frage: "Welche Struktur lernt die PCA laut Folie?",
    optionen: ["maximale Entropie", "maximale Varianz", "minimale Clusteranzahl", "maximalen Reward"],
    richtig: 1,
    antwort: String.raw`PCA → maximale Varianz. DINOv2 → maximale Entropie (laut Folie F8).`
  },
  {
    id: "k6-07", k: 6, typ: "vergleich", folie: "F11",
    frage: "Unterscheide Klassifizierung und Regression. Welche klassischen Verfahren nennt die Vorlesung?",
    antwort: String.raw`<strong>Klassifizierung:</strong> Voraussage einer diskreten Variable, z. B. Hund vs. Katze auf einem Bild. <br><strong>Regression:</strong> Voraussage einer kontinuierlichen Variable, z. B. Hauspreis. <br>Klassische Verfahren: k-Nearest Neighbour (kNN) und Support Vector Machine (SVM). Input sind Pixelwerte oder händisch modellierte, statistische oder gelernte Merkmale.`
  },
  {
    id: "k6-08", k: 6, typ: "aufzaehlen", folie: "F13",
    frage: "Welche zwei Eigenschaften soll die gelernte Funktion $f$ beim Supervised Learning haben?",
    hinweis: "Genau zwei, jeweils kurz erklärt.",
    antwort: String.raw`<ul><li><strong>Flexibel:</strong> $f$ passt sich an $X$ an, um $y$ zu erzeugen. Dazu werden die Parameter der Funktion geändert.</li><li><strong>Generalisierend:</strong> $f$ löst das Problem und ist nicht nur auf $X$ anwendbar. Neue, noch nicht gesehene Beispiele werden auch richtig erkannt.</li></ul>`
  },
  {
    id: "k6-09", k: 6, typ: "definition", folie: "F15–F17",
    frage: "Gib das lineare Regressionsmodell, das Residual und den Mean Squared Error an. Erkläre alle Symbole.",
    antwort: String.raw`$$\hat y = wx + b, \qquad \text{Residual } y - \hat y, \qquad L = \frac{1}{N}\sum_{i=1}^{N}(y_i - \hat y_i)^2$$ $x$ Wohnfläche, $\hat y$ vorhergesagter Verkaufspreis, $y$ tatsächlicher Preis, $w$ Steigung, $b$ Achsenabschnitt, $N$ Anzahl der Häuser.`
  },
  {
    id: "k6-10", k: 6, typ: "rechnen", folie: "F18",
    frage: "Zwei Häuser haben die Residuen $e_1 = +20$ und $e_2 = -20$ (Tsd. Euro). Berechne die Summe der Fehler, die Summe der Quadrate und den MSE. Warum quadriert man?",
    hinweis: "Rechenweg und Begründung.",
    antwort: String.raw`Ohne Quadrieren: $e_1 + e_2 = 0$, die Fehler heben sich auf. Mit Quadrieren: $e_1^2 + e_2^2 = 400 + 400 = 800$, beide Fehler gehen in den Loss ein. $\text{MSE} = 800/2 = 400\,(\text{Tsd. Euro})^2$. Große Abweichungen erhalten zusätzlich mehr Gewicht.`
  },
  {
    id: "k6-11", k: 6, typ: "rechnen", folie: "F15–F17, F20",
    frage: "Gegeben sind drei Häuser $(x, y) = (50;\\ 200)$, $(100;\\ 330)$, $(150;\\ 560)$ in m² und Tsd. Euro und das Modell $\\hat y = 3{,}5x + 20$. Berechne den MSE und die Vorhersage für ein Haus mit 120 m².",
    hinweis: "Rechenweg angeben.",
    antwort: String.raw`Vorhersagen: $\hat y = 195;\ 370;\ 545$. Residuen: $5;\ -40;\ 15$. Quadrate: $25;\ 1600;\ 225$, Summe $1850$. $$L = \frac{1850}{3} \approx 616{,}7\,(\text{Tsd. Euro})^2$$ Vorhersage (Anwendung): $\hat y = 3{,}5\cdot120 + 20 = 440$ Tsd. Euro.`
  },
  {
    id: "k6-12", k: 6, typ: "erklaeren", folie: "F19–F20",
    frage: "Wie findet das Modell die beste Gerade? Worin unterscheiden sich Training und Anwendung?",
    antwort: String.raw`Das Modell verändert schrittweise $w$ (Steigung) und $b$ (Verschiebung). Basis ist die partielle Ableitung der Fehlerfunktion nach den Parametern. Die Parameter werden in kleinen Schritten in Richtung des geringsten Fehlers angepasst, danach wird der Loss neu berechnet: Parameter ändern → Vorhersagen berechnen → Loss bestimmen. <br><strong>Training:</strong> $x$ und $y$ sind bekannt, der Loss liefert das Lernsignal, die Parameter werden angepasst. <br><strong>Anwendung:</strong> nur $x$ ist bekannt, das trainierte Modell sagt $\hat y$ voraus.`
  },
  {
    id: "k6-13", k: 6, typ: "aufzaehlen", folie: "F22–F23",
    frage: "Was ist Clustering? Nenne die drei Eigenschaften von Clustern laut Vorlesung.",
    hinweis: "Definition und genau drei Eigenschaften.",
    antwort: String.raw`Beim Clustering werden ähnliche Datenpunkte zu Gruppen (Clustern) zusammengefasst. Das Modell erhält keine Klassen, sondern entdeckt die Gruppen anhand der Features. Die Daten werden auf eine Integer-Clusterzuordnung reduziert. <ul><li>Datenpunkte innerhalb eines Clusters sollen sich ähnlich sein.</li><li>Datenpunkte aus verschiedenen Clustern sollen sich möglichst unterscheiden.</li><li>Die Cluster sind vorher nicht bekannt.</li></ul>`
  },
  {
    id: "k6-14", k: 6, typ: "aufzaehlen", folie: "F26, F29",
    frage: "Nenne die fünf Schritte von k-Means. Wodurch unterscheidet sich Density-Based Clustering bei der Clusteranzahl?",
    hinweis: "Fünf Schritte in der richtigen Reihenfolge.",
    antwort: String.raw`<ol><li>Wähle die Anzahl der Cluster $k$.</li><li>Initialisiere $k$ Clusterzentren.</li><li>Ordne jeden Datenpunkt dem nächsten Zentrum zu.</li><li>Berechne für jedes Cluster ein neues Zentrum.</li><li>Wiederhole 3 und 4, bis sich die Zuordnung kaum noch ändert.</li></ol>Bei k-Means ist die Clusteranzahl ein vorgegebener Hyperparameter. Beim Density-Based Clustering wird sie anhand der Punktedichte ermittelt.`
  },
  {
    id: "k6-15", k: 6, typ: "rechnen", folie: "F28–F29",
    frage: "Gegeben sind $A(40;\\ 150)$, $B(50;\\ 180)$, $C(100;\\ 360)$, $D(110;\\ 420)$, $E(150;\\ 600)$, $F(160;\\ 640)$ mit $k = 2$ und den Startzentren $\\boldsymbol\\mu_1 = A$, $\\boldsymbol\\mu_2 = D$. Führe eine k-Means-Iteration durch und prüfe auf Konvergenz.",
    hinweis: "Zuordnung, neue Zentren und Prüfung angeben.",
    antwort: String.raw`Zuordnung über die euklidische Distanz: $B$ hat zu $\boldsymbol\mu_1$ den Abstand $31{,}6$ und zu $\boldsymbol\mu_2$ den Abstand $247{,}4$, also Cluster 1. $C$ hat $218{,}4$ bzw. $60{,}8$, also Cluster 2. $E$ und $F$ liegen klar bei $\boldsymbol\mu_2$. Ergebnis: Cluster 1 = $\{A, B\}$, Cluster 2 = $\{C, D, E, F\}$. <br>Neue Zentren: $$\boldsymbol\mu_1 = (45;\ 165), \qquad \boldsymbol\mu_2 = \tfrac14(520;\ 2020) = (130;\ 505)$$ Prüfung: $C$ hat zu $\boldsymbol\mu_1$ den Abstand $202{,}6$, zu $\boldsymbol\mu_2$ $148{,}1$. Keine Zuordnung ändert sich, k-Means ist konvergiert.`
  },
  {
    id: "k6-16", k: 6, typ: "mc", folie: "F27",
    frage: "Bei kNN-Klassifikation wird $k$ von 3 auf 7 erhöht. Was passiert laut Vorlesung?",
    optionen: ["Die Zahl der Cluster steigt auf 7.", "Die Entscheidung wird in Grenzbereichen geglättet und kann sich für einen Punkt ändern.", "Das Verfahren wird unsupervised.", "Das Ergebnis bleibt immer gleich."],
    richtig: 1,
    antwort: String.raw`$k$ ist bei kNN die Zahl der Nachbarn. $k = 1$ ist eine einfache Interpolation der Nachbarn, hohes $k$ glättet in Grenzbereichen. In der Abbildung auf F27 kippt der Punkt von Klasse 1 (kleines $k$) zu Klasse 2 (größeres $k$). Achtung: Die Folie vermischt kNN mit k-Means, dort ist $k$ die Clusteranzahl.`
  },
  {
    id: "k6-17", k: 6, typ: "herleiten", folie: "F34–F36",
    frage: "Leite her, wie die PCA die Hauptkomponenten bestimmt. Gib Zentrierung, Kovarianzmatrix, Varianz in Richtung $\\mathbf u$ und das Eigenwertproblem an.",
    antwort: String.raw`<ol><li>Zentrieren: $\tilde{\mathbf x}_n = \mathbf x_n - \boldsymbol\mu$ mit $\boldsymbol\mu = \frac1N\sum_n \mathbf x_n$.</li><li>Kovarianz: $\boldsymbol\Sigma = \frac1N\sum_n \tilde{\mathbf x}_n\tilde{\mathbf x}_n^T$.</li><li>Varianz nach Projektion auf den Einheitsvektor $\mathbf u$: $\sigma^2 = \mathbf u^T\boldsymbol\Sigma\mathbf u$.</li><li>Erste Hauptkomponente: $\mathbf u_1^* = \arg\max_{\lVert\mathbf u_1\rVert = 1} \mathbf u_1^T\boldsymbol\Sigma\mathbf u_1$, die Richtung maximaler Varianz.</li><li>Das führt (Lagrange) auf das Eigenwertproblem $\boldsymbol\Sigma\mathbf u_j = \lambda_j\mathbf u_j$. $\mathbf u_j$ ist die Richtung, $\lambda_j$ die Varianz entlang dieser Richtung.</li><li>Sortieren $\lambda_1 \ge \dots \ge \lambda_D$, die ersten $d$ Eigenvektoren bilden $\mathbf W = [\mathbf u_1 \dots \mathbf u_d]$.</li></ol>`
  },
  {
    id: "k6-18", k: 6, typ: "rechnen", folie: "F37",
    frage: "Eine PCA liefert die Eigenwerte $\\lambda = (5;\\ 3;\\ 1;\\ 1)$. Wie viel Varianz bleibt bei $d = 2$ erhalten? Gib außerdem Projektion und Rekonstruktion eines Punktes an.",
    hinweis: "Rechenweg und beide Formeln.",
    antwort: String.raw`$$\frac{\sum_{j=1}^{d}\lambda_j}{\sum_{j=1}^{D}\lambda_j} = \frac{5 + 3}{5 + 3 + 1 + 1} = \frac{8}{10} = 80\,\%$$ Projektion: $\mathbf z = \mathbf W^T(\mathbf x - \boldsymbol\mu)$, also $\mathbb R^D \to \mathbb R^d$. Rekonstruktion: $\hat{\mathbf x} = \boldsymbol\mu + \mathbf W\mathbf z$. Die Wahl von $d$ bestimmt Kompression gegen Informationsverlust.`
  },
  {
    id: "k6-19", k: 6, typ: "rechnen", folie: "F34–F37",
    frage: "Führe eine PCA für die Punkte $(4;\\ 5)$, $(2;\\ 1)$, $(5;\\ 4)$, $(1;\\ 2)$ durch. Bestimme $\\boldsymbol\\mu$, $\\boldsymbol\\Sigma$ (mit $1/N$), Eigenwerte, $\\mathbf u_1$, die erhaltene Varianz bei $d = 1$ und die Rekonstruktion von $(4;\\ 5)$.",
    hinweis: "Rechenweg angeben.",
    antwort: String.raw`$\boldsymbol\mu = (3;\ 3)$. Zentriert: $(1;\ 2), (-1;\ -2), (2;\ 1), (-2;\ -1)$. $$\boldsymbol\Sigma = \frac14\begin{bmatrix} 10 & 8 \\ 8 & 10 \end{bmatrix} = \begin{bmatrix} 2{,}5 & 2 \\ 2 & 2{,}5 \end{bmatrix}$$ $(2{,}5 - \lambda)^2 - 4 = 0 \Rightarrow \lambda_1 = 4{,}5$, $\lambda_2 = 0{,}5$. $\mathbf u_1 = \frac{1}{\sqrt2}(1;\ 1)$. Erhaltene Varianz $4{,}5/5 = 90\,\%$. <br>$z = \mathbf u_1^T((4;\ 5) - (3;\ 3)) = 3/\sqrt2 \approx 2{,}12$, $\hat{\mathbf x} = (3;\ 3) + \tfrac32(1;\ 1) = (4{,}5;\ 4{,}5)$. Der quadrierte Rekonstruktionsfehler ist $0{,}5 = \lambda_2$.`
  },
  {
    id: "k6-20", k: 6, typ: "aufzaehlen", folie: "F31–F32, F38",
    frage: "Nenne vier Anwendungen der PCA in der sensorbasierten Roboterregelung. Welches Beispiel zeigt die Vorlesung mit DINOv3?",
    hinweis: "Genau vier Anwendungen plus Beispiel.",
    antwort: String.raw`<ul><li>Dimensionsreduktion hochdimensionaler Daten → weniger Speicher- und Rechenaufwand</li><li>Visualisierung → Projektion auf 2 oder 3 Dimensionen, z. B. gelernte Bildmerkmale</li><li>Vorverarbeitung für Machine Learning → Dekorrelation, Reduktion redundanter Dimensionen (Feature Extraction)</li><li>Kompression und Rauschreduktion → Rekonstruktion nur aus den wichtigsten Hauptkomponenten</li></ul>DINOv3-Beispiel: Die 384-dimensionalen Merkmale werden per PCA auf 3 Kanäle (RGB) projiziert. Gleiche Farbe bedeutet ähnliche Semantik.`
  },
  {
    id: "k6-21", k: 6, typ: "aufzaehlen", folie: "F22",
    frage: "Welche Daten hat man beim Unsupervised Learning im Gegensatz zum Supervised Learning? Nenne die zwei Anwendungen in Robotik und Bildverarbeitung aus der Vorlesung.",
    hinweis: "Datenvergleich und genau zwei Anwendungen.",
    antwort: String.raw`Supervised: $(x, y)$, also Features und eine bekannte richtige Ausgabe. Unsupervised: nur $x$. Das Modell soll selbst Strukturen in den Daten erkennen, das führt zu einer Reduktion der Dimension von $x$. <ul><li><strong>Clustering:</strong> Zuordnung von Messdaten in Gruppen (Cluster), Reduktion der Daten auf eine Integer-Clusterzuordnung</li><li><strong>Gelernte Merkmale:</strong> Hauptkomponentenanalyse (PCA), Dimensionsreduktion der Daten (Achtung: Informationsverlust)</li></ul>`
  },
  {
    id: "k6-22", k: 6, typ: "aufzaehlen", folie: "F24–F25",
    frage: "Clustering am Beispiel von Immobilien: Durch welche zwei Features wird ein Haus beschrieben, welche drei Gruppen könnte das Verfahren finden und was ist dabei wichtig?",
    hinweis: "Zwei Features, drei Gruppen, zwei wichtige Punkte.",
    antwort: String.raw`Features: Wohnfläche und Verkaufspreis. Mögliche Gruppen: <ul><li>kleine Wohnungen</li><li>mittlere Häuser</li><li>große Immobilien</li></ul>Wichtig ist: Diese Gruppen sind nicht vorgegeben. Sie werden nur aus den Features erkannt.`
  },
  {
    id: "k6-23", k: 6, typ: "aufzaehlen", folie: "F31",
    frage: "Was ist die PCA laut Vorlesung? Nenne die drei Eigenschaften der PCA in der Praxis.",
    hinweis: "Definition und genau drei Punkte.",
    antwort: String.raw`Die PCA ist eine lineare Projektion in einen niedrigdimensionalen Raum. Sie minimiert den quadratischen Fehler der Projektion. Das Ergebnis sind Daten mit niedrigerer Dimension, die dekorreliert sind. <ul><li>Sie lernt eine lineare Projektion aus den Trainingsdaten (Unsupervised Learning).</li><li>Die Hauptkomponenten liegen entlang maximaler Varianz.</li><li>Die Projektion ist auf neue Samples anwendbar.</li></ul>`
  },
  {
    id: "k6-24", k: 6, typ: "definition", folie: "F33",
    frage: "Gib für die PCA die Dimensionen von $\\mathbf x_n$, $\\boldsymbol\\mu$, $\\boldsymbol\\Sigma$, $\\mathbf u_j$, $\\mathbf W$ und $\\mathbf z$ an und erkläre $N$, $D$, $d$ und $\\lambda_j$.",
    antwort: String.raw`$N$ Anzahl der Datenpunkte, $D$ ursprüngliche Dimension, $d$ reduzierte Dimension mit $d \lt D$. <ul><li>$\mathbf x_n \in \mathbb R^D$: $n$-ter Datenpunkt</li><li>$\boldsymbol\mu \in \mathbb R^D$: Mittelwert der Daten</li><li>$\boldsymbol\Sigma \in \mathbb R^{D\times D}$: Kovarianzmatrix</li><li>$\mathbf u_j \in \mathbb R^D$: $j$-te Hauptkomponente bzw. Projektionsrichtung</li><li>$\mathbf W \in \mathbb R^{D\times d}$: Projektionsmatrix aus $d$ Hauptkomponenten</li><li>$\mathbf z \in \mathbb R^d$: reduzierte Darstellung eines Datenpunktes</li></ul>$\lambda_j$ ist der zugehörige Eigenwert bzw. die erklärte Varianz.`
  }
);
