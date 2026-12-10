/* Formelblatt Kapitel 4. tex ist Display-LaTeX ohne Begrenzer. */
window.FORMELN = window.FORMELN || [];
window.FORMELN.push({
  k: 4, titel: "Merkmalverarbeitung",
  items: [
    { name: "Änderung im Patch (1)", tex: String.raw`f(\Delta x, \Delta y) = \sum_{x',y'\in W} \big(I(x',y') - I(\Delta x + x',\ \Delta y + y')\big)^2`, sym: "W Suchfenster, Verschiebung um Δx, Δy" },
    { name: "Taylor 1. Ordnung (2)", tex: String.raw`I(\Delta x + x',\ \Delta y + y') \approx I(x',y') + I_x\,\Delta x + I_y\,\Delta y`, sym: "I_x, I_y partielle Ableitungen" },
    { name: "Eingesetzt (3)", tex: String.raw`f(\Delta x, \Delta y) \approx \sum_{x',y'\in W} \big(I_x\,\Delta x + I_y\,\Delta y\big)^2`, sym: "I(x', y') hebt sich weg, Vorzeichen fällt durch das Quadrat weg" },
    { name: "Matrixform (4)", tex: String.raw`f(\Delta x, \Delta y) \approx (\Delta x\ \ \Delta y)\,\mathbf M \begin{pmatrix}\Delta x\\ \Delta y\end{pmatrix},\quad \mathbf M = \begin{bmatrix} \sum I_x^2 & \sum I_xI_y \\ \sum I_xI_y & \sum I_y^2 \end{bmatrix}`, sym: "Summen über das Fenster W" },
    { name: "Eigenwerte 2×2", tex: String.raw`\lambda_{1,2} = \frac{a + c}{2} \pm \sqrt{\Big(\frac{a - c}{2}\Big)^2 + b^2},\quad \mathbf M = \begin{bmatrix} a & b \\ b & c \end{bmatrix}`, sym: "beide klein Fläche, einer groß Kante, beide groß Ecke" },
    { name: "Harris-Antwort (Folie F12)", tex: String.raw`R = \lambda_1\lambda_2 - k(\lambda_1 - \lambda_2)^2`, sym: "k empirisch, typisch 0,04 bis 0,06", quirk: "Literatur: R = det M − k·(spur M)² = λ1λ2 − k(λ1 + λ2)²" },
    { name: "Harris-Antwort (Literatur)", tex: String.raw`R = \det\mathbf M - k\,(\operatorname{spur}\mathbf M)^2 = \lambda_1\lambda_2 - k(\lambda_1 + \lambda_2)^2`, sym: "ohne Eigenwertzerlegung berechenbar" },
    { name: "Shi-Tomasi", tex: String.raw`\min(\lambda_1, \lambda_2) > \lambda_{\min}\ \Rightarrow\ \text{Ecke}`, sym: "aus der Abbildung auf F13 abgeleitet" },
    { name: "SIFT-Deskriptor", tex: String.raw`4\cdot 4\ \text{Histogramme} \cdot 8\ \text{Bins} = 128,\quad \vec d \in \mathbb R^{128}`, sym: "16 Histogramme, ausgerichtet an der Hauptrichtung" },
    { name: "Euklidische Distanz (L2)", tex: String.raw`ED(\vec x, \vec y) = \lVert\vec x - \vec y\rVert_2 = \sqrt{\sum_{i=1}^{d} (x_i - y_i)^2}`, sym: "d = 128 bei SIFT" },
    { name: "Matching", tex: String.raw`\text{Match}(\vec d_i^*) = \arg\min_j ED(\vec d_i^*, \vec d_j),\quad ED \le \text{Schwellwert}`, sym: "d* gelernt, d gefunden, Schwellwert optional" }
  ]
});
