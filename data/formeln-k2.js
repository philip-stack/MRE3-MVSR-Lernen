/* Formelblatt Kapitel 2. tex ist Display-LaTeX ohne Begrenzer. */
window.FORMELN = window.FORMELN || [];
window.FORMELN.push({
  k: 2, titel: "Grundlagen der Bildverarbeitung",
  items: [
    { name: "Kernel als Faltung (F13)", tex: String.raw`\left(\begin{bmatrix} a&b&c\\d&e&f\\g&h&i \end{bmatrix} * \begin{bmatrix} 1&2&3\\4&5&6\\7&8&9 \end{bmatrix}\right)_{[2,2]} = i\cdot1 + h\cdot2 + \dots + a\cdot9`, sym: "gewichtete Summe am Zentrum der 3×3-Region", quirk: "Formel dreht den Kernel (echte Faltung), Text nennt es Skalarprodukt (Korrelation). cv2.filter2D rechnet ohne Drehung." },
    { name: "Identität", tex: String.raw`\begin{bmatrix} 0&0&0\\0&1&0\\0&0&0 \end{bmatrix}`, sym: "keine Veränderung, Baseline" },
    { name: "Box Blur", tex: String.raw`\tfrac19 \begin{bmatrix} 1&1&1\\1&1&1\\1&1&1 \end{bmatrix}`, sym: "gleichgewichtete Mittelung" },
    { name: "Gaussian Blur", tex: String.raw`\tfrac1{16} \begin{bmatrix} 1&2&1\\2&4&2\\1&2&1 \end{bmatrix}`, sym: "natürlichere Glättung", quirk: "Folie: »Gewichtung fällt zur Mitte«. Gemeint: in der Mitte am größten, nach außen fallend." },
    { name: "Sharpening", tex: String.raw`\begin{bmatrix} 0&-1&0\\-1&5&-1\\0&-1&0 \end{bmatrix}`, sym: "Kanten verstärken, Gewichtssumme 1" },
    { name: "Sobel (Kanten)", tex: String.raw`\begin{bmatrix} -1&0&1\\-2&0&2\\-1&0&1 \end{bmatrix}`, sym: "Übergänge in x-Richtung, Gewichtssumme 0" },
    { name: "Binäre Segmentierung", tex: String.raw`M(x, y) = \begin{cases} 1 & \text{gehört zum Bereich} \\ 0 & \text{sonst} \end{cases}`, sym: "Entscheidung pro Pixel (F19), in OpenCV 255 / 0 (F33)" },
    { name: "Threshold (THRESH_BINARY)", tex: String.raw`\text{dst} = \begin{cases} 255 & \text{src} > 128 \\ 0 & \text{sonst} \end{cases}`, sym: "je Kanal, danach bitwise_and der drei Masken", quirk: "F28 sagt, Pixel unter 128 »werden weiß«. Laut Code werden sie 0, also schwarz." },
    { name: "Wertebereich", tex: String.raw`R_{min} < R < R_{max},\ G_{min} < G < G_{max},\ B_{min} < B < B_{max}`, sym: "Farbe gezielt isolieren", quirk: "F31 mit echten Ungleichungen. inRange prüft lower ≤ pixel ≤ upper." },
    { name: "inRange", tex: String.raw`\text{lower} \le \text{pixel} \le \text{upper}`, sym: "cv2.inRange(img, lower, upper) liefert Maske 255 / 0" },
    { name: "Grau in RGB und HSV", tex: String.raw`R \approx G \approx B \quad\Leftrightarrow\quad S \approx 0`, sym: "V trennt Schwarz, Grau und Weiß" },
    { name: "Bounding Box", tex: String.raw`(x,\ y,\ w,\ h),\quad \tfrac{w}{h} \gg 1`, sym: "Filter mit Vorwissen: groß, horizontal, breiter als hoch" }
  ]
});
