/* Formelblatt Kapitel 5. tex ist Display-LaTeX ohne Begrenzer. */
window.FORMELN = window.FORMELN || [];
window.FORMELN.push({
  k: 5, titel: "Pose Estimation",
  items: [
    { name: "6D-Pose", tex: String.raw` {}^{c}\mathbf T_o = \begin{bmatrix} \mathbf R & \mathbf t \\ \mathbf 0^T & 1 \end{bmatrix}`, sym: "Objekt → Kamera, 3 Rotations- und 3 Translationsfreiheitsgrade" },
    { name: "PnP", tex: String.raw`\operatorname{PnP}(\mathbf P_i, \mathbf p_i, \mathbf K) \rightarrow \mathbf R, \mathbf t`, sym: "P_i 3D-Objektpunkt, p_i gemessener Bildpunkt, K intrinsische Parameter" },
    { name: "PnP als Minimierung", tex: String.raw`\hat{\mathbf p}_i = \pi(\mathbf K, \mathbf R, \mathbf t, \mathbf P_i),\quad e_i = \lVert\mathbf p_i - \hat{\mathbf p}_i\rVert_2,\quad \min_{\mathbf R,\mathbf t}\sum_i e_i^2`, sym: "π Projektionsfunktion", quirk: "e_i ist hier ein Skalar, auf F10 und F13 ein Vektor" },
    { name: "Transformation ins Kamerasystem", tex: String.raw`\mathbf P_i^c = \mathbf R\,\mathbf P_i + \mathbf t = (X_i^c,\ Y_i^c,\ Z_i^c)^T`, sym: "R, t aktuelle Schätzung der Pose" },
    { name: "Perspektivische Projektion", tex: String.raw`\hat u_i = f_x\frac{X_i^c}{Z_i^c} + c_x,\qquad \hat v_i = f_y\frac{Y_i^c}{Z_i^c} + c_y`, sym: "f_x, f_y, c_x, c_y aus K, in px", quirk: "F12 schreibt u_i, v_i ohne Dach, gemeint ist die Projektion p̂_i" },
    { name: "Reprojektionsfehler", tex: String.raw`\mathbf e_i = \mathbf p_i - \hat{\mathbf p}_i = \begin{bmatrix} u_i - \hat u_i \\ v_i - \hat v_i \end{bmatrix},\qquad E = \sum_i \lVert\mathbf e_i\rVert^2`, sym: "E in px²" },
    { name: "Pose-Inkrement", tex: String.raw`\Delta\boldsymbol\xi = \begin{bmatrix} \Delta r_x & \Delta r_y & \Delta r_z & \Delta t_x & \Delta t_y & \Delta t_z \end{bmatrix}^T`, sym: "kleine Rotation Δr und Translation Δt" },
    { name: "Projektions-Jacobian", tex: String.raw`\mathbf J_\pi = \frac{\partial(\hat u,\hat v)}{\partial(X,Y,Z)} = \begin{bmatrix} \frac{f_x}{Z} & 0 & -\frac{f_x X}{Z^2} \\ 0 & \frac{f_y}{Z} & -\frac{f_y Y}{Z^2} \end{bmatrix}`, sym: "2×3, X, Y, Z im Kamerasystem", quirk: "ohne Hochindex c geschrieben, gemeint ist P^c" },
    { name: "Ableitung nach der Pose", tex: String.raw`\delta\mathbf P^c = -[\mathbf P^c]_\times\Delta\mathbf r + \Delta\mathbf t,\qquad \frac{\partial\mathbf P^c}{\partial\boldsymbol\xi} = \begin{bmatrix} -[\mathbf P^c]_\times & \mathbf I \end{bmatrix}`, sym: "3×6" },
    { name: "Kreuzproduktmatrix", tex: String.raw`[\mathbf P^c]_\times = \begin{bmatrix} 0 & -Z & Y \\ Z & 0 & -X \\ -Y & X & 0 \end{bmatrix}`, sym: "[P]× a = P × a" },
    { name: "Jacobian eines Punktes", tex: String.raw`\mathbf J_i = \mathbf J_\pi\begin{bmatrix} -[\mathbf P_i^c]_\times & \mathbf I \end{bmatrix} \in \mathbb R^{2\times6}`, sym: "Kettenregel ∂p̂/∂ξ = ∂p̂/∂P^c · ∂P^c/∂ξ" },
    { name: "Gestapelt", tex: String.raw`\mathbf J \in \mathbb R^{2N\times6},\qquad \mathbf e = (u_1 - \hat u_1,\ v_1 - \hat v_1,\ \dots,\ v_N - \hat v_N)^T`, sym: "N Korrespondenzen" },
    { name: "Linearisierung", tex: String.raw`\hat{\mathbf p}(\boldsymbol\xi + \Delta\boldsymbol\xi) \approx \hat{\mathbf p}(\boldsymbol\xi) + \mathbf J\Delta\boldsymbol\xi \ \Rightarrow\ \mathbf e \approx \mathbf J\Delta\boldsymbol\xi`, sym: "lokal lineares Problem" },
    { name: "Levenberg-Marquardt", tex: String.raw`\left(\mathbf J^T\mathbf J + \lambda\mathbf I\right)\Delta\boldsymbol\xi = \mathbf J^T\mathbf e,\qquad \boldsymbol\xi \leftarrow \boldsymbol\xi + \Delta\boldsymbol\xi`, sym: "JᵀJ Krümmung, Jᵀe Richtung der Fehlerreduktion, λ Dämpfung", quirk: "Addition nur symbolisch, die Rotation wird wie auf F22 multiplikativ aktualisiert" },
    { name: "Pose-Update", tex: String.raw`\Delta\mathbf R = \operatorname{Rodrigues}(\Delta\mathbf r),\quad \mathbf R_{neu} = \Delta\mathbf R\,\mathbf R,\quad \mathbf t_{neu} = \Delta\mathbf R\,\mathbf t + \Delta\mathbf t`, sym: "Δξ = (Δr, Δt)" },
    { name: "Rodrigues (eigene Ergänzung)", tex: String.raw`\Delta\mathbf R = \mathbf I + \sin\theta\,[\mathbf k]_\times + (1 - \cos\theta)[\mathbf k]_\times^2`, sym: "θ = ‖Δr‖, k = Δr/θ, nicht auf den Folien" },
    { name: "RANSAC-Konsens", tex: String.raw`N_{\text{inlier}} = \sum_i \mathbf 1\left(e_i < e_{\max}\right)`, sym: "Hypothese H_k = (R_k, t_k) mit größtem Konsens gewinnt" },
    { name: "Inlier und Outlier", tex: String.raw`\text{Inlier}: e_i < e_{\max},\qquad \text{Outlier}: e_i \ge e_{\max}`, sym: "e_i = ‖p_i − p̂_i‖₂" },
    { name: "Mittlerer Fehler der Inlier", tex: String.raw`e_{\text{mean}} = \frac{1}{N_{\text{inlier}}}\sum_{i\in\mathcal I}\lVert\mathbf p_i - \hat{\mathbf p}_i\rVert_2`, sym: "I Menge der Inlier" },
    { name: "RANSAC-Iterationen (eigene Ergänzung)", tex: String.raw`K \ge \frac{\ln(1 - p)}{\ln(1 - w^s)}`, sym: "p Erfolgswahrscheinlichkeit, w Inlier-Anteil, s Stichprobengröße, nicht auf den Folien" },
    { name: "ICP Zielfunktion", tex: String.raw`\min_{\mathbf R,\mathbf t}\sum_i \lVert\mathbf q_i - (\mathbf R\mathbf p_i + \mathbf t)\rVert^2,\qquad \mathbf p_i' = \mathbf R\mathbf p_i + \mathbf t`, sym: "p_i bewegte Wolke P, q_i nächster Nachbar in der Zielwolke Q" },
    { name: "Point-to-Point", tex: String.raw`e_i = \lVert\mathbf q_i - (\mathbf R\mathbf p_i + \mathbf t)\rVert,\qquad E = \sum_i e_i^2`, sym: "einfach, kann langsam konvergieren" },
    { name: "Point-to-Plane", tex: String.raw`e_i = \mathbf n_i^T\left(\mathbf q_i - (\mathbf R\mathbf p_i + \mathbf t)\right)`, sym: "n_i Normale am Zielpunkt, oft schnellere Konvergenz", quirk: "E = Σ e_i² steht auf F37 nicht" }
  ]
});
