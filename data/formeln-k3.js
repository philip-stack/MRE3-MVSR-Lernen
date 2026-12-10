/* Formelblatt Kapitel 3. tex ist Display-LaTeX ohne Begrenzer. */
window.FORMELN = window.FORMELN || [];
window.FORMELN.push({
  k: 3, titel: "Merkmalerkennung",
  items: [
    { name: "Ableitung, diskret", tex: String.raw`\frac{\partial f}{\partial x} = \lim_{\Delta x\to 0}\frac{f(x) - f(x-\Delta x)}{\Delta x} \;\approx\; f(x) - f(x-1)`, sym: "Δx = 1, kleinste Änderung ist ein Pixel" },
    { name: "Drei Differenzen (F8)", tex: String.raw`f(x) - f(x-1),\quad f(x) - f(x+1),\quad f(x+1) - f(x-1)`, sym: "dritte ist die Central Difference, typisch implementiert", quirk: "Variante 2 hat gegenüber der üblichen Vorwärtsdifferenz f(x+1) − f(x) das umgekehrte Vorzeichen. Die Central Difference steht ohne Faktor 1/2." },
    { name: "Gradient", tex: String.raw`\nabla f(x,y) = \begin{pmatrix} \partial f/\partial x \\ \partial f/\partial y \end{pmatrix} = \begin{pmatrix} f'_x \\ f'_y \end{pmatrix}`, sym: "partielle Ableitungen des Graustufenbilds" },
    { name: "Betrag und Richtung", tex: String.raw`|\nabla f| = \sqrt{(f'_x)^2 + (f'_y)^2},\qquad \theta = \operatorname{atan2}(f'_x,\ f'_y)`, sym: "Kantenstärke und Kantenrichtung", quirk: "Folie schreibt atan2(f'x, f'y). Üblich ist atan2(f'y, f'x)." },
    { name: "Kernel F8 (1-1-1)", tex: String.raw`K_x = \begin{bmatrix} -1 & 0 & 1 \\ -1 & 0 & 1 \\ -1 & 0 & 1 \end{bmatrix},\quad K_y = \begin{bmatrix} -1 & -1 & -1 \\ 0 & 0 & 0 \\ 1 & 1 & 1 \end{bmatrix}`, sym: "Central Difference als Kernel, in der Literatur Prewitt", quirk: "steht unter dem Titel »Sobel Kernel«" },
    { name: "Sobel-Kernel (F9)", tex: String.raw`K_x = \begin{bmatrix} -1 & 0 & 1 \\ -2 & 0 & 2 \\ -1 & 0 & 1 \end{bmatrix},\quad K_y = \begin{bmatrix} -1 & -2 & -1 \\ 0 & 0 & 0 \\ 1 & 2 & 1 \end{bmatrix}`, sym: "aktuelle Position mehr gewichten" },
    { name: "Gradientenbilder", tex: String.raw`G_x = K_x * I,\qquad G_y = K_y * I`, sym: "∗ Faltung, praktisch als Korrelation gerechnet" },
    { name: "Normalisierung", tex: String.raw`G_{x/y}(\text{row},\text{col}) := \frac{G_{x/y}(\text{row},\text{col}) - \min}{\max - \min}\cdot 255`, sym: "für die Darstellung, Ergebnis 0 bis 255" },
    { name: "Gaussian Smoothing", tex: String.raw`\mathcal I_{\text{smoothed}} = K_{\text{gauss}} * \mathcal I`, sym: "erster Schritt von Canny" },
    { name: "Canny-Schwellen", tex: String.raw`|\nabla f| \ge \text{maxVal}:\ \text{Kante},\quad \text{minVal} \le |\nabla f| < \text{maxVal}:\ \text{nur wenn verbunden}`, sym: "unter minVal verworfen (Regel aus dem OpenCV-Tutorial)" },
    { name: "Linie", tex: String.raw`y = k\cdot x + d`, sym: "k Steigung, d Abschnitt auf der y-Achse", quirk: "Folie F20: »Steigung k: Δx/Δy«, üblich Δy/Δx" },
    { name: "Polarform (1)", tex: String.raw`y = -\frac{\cos\theta}{\sin\theta}\,x + \frac{r}{\sin\theta}`, sym: "Rücktransformation aus dem Hough-Raum" },
    { name: "Polarform (2)", tex: String.raw`r = x\cos\theta + y\sin\theta`, sym: "r Abstand zum Ursprung (d der hesseschen Normalform), θ Winkel des Normalvektors" },
    { name: "Hough-Beispiel", tex: String.raw`(1,1),(2,2),(3,3):\ r = 0,\ \theta = \tfrac{3\pi}{4}\ \Rightarrow\ y = x`, sym: "Schnittpunkt der drei Sinuskurven" },
    { name: "Kreis (3)", tex: String.raw`(x - a)^2 + (y - b)^2 = r^2,\qquad a = x \pm \sqrt{r^2 - (y - b)^2}`, sym: "Mittelpunkt (a b)ᵀ, Radius muss bekannt sein" },
    { name: "Template Matching", tex: String.raw`r(x,y) = \sum_{x'\in C',\,y'\in R'} \big(T(x',y') - I(x + x',\ y + y')\big)^2\quad \forall\, x \in C,\ y \in R`, sym: "T ∈ ℝ^(R'×C'×CH) Template, I ∈ ℝ^(R×C×CH) Bild, R' ≪ R, C' ≪ C. Minimum von r ist der beste Match" }
  ]
});
