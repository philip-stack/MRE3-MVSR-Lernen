/* Formelblatt Kapitel 7. tex ist Display-LaTeX ohne Begrenzer. */
window.FORMELN = window.FORMELN || [];
window.FORMELN.push({
  k: 7, titel: "Visual Servoing",
  items: [
    { name: "Visueller Fehler", tex: String.raw`\mathbf e(t) = \mathbf s(t) - \mathbf s^*,\quad \mathbf e \to \mathbf 0`, sym: "s aktueller, s* gewünschter visueller Zustand" },
    { name: "Kamerageschwindigkeit", tex: String.raw`\mathbf v_c = (v_x\ v_y\ v_z\ \omega_x\ \omega_y\ \omega_z)^T`, sym: "6 Freiheitsgrade" },
    { name: "Interaction Matrix", tex: String.raw`\dot{\mathbf s} = \mathbf L_s\,\mathbf v_c`, sym: "L_s Image Jacobian, lokal gültig" },
    { name: "Lokale Strecke (Laplace)", tex: String.raw`\mathbf G_S(s) = \tfrac{1}{s}\,\mathbf L_s`, sym: "1/s Integration der Merkmalsgeschwindigkeit" },
    { name: "Normalisierte Koordinaten", tex: String.raw`x = \tfrac{X}{Z},\quad y = \tfrac{Y}{Z}`, sym: "Punkt P^c = (X, Y, Z) im Kamerasystem" },
    { name: "Bildpunktgeschwindigkeit", tex: String.raw`(\dot x,\ \dot y)^T = \mathbf L_p\,\mathbf v_c`, sym: "L_p Interaction Matrix eines Punktes" },
    { name: "Interaction Matrix eines Punktes", tex: String.raw`\mathbf L_p = \begin{bmatrix} -\frac{1}{Z} & 0 & \frac{x}{Z} & xy & -(1+x^2) & y \\ 0 & -\frac{1}{Z} & \frac{y}{Z} & 1+y^2 & -xy & -x \end{bmatrix}`, sym: "2×6, Translationsterme hängen von Z ab, Rotationsterme nicht" },
    { name: "Herleitung", tex: String.raw`\dot{\mathbf e} = -\lambda\mathbf e,\ \ \dot{\mathbf e} = \mathbf L_s\mathbf v_c \ \Rightarrow\ \mathbf v_c = -\lambda\,\mathbf L_s^{+}\,\mathbf e`, sym: "λ Verstärkung, L⁺ Pseudoinverse" },
    { name: "Exponentieller Abbau", tex: String.raw`\mathbf e(t) = \mathbf e_0\, e^{-\lambda t}`, sym: "Zeitkonstante 1/λ" },
    { name: "PBVS Fehler", tex: String.raw`\mathbf e_p = \begin{pmatrix}{}^{c^*}\mathbf t_c\\ \theta\mathbf u\end{pmatrix},\quad \dot{\mathbf e}_p = \mathbf L_p\mathbf v_c,\quad \mathbf L_p = \begin{bmatrix}\mathbf R & \mathbf 0\\ \mathbf 0 & \mathbf L_{\theta u}\end{bmatrix}`, sym: "θu Achse-Winkel des Rotationsfehlers" },
    { name: "L_θu", tex: String.raw`\mathbf L_{\theta u} = \mathbf I_3 - \tfrac{\theta}{2}[\mathbf u]_\times + \Big(1 - \tfrac{\operatorname{sinc}\theta}{\operatorname{sinc}^2(\theta/2)}\Big)[\mathbf u]_\times^2`, sym: "[u]× Kreuzproduktmatrix" },
    { name: "PBVS Regelgesetz", tex: String.raw`\mathbf v_c = -\lambda\,\mathbf L_p^{-1}\,\mathbf e_p`, sym: "L_p quadratisch, daher echte Inverse" },
    { name: "Latenter Raum", tex: String.raw`\mathbf z = f_\theta(\mathbf I),\ \ \mathbf z^* = f_\theta(\mathbf I^*),\ \ \mathbf e_z = \mathbf z - \mathbf z^*,\ \ \mathbf v_c = -\lambda\,\mathbf L_z^{+}\,\mathbf e_z`, sym: "gelernter Encoder f_θ mit Netzparametern θ" },
    { name: "ViT-Features", tex: String.raw`\mathbf F = f_\theta(\mathbf I),\quad \mathbf F^* = f_\theta(\mathbf I^*)`, sym: "Patch-Features eines vortrainierten ViT (z. B. DINO), Matching über Cosine Similarity" }
  ]
});
