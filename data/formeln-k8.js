/* Formelblatt Kapitel 8. tex ist Display-LaTeX ohne Begrenzer. */
window.FORMELN = window.FORMELN || [];
window.FORMELN.push({
  k: 8, titel: "Deep Learning",
  items: [
    { name: "Lineares Modell (Gerade)", tex: String.raw`\hat y = kx + d`, sym: "k Steigung, d Verschiebung, Beispiel auf F12 und F14" },
    { name: "Mittlerer quadratischer Fehler (eigene Ergänzung)", tex: String.raw`L(k, d) = \tfrac{1}{n}\textstyle\sum_{i}(kx_i + d - y_i)^2`, sym: "Loss der Geradenregression, Parabel über k, Paraboloid über (k, d)", quirk: "F11 nennt die Darstellung bei 1 Parameter »Linie« und bei 2 Parametern »Ebene«. Gemeint sind Kurve und Fläche." },
    { name: "Gradient Descent Update-Regel", tex: String.raw`\theta_{t+1} = \theta_t - \eta\,\nabla_\theta L(\theta_t)`, sym: "θ Modellparameter, η Lernrate, ∇ Gradient, L Loss, t Optimierungsschritt" },
    { name: "Gradient der Geradenregression (eigene Ergänzung)", tex: String.raw`\tfrac{\partial L}{\partial k} = \tfrac{2}{n}\textstyle\sum_i r_i x_i,\quad \tfrac{\partial L}{\partial d} = \tfrac{2}{n}\textstyle\sum_i r_i,\quad r_i = kx_i + d - y_i`, sym: "r_i Residuum" },
    { name: "Schicht eines MLP", tex: String.raw`\mathbf h = \sigma(W\mathbf x + \mathbf b)`, sym: "W Gewichtsmatrix (Steigungen), b Bias (Verschiebungen), σ nichtlineare Aktivierung" },
    { name: "Lineare Schichten ohne σ (eigene Ergänzung)", tex: String.raw`W_2(W_1\mathbf x + \mathbf b_1) + \mathbf b_2 = W'\mathbf x + \mathbf b'`, sym: "ohne Aktivierung bleibt das Netz linear" },
    { name: "ReLU und Tanh (eigene Ergänzung)", tex: String.raw`\operatorname{ReLU}(z) = \max(0, z),\qquad \tanh(z) = \tfrac{e^z - e^{-z}}{e^z + e^{-z}}`, sym: "Folie zeigt nur die Graphen" },
    { name: "Eingangsgröße nach Flattening", tex: String.raw`H \cdot W \cdot 3`, sym: "Bild H × W × 3 wird zum Vektor dieser Länge" },
    { name: "Parameter der Eingangsschicht (eigene Ergänzung)", tex: String.raw`(H\cdot W\cdot C)\cdot n + n`, sym: "n Neuronen, je ein Gewicht pro Eingang und ein Bias, z. B. 224·224·3·1000 + 1000 = 150.529.000" },
    { name: "Scaled Dot-Product Attention", tex: String.raw`\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\Big(\tfrac{QK^{\top}}{\sqrt{d_k}}\Big)V`, sym: "Q Query, K Key, V Value (lineare Projektionen der Eingabe), d_k Dimension der Keys" },
    { name: "Softmax (eigene Ergänzung)", tex: String.raw`\operatorname{softmax}(\mathbf s)_j = \tfrac{e^{s_j}}{\sum_m e^{s_m}}`, sym: "Gewichte positiv, Summe 1" },
    { name: "Anzahl ViT-Tokens (eigene Ergänzung)", tex: String.raw`N = \tfrac{H}{P}\cdot\tfrac{W}{P} + 1 = 14\cdot 14 + 1 = 197`, sym: "Bild H × W, P Patchgröße, +1 für den CLS-Token, Beispiel 224 × 224 mit P = 16, Patchvektor P·P·3 = 768" },
    { name: "Behaviour Cloning", tex: String.raw`(o_t,\ \ell) \mapsto a_t`, sym: "o Beobachtung, ℓ Sprache, a Aktion" }
  ]
});
