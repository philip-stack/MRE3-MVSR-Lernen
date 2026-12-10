/* Formelblatt Kapitel 1. tex ist Display-LaTeX ohne Begrenzer. */
window.FORMELN = window.FORMELN || [];
window.FORMELN.push({
  k: 1, titel: "Einführung",
  items: [
    { name: "Bild als Array", tex: String.raw`I \in \mathbb R^{H \times W \times C},\quad I[y, x]`, sym: "H Höhe, W Breite, C Kanäle (RGB 3, Grau 1), I[0,0] oben links, y Zeile, x Spalte" },
    { name: "Bildtypen", tex: String.raw`I[y,x] \in [0, 255],\quad I[y,x] = [R, G, B],\quad I[y,x] \in \{0, 1\}`, sym: "Grauwert-, RGB- und Binärbild" },
    { name: "Projektion", tex: String.raw`p = K \cdot [R \mid t] \cdot P_w`, sym: "R ∈ SO(3), t ∈ ℝ³ extrinsisch (6 DOF), K intrinsisch", quirk: "Folie schreibt Gleichheit. Korrekt gilt λ·p̃ = K[R|t]P̃_w in homogenen Koordinaten mit λ = Z_c." },
    { name: "Intrinsische Matrix", tex: String.raw`K = \begin{bmatrix} f_x & s & c_x \\ 0 & f_y & c_y \\ 0 & 0 & 1 \end{bmatrix}`, sym: "f_x, f_y Brennweite in Pixel, c_x, c_y Hauptpunkt, s Scherung (meist 0)", quirk: "Folie nennt c_x, c_y »Bildmitte«. Der Hauptpunkt liegt nur ungefähr dort." },
    { name: "Pixelkoordinaten (Eigenstudium)", tex: String.raw`u = f_x \frac{X}{Z} + c_x,\qquad v = f_y \frac{Y}{Z} + c_y`, sym: "X, Y, Z im Kamerasystem, X rechts, Y unten, Z vorne" },
    { name: "Radiale Verzeichnung (Eigenstudium)", tex: String.raw`r^2 = x^2 + y^2,\quad s = 1 + k_1 r^2 + k_2 r^4 + k_3 r^6,\quad u = f_x x s + c_x`, sym: "x = X/Z, y = Y/Z, k₁ < 0 tonnenförmig, k₁ > 0 kissenförmig" },
    { name: "Bayer-Aufteilung", tex: String.raw`G : R : B = 50\,\% : 25\,\% : 25\,\%`, sym: "mehr Grün wegen der Helligkeitswahrnehmung" },
    { name: "Stereo-Disparität", tex: String.raw`d = x_l - x_r`, sym: "horizontale Bildposition links und rechts in Pixel" },
    { name: "Stereo-Tiefe", tex: String.raw`Z = \frac{f \cdot B}{d}`, sym: "f Brennweite in Pixel, B Kameraabstand, großes d → nah" },
    { name: "Tiefenauflösung (eigene Ergänzung)", tex: String.raw`\Delta Z \approx \frac{Z^2}{f B}\,\Delta d`, sym: "Fehler wächst quadratisch mit der Entfernung" },
    { name: "RGB nach HSV (eigene Ergänzung)", tex: String.raw`V = M,\quad S = \frac{M - m}{M},\quad H = 60° \cdot \Big(\frac{R - G}{M - m} + 4\Big)\ \text{für } M = B`, sym: "M = max, m = min der Kanäle, analog für M = R bzw. M = G" }
  ]
});
