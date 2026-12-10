/* Fragen zu Kapitel 8, Deep Learning. Antworten sind HTML, Formeln in $…$ bzw. $$…$$. */
window.FRAGEN = window.FRAGEN || [];
window.FRAGEN.push(
  {
    id: "k8-01", k: 8, typ: "vergleich", folie: "F4",
    frage: "Vergleiche Supervised, Unsupervised und Reinforcement Learning anhand der verwendeten Daten und des Lernsignals.",
    antwort: String.raw`<table><tr><th></th><th>Daten</th><th>Lernsignal</th></tr><tr><td>Supervised</td><td>Trainingsdaten $X$ mit Label $y$</td><td>Fehler zwischen $y$ und vorausgesagtem $y'$</td></tr><tr><td>Unsupervised</td><td>nur $X$, kein Label</td><td>eigenständige Extrahierung von Struktur</td></tr><tr><td>Reinforcement</td><td>Zustand und Aktion</td><td>Erfolg ja/nein, Aktion abhängig vom Zustand</td></tr></table>`
  },
  {
    id: "k8-02", k: 8, typ: "vergleich", folie: "F5",
    frage: "Unterscheide Domain Shift und Overfitting. Nenne jeweils Ursache und Lösung laut Vorlesung.",
    antwort: String.raw`<strong>Domain Shift:</strong> Das Modell funktioniert auf Trainings- und Testdaten gut, in der echten Welt aber nicht. Ursache ist eine zu große Diskrepanz zwischen Datensätzen und Einsatzgebiet des Roboters. Lösung: neuer Datensatz, der das tatsächliche Problem abbildet.<br><strong>Overfitting:</strong> Niedriger Loss auf den Trainingsdaten, Voraussagen außerhalb des Trainings (Validierung, am Roboter) sind komplett falsch. Ursache: Das Modell lernt den Trainingsdatensatz auswendig. Lösung: weniger Modellkapazität, Regularisierung, Aufteilung des Trainingsdatensatzes.`
  },
  {
    id: "k8-03", k: 8, typ: "aufzaehlen", folie: "F6",
    frage: "In welche drei Teile wird der Datensatz aufgeteilt? Gib für jeden Teil den Zweck an.",
    hinweis: "Genau drei Teile mit Zweck nennen.",
    antwort: String.raw`<ol><li><strong>Trainingsset:</strong> Parameter des Modells anpassen.</li><li><strong>Validierungsset:</strong> unabhängig vom Trainingsset, Hyperparameter anpassen.</li><li><strong>Testset:</strong> unabhängig von beiden, Performance des Modells testen.</li></ol>So wird die Generalisierungsfähigkeit auf ungesehenen Daten geprüft. Validierungs- und Testset sind in der Literatur häufig umgekehrt benannt.`
  },
  {
    id: "k8-04", k: 8, typ: "erklaeren", folie: "F8",
    frage: "Erkläre Underfitting, Fitting und Overfitting am Beispiel eines Polynomfits. Wie erkennt man Overfitting?",
    antwort: String.raw`Underfitting: Das Modell ist zu einfach, z. B. eine Gerade (Grad 1) für gekrümmte Daten. Trainings- und Validierungsfehler sind hoch. Fitting: Die Kapazität passt (auf der Folie Grad 2). Overfitting: Das Modell hat zu viel Kapazität (auf der Folie Grad 9). Es läuft durch die Trainingspunkte und schwingt dazwischen stark. Man erkennt es daran, dass der Trainingsfehler klein, der Fehler auf Validierungsdaten aber groß ist. Tiefe Modelle haben mehr Kapazität, deshalb verstärkt sich dieses Problem.`
  },
  {
    id: "k8-05", k: 8, typ: "definition", folie: "F10",
    frage: "Definiere Deep Learning. Was bedeutet »deep« und welche Ziele nennt die Vorlesung?",
    antwort: String.raw`Deep Learning nutzt mehrschichtige neuronale Netze zur Modellierung komplexer Abhängigkeiten, mit großen Datensätzen und Backpropagation. »Deep« bedeutet Tiefe, also mehrere versteckte Schichten. Ziel ist das Lernen aus Messdaten bzw. Rohdaten: Extrahierung von Deskriptoren, Feature Matching und Generierung von Roboter-Stellgrößen.`
  },
  {
    id: "k8-06", k: 8, typ: "erklaeren", folie: "F11",
    frage: "Was beschreibt die Fehlerfunktion? Wie lässt sie sich je nach Anzahl der Parameter darstellen und warum braucht man bei tiefen Modellen Backpropagation?",
    antwort: String.raw`Der Loss bewertet, wie gut das Modell die Trainingsdaten beschreibt. Er hängt von Modellparametern und Trainingsdaten ab. Die Parameter werden so angepasst, dass der Fehler minimal wird (globales Minimum). Darstellung: 1 Parameter → Linie, 2 Parameter → Ebene (Fläche), ab 3 Parametern nicht mehr geometrisch darstellbar. Bei tiefen Modellen sind nicht alle Parameter direkt am Ausgang beobachtbar. Backpropagation löst das.`
  },
  {
    id: "k8-07", k: 8, typ: "aufzaehlen", folie: "F13",
    frage: "Beschreibe das Vorgehen von Gradient Descent in drei Schritten und gib die Update-Regel an.",
    hinweis: "Drei Schritte und die Formel mit Symbolerklärung.",
    antwort: String.raw`<ol><li>Partielle Ableitung der Fehlerfunktion nach jedem Modellparameter (= Gradient).</li><li>Aktualisierung jedes Parameters in Richtung des geringsten Fehlers.</li><li>Anpassung in sehr kleinen Schritten (= Lernrate $\eta$).</li></ol>$$\theta_{t+1} = \theta_t - \eta\,\nabla_\theta L(\theta_t)$$ $\theta$ Modellparameter, $\nabla$ Gradient, $L$ Loss-Funktion, $t$ Optimierungsschritt.`
  },
  {
    id: "k8-08", k: 8, typ: "rechnen", folie: "F13",
    frage: "Eine Gerade $\\hat y = kx + d$ soll an die Punkte $(0, 2)$, $(1, 3)$, $(2, 6)$ angepasst werden. Loss ist der mittlere quadratische Fehler $L = \\frac{1}{n}\\sum (kx_i + d - y_i)^2$. Start bei $k = 0$, $d = 0$, Lernrate $\\eta = 0{,}1$. Berechne einen Schritt Gradient Descent und den Loss vorher und nachher.",
    hinweis: "Rechenweg angeben. Die MSE-Formel ist vorgegeben, sie steht nicht auf den Folien.",
    antwort: String.raw`Residuen $r_i = kx_i + d - y_i = (-2,\ -3,\ -6)$. Loss vorher $L = \frac{4 + 9 + 36}{3} = 16{,}33$.<br>Gradient: $$\frac{\partial L}{\partial k} = \frac{2}{3}\sum r_i x_i = \frac{2}{3}(0 - 3 - 12) = -10, \qquad \frac{\partial L}{\partial d} = \frac{2}{3}\sum r_i = \frac{2}{3}(-11) = -7{,}33$$ Update: $$k_1 = 0 - 0{,}1\cdot(-10) = 1, \qquad d_1 = 0 - 0{,}1\cdot(-7{,}33) = 0{,}733$$ Neue Residuen $(-1{,}267,\ -1{,}267,\ -3{,}267)$, Loss nachher $L = \frac{1{,}604 + 1{,}604 + 10{,}671}{3} = 4{,}63$.`
  },
  {
    id: "k8-09", k: 8, typ: "herleiten", folie: "F15–F16",
    frage: "Zeige, dass ein MLP aus zwei linearen Schichten ohne Aktivierungsfunktion nur eine lineare Funktion darstellt. Wie löst man das?",
    hinweis: "Mit Formeln argumentieren.",
    antwort: String.raw`$$W_2(W_1\mathbf x + \mathbf b_1) + \mathbf b_2 = (W_2W_1)\mathbf x + (W_2\mathbf b_1 + \mathbf b_2) = W'\mathbf x + \mathbf b'$$ Das ist wieder eine einzige lineare Schicht. Jede weitere Schicht ändert daran nichts. Das Netz ist eine Linearkombination linearer Funktionen. Lösung: nach jeder Schicht eine nichtlineare Aktivierungsfunktion $\sigma$, typisch ReLU oder Tanh: $\mathbf h = \sigma(W\mathbf x + \mathbf b)$. Durch Tiefe entstehen dann hierarchische Repräsentationen.`
  },
  {
    id: "k8-10", k: 8, typ: "rechnen", folie: "F16",
    frage: "Berechne den Ausgang $\\mathbf h = \\sigma(W\\mathbf x + \\mathbf b)$ mit $\\sigma = $ ReLU für $\\mathbf x = (2,\\ -1)^T$, $W = \\begin{bmatrix}1 & 3\\\\ -2 & 1\\\\ 0{,}5 & 2\\end{bmatrix}$ und $\\mathbf b = (2,\\ 1,\\ 0)^T$.",
    hinweis: "Rechenweg angeben. ReLU(z) = max(0, z).",
    antwort: String.raw`$$W\mathbf x + \mathbf b = \begin{pmatrix}1\cdot2 + 3\cdot(-1) + 2\\ -2\cdot2 + 1\cdot(-1) + 1\\ 0{,}5\cdot2 + 2\cdot(-1) + 0\end{pmatrix} = \begin{pmatrix}1\\ -4\\ -1\end{pmatrix}$$ ReLU elementweise: $$\mathbf h = \begin{pmatrix}\max(0, 1)\\ \max(0, -4)\\ \max(0, -1)\end{pmatrix} = \begin{pmatrix}1\\0\\0\end{pmatrix}$$ $W$ hat drei Zeilen, also hat die Schicht drei Neuronen. Zwei davon sind für diesen Eingang inaktiv.`
  },
  {
    id: "k8-11", k: 8, typ: "vergleich", folie: "F17",
    frage: "Nenne die drei Architekturfamilien aus der Vorlesung mit Beispielen und beschreibe ihren Informationsfluss.",
    antwort: String.raw`<table><tr><th>Familie</th><th>Beispiele</th><th>Informationsfluss</th></tr><tr><td>Feedforward</td><td>MLP</td><td>reine Vorwärtsrichtung</td></tr><tr><td>Rekurrent</td><td>RNN, LSTM, GRU</td><td>Rückkopplung für Sequenzen</td></tr><tr><td>Residual</td><td>ResNet</td><td>überbrückende Verbindungen parallel zu Schichten</td></tr></table>Motivation: MLPs haben Probleme mit Skalierbarkeit, Lokalität der Daten und Informationserhaltung.`
  },
  {
    id: "k8-12", k: 8, typ: "aufzaehlen", folie: "F18",
    frage: "Ein Bild $H \\times W \\times 3$ wird für ein MLP zu einem Vektor geflattet. Nenne drei Probleme dieses Vorgehens.",
    hinweis: "Genau drei Probleme nennen.",
    antwort: String.raw`<ol><li>Die Nachbarschaft im Bild geht verloren.</li><li>Benachbarte Pixel werden als beliebige Dimensionen behandelt.</li><li>Die Parameterzahl der Eingangsschicht skaliert mit der Bildauflösung.</li></ol>Folge: keine Geometrie bzw. Lokalität in der Architektur. Benachbarte Pixel sind nicht benachbarte Einträge.`
  },
  {
    id: "k8-13", k: 8, typ: "rechnen", folie: "F18",
    frage: "Ein RGB-Bild mit $128 \\times 128$ Pixeln wird geflattet und in eine voll vernetzte Schicht mit 512 Neuronen gegeben. Wie lang ist der Eingangsvektor und wie viele Parameter (Gewichte und Bias) hat die Schicht?",
    hinweis: "Eigene Rechenaufgabe zum Folieninhalt. Rechenweg angeben.",
    antwort: String.raw`Länge: $128 \cdot 128 \cdot 3 = 49\,152$.<br>Parameter: $49\,152 \cdot 512 + 512 = 25\,165\,824 + 512 = 25\,166\,336$, also rund $2{,}5 \cdot 10^7$. Das zeigt, warum die Parameterzahl der Eingangsschicht mit der Auflösung skaliert.`
  },
  {
    id: "k8-14", k: 8, typ: "erklaeren", folie: "F19–F20",
    frage: "Was zeichnet ein CNN aus und wo liegt seine Einschränkung? Was ist die Lösung laut Vorlesung?",
    antwort: String.raw`Ein CNN verwendet gelernte Filter (Kernels) mit lokalen rezeptiven Feldern und geteilten Gewichten. Am Ende steht ein voll vernetztes MLP für die Voraussage (z. B. VGG16). Einschränkung: Ein Kernel sieht pro Schicht nur eine lokale Region, z. B. $3\times3$. Globale Zusammenhänge entstehen erst indirekt durch viele gestapelte Schichten. CNNs sind deshalb gut für lokale Muster wie Kanten und Texturen, aber schwach bei szenenweitem Kontext und globalen Abhängigkeiten. Lösung: Attention, also globale Beziehungen über das gesamte Eingangsbild.`
  },
  {
    id: "k8-15", k: 8, typ: "definition", folie: "F21",
    frage: "Gib die Formel der Scaled Dot-Product Attention an, erkläre die Symbole und nenne drei Eigenschaften des Transformers.",
    antwort: String.raw`$$\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V$$ $Q$ Query, $K$ Key, $V$ Value: lineare Projektionen der Eingabe. $d_k$ Dimension der Keys. Die Softmax-Gewichte geben an, wie stark Token $i$ Token $j$ nutzen darf.<br>Eigenschaften: globale Abhängigkeiten in einer Schicht, parallelisierbar (kein sequentieller RNN-Schritt), Multi-Head mit mehreren Attention-Heads parallel.`
  },
  {
    id: "k8-16", k: 8, typ: "rechnen", folie: "F21",
    frage: "Eine Query hat mit drei Keys die Skalarprodukte $\\mathbf q\\cdot\\mathbf k_j = (2,\\ 4,\\ 0)$, die Dimension ist $d_k = 4$. Die Values sind $v_1 = 10$, $v_2 = 20$, $v_3 = 30$. Berechne die Attention-Gewichte und den Ausgang.",
    hinweis: "Rechenweg angeben. Werte auf drei Stellen runden.",
    antwort: String.raw`Skalieren mit $\sqrt{d_k} = 2$: $s = (1,\ 2,\ 0)$.<br>Exponentieren: $e^1 = 2{,}718$, $e^2 = 7{,}389$, $e^0 = 1$. Summe $11{,}107$.<br>Gewichte: $\alpha = (0{,}245,\ 0{,}665,\ 0{,}090)$.<br>Ausgang: $0{,}245\cdot10 + 0{,}665\cdot20 + 0{,}090\cdot30 = 2{,}45 + 13{,}30 + 2{,}70 = 18{,}45$.`
  },
  {
    id: "k8-17", k: 8, typ: "erklaeren", folie: "F22–F23",
    frage: "Wie wird beim Vision Transformer aus einem Bild eine Token-Sequenz? Welche Rolle haben CLS-Token und Patch-Token im Output? Wie viele Tokens entstehen bei $224 \\times 224$ und Patches $16\\times16$?",
    antwort: String.raw`Das Bild wird in nicht überlappende Patches zerschnitten, z. B. $16\times16$. Jeder Patch wird geflattet und linear projiziert → Patch-Token. Lernbare Positional Embeddings geben Reihenfolge bzw. Lage an. Am Sequenzanfang steht ein zusätzlicher lernbarer CLS-Token. Er aggregiert über Attention die globale Bildinformation.<br>Output: CLS → globale Beschreibung (z. B. Klassifizierung), Patch → lokale Beschreibung des Patches (z. B. Segmentierung).<br>Tokens (eigene Rechnung): $(224/16)^2 + 1 = 14^2 + 1 = 197$.`
  },
  {
    id: "k8-18", k: 8, typ: "vergleich", folie: "F26–F29",
    frage: "Vergleiche LLM, VLM und VLA: Aufbau, was sie können und was ihnen fehlt.",
    antwort: String.raw`<table><tr><th></th><th>Aufbau</th><th>kann</th><th>fehlt</th></tr><tr><td>LLM</td><td>Transformer-Decoder auf Text, Next-Token-Prediction</td><td>Anweisungen, Planen, Weltwissen aus Text</td><td>Sensorzugang (Bild, Kraft, Pose), physisches/räumliches Verständnis</td></tr><tr><td>VLM</td><td>Vision-Encoder (z. B. CLIP) + LLM, Post-Training mit VQA</td><td>Semantik: Objekte, Relationen, Anweisungen im Bildkontext</td><td>Stellgrößen für den Roboter, räumliches Verständnis</td></tr><tr><td>VLA</td><td>VLM + Action Head (Policy)</td><td>Stellgrößen direkt aus Sensordaten, Bildern und Textanweisung</td><td>geometrische Stabilitätsgarantien, Interpretierbarkeit</td></tr></table>`
  },
  {
    id: "k8-19", k: 8, typ: "mc", folie: "F30",
    frage: "Wie wird der Action Head eines VLA laut Vorlesung hauptsächlich trainiert?",
    optionen: ["Self-Supervised durch Next-Token-Prediction auf Text", "kontrastiv auf Bild-Text-Paaren", "Supervised Imitation (Behaviour Cloning) mit Demonstrationen $(o_t, \\ell) \\mapsto a_t$", "ausschließlich mit Reinforcement Learning am realen Roboter"],
    richtig: 2,
    antwort: String.raw`Der Action Head lernt durch Behaviour Cloning aus Demonstrationen $(o_t, \ell) \mapsto a_t$ mit Beobachtung $o$, Sprache $\ell$ und Aktion $a$. Das LLM lernt Self-Supervised, der Vision- bzw. VLM-Teil supervised bzw. kontrastiv. Reinforcement Learning ist optional. Ein Modell, mehrere Lernarten gestapelt.`
  },
  {
    id: "k8-20", k: 8, typ: "vergleich", folie: "F32",
    frage: "Ordne VLA-Regelung gegenüber klassischem Visual Servoing ein. Nenne Vor- und Nachteile von VLAs.",
    antwort: String.raw`<strong>Vorteile VLA:</strong> Aufgabenstellung in natürlicher Sprache, Multi-Task, LLM-Prior. Eine Policy statt vieler händisch modellierter Servos.<br><strong>Nachteile/Risiken:</strong> datenhungrig, Umgang mit Domain Shift, Verifizierung und Sicherheit. Keine geometrischen Stabilitätsgarantien wie beim klassischen Visual Servoing.<br><strong>Einordnung:</strong> VS hat explizite Bildfehler, ist oft lokal präzise und interpretierbar. VLA ist semantisch flexibel, aber ein Black-Box-Regler. VLA ist eine Ergänzung, kein Ersatz. Hybridansätze sind interessant.`
  },
  {
    id: "k8-21", k: 8, typ: "vergleich", folie: "F6",
    frage: "Unterscheide Parameter und Hyperparameter. Mit welchem Teil des Datensatzes wird jeweils angepasst?",
    antwort: String.raw`<strong>Parameter:</strong> Teile des Modells, die sich den Daten anpassen. Sie werden mit dem Trainingsset angepasst.<br><strong>Hyperparameter:</strong> Teile des Modells, die vom Anwender definiert werden, z. B. die Anzahl an Layern in einem neuronalen Netz. Sie werden mit dem Validierungsset angepasst.<br>Das Testset dient nur zum Testen der Performance auf ungesehenen Daten.`
  },
  {
    id: "k8-22", k: 8, typ: "erklaeren", folie: "F7",
    frage: "Warum ist beim Einsatz gelernter Modelle in der Robotik besondere Vorsicht nötig und wer trägt die Verantwortung?",
    antwort: String.raw`Machine- und Deep-Learning-Modelle in der Robotik steuern echte Hardware, die Menschen verletzen kann. Die Voraussagen gelernter Modelle sind deshalb stets zu hinterfragen. Modelle müssen getestet werden, bevor sie Hardware ansteuern. Robotiker*innen sind dafür verantwortlich, wie sich die von ihnen trainierten Modelle verhalten.`
  },
  {
    id: "k8-23", k: 8, typ: "erklaeren", folie: "F24",
    frage: "Wie wird das Foundation Model CLIP trainiert und was bedeutet »Language Grounding«?",
    antwort: String.raw`Datensatz: Millionen Bilder mit Textbeschreibungen. Ein Bild-Encoder (ViT) und ein Text-Encoder werden gemeinsam trainiert. Das Training nähert Bild- und Text-Embedding des gleichen Paares an und maximiert gleichzeitig den Abstand zu nicht zusammengehörigen Paaren (Folie: »zwischen Klassen«).<br><strong>Language Grounding:</strong> Bild- und Textencoder projizieren in einen gemeinsamen Raum. Ein Bild lässt sich so direkt mit Sprache vergleichen.`
  },
  {
    id: "k8-24", k: 8, typ: "aufzaehlen", folie: "F31",
    frage: "Nenne drei Punkte, mit denen π<sub>0.7</sub> laut Vorlesung Open-World-Generalisierung erreicht. Wo liegt die Grenze?",
    hinweis: "Genau drei Punkte und die Einschränkung nennen.",
    antwort: String.raw`<ol><li>sprachliche Zerlegung in semantische Teilaufgaben</li><li>Co-Training mit Roboter- und Webdaten</li><li>Haushaltsaufgaben in unbekannten Umgebungen</li></ol>Aufbau: VLM-Backbone + Action Expert, trainiert auf vielen Tasks und Roboterplattformen. Grenze: Generalisierung ist nicht beliebig. Trainings- und Testverteilung müssen ähnlich sein.`
  },
  {
    id: "k8-25", k: 8, typ: "erklaeren", folie: "F27",
    frage: "Wie wird ein LLM trainiert, warum ist das Self-Supervised und was fehlt einem LLM für die Robotik?",
    antwort: String.raw`Ein LLM ist ein Transformer-Decoder auf Textsequenzen. Es wird mit Next-Token-Prediction auf großen Textkorpora trainiert. Das ist Self-Supervised, weil das Label das nächste Token im Text selbst ist. Es braucht keine manuelle Annotation.<br>Resultat: Anweisungen, Planen und Weltwissen aus Text. Für die Robotik fehlt der direkte Sensorzugang (Bild, Kraft, Pose) und physisches bzw. räumliches Verständnis. Nächster Schritt ist das VLM.`
  },
  {
    id: "k8-26", k: 8, typ: "vergleich", folie: "F26",
    frage: "Vergleiche die bisherige bildbasierte Regelung mit der VLA-Regelung: Was geht hinein, was kommt heraus?",
    antwort: String.raw`<strong>Bisher (Visual Servoing):</strong> Fehler aus Bildmerkmalen → Stellgröße.<br><strong>Heute (VLA):</strong> Bild + Sprache → Stellgröße. Die Aufgabe kommt in natürlicher Sprache, z. B. »Stelle die Tasse auf den Teller«. Sensor sind Kamerabild(er), optional Propriozeption. Ausgang sind Roboteraktionen bzw. Trajektorien-Chunks.<br>Aufbau in drei Bausteinen: LLM (Next-Token-Prediction), VLM = LLM + Vision-Encoder, VLA = VLM + Action Head (Policy).`
  }
);
