/* Formelblatt Kapitel 6. tex ist Display-LaTeX ohne Begrenzer. */
window.FORMELN = window.FORMELN || [];
window.FORMELN.push({
  k: 6, titel: "Machine Learning",
  items: [
    { name: "Supervised Learning", tex: String.raw`f: X \mapsto y`, sym: "Trainingsdaten X mit Label y, Fehler aus Label y und Voraussage y′", quirk: "F7 schreibt die Voraussage als y′, ab F15 als ŷ" },
    { name: "Reinforcement Learning", tex: String.raw`(s_t,\ a_t) \rightarrow (s_{t+1},\ R_{t+1})`, sym: "Zustand, Aktion, neuer Zustand, Reward" },
    { name: "Lineare Regression", tex: String.raw`\hat y = wx + b`, sym: "w Steigung, b Achsenabschnitt" },
    { name: "Residual", tex: String.raw`y - \hat y`, sym: "Fehler für ein Haus" },
    { name: "Mean Squared Error", tex: String.raw`L = \frac{1}{N}\sum_{i=1}^{N}\left(y_i - \hat y_i\right)^2`, sym: "N Anzahl der Häuser" },
    { name: "Warum quadrieren", tex: String.raw`(+20) + (-20) = 0,\qquad 20^2 + (-20)^2 = 800`, sym: "Fehler heben sich nicht auf, große Fehler zählen mehr" },
    { name: "Gradienten (eigene Ergänzung)", tex: String.raw`\frac{\partial L}{\partial w} = -\frac{2}{N}\sum_i x_i(y_i - \hat y_i),\quad \frac{\partial L}{\partial b} = -\frac{2}{N}\sum_i (y_i - \hat y_i)`, sym: "Schritt w ← w − η ∂L/∂w, nicht auf den Folien" },
    { name: "k-Means (eigene Ergänzung)", tex: String.raw`c(\mathbf x_n) = \arg\min_j \lVert\mathbf x_n - \boldsymbol\mu_j\rVert,\qquad \boldsymbol\mu_j = \frac{1}{|C_j|}\sum_{\mathbf x_n\in C_j}\mathbf x_n`, sym: "Schritte 3 und 4 des Ablaufs von F29 als Formel" },
    { name: "Mittelwert und Zentrierung", tex: String.raw`\boldsymbol\mu = \frac{1}{N}\sum_{n=1}^{N}\mathbf x_n,\qquad \tilde{\mathbf x}_n = \mathbf x_n - \boldsymbol\mu`, sym: "x_n ∈ ℝ^D" },
    { name: "Kovarianzmatrix", tex: String.raw`\boldsymbol\Sigma = \frac{1}{N}\sum_{n=1}^{N}\tilde{\mathbf x}_n\tilde{\mathbf x}_n^T`, sym: "Σ ∈ ℝ^(D×D), Faktor 1/N wie auf der Folie" },
    { name: "Varianz in Richtung u", tex: String.raw`\sigma^2 = \mathbf u^T\boldsymbol\Sigma\,\mathbf u`, sym: "u Einheitsvektor" },
    { name: "Erste Hauptkomponente", tex: String.raw`\mathbf u_1^* = \arg\max_{\lVert\mathbf u_1\rVert = 1}\left(\mathbf u_1^T\boldsymbol\Sigma\,\mathbf u_1\right)`, sym: "Richtung maximaler Varianz" },
    { name: "Eigenwertproblem", tex: String.raw`\boldsymbol\Sigma\,\mathbf u_j = \lambda_j\mathbf u_j,\qquad \lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_D`, sym: "u_j Richtung, λ_j Varianz entlang u_j" },
    { name: "Projektionsmatrix", tex: String.raw`\mathbf W = \begin{bmatrix} \mathbf u_1 & \dots & \mathbf u_d \end{bmatrix} \in \mathbb R^{D\times d}`, sym: "die ersten d Eigenvektoren" },
    { name: "Projektion", tex: String.raw`\mathbf z = \mathbf W^T(\mathbf x - \boldsymbol\mu),\qquad \mathbf x \in \mathbb R^D \rightarrow \mathbf z \in \mathbb R^d`, sym: "reduzierte Darstellung" },
    { name: "Erhaltene Varianz", tex: String.raw`\frac{\sum_{j=1}^{d}\lambda_j}{\sum_{j=1}^{D}\lambda_j}`, sym: "Wahl von d bestimmt Kompression gegen Informationsverlust" },
    { name: "Rekonstruktion", tex: String.raw`\hat{\mathbf x} = \boldsymbol\mu + \mathbf W\mathbf z`, sym: "PCA minimiert den quadratischen Rekonstruktionsfehler", quirk: "F38 spricht von den wichtigsten j statt d Hauptkomponenten" }
  ]
});
