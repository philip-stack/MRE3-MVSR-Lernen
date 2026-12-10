/* Rechentrainer: Aufgaben mit Zufallszahlen und vollständigem Rechenweg. Die reinen Rechenfunktionen stehen in RECHNEN und werden auch in Node getestet. */
(function (root) {
  "use strict";

  /* ---------- Reine Rechenfunktionen ---------- */
  const RECHNEN = {
    stereo: (f, B, d) => f * B / d,
    projektion: (fx, fy, cx, cy, X, Y, Z) => [fx * X / Z + cx, fy * Y / Z + cy],
    verzeichnung(k1, k2, k3, x, y) {
      const r2 = x * x + y * y;
      const s = 1 + k1 * r2 + k2 * r2 * r2 + k3 * r2 * r2 * r2;
      return { r2, s, xd: x * s, yd: y * s };
    },
    speicher: (H, W, C, bits) => H * W * C * bits / 8,
    /** Echte Faltung wie auf Folie 2/13: Kernel um 180° gedreht. */
    faltung(P, K) {
      let s = 0;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += P[i][j] * K[2 - i][2 - j];
      return s;
    },
    median(P) { const v = P.flat().slice().sort((a, b) => a - b); return v[4]; },
    /** Sobel als Korrelation, wie in OpenCV und auf Folie 3/9 gemeint. */
    sobel(P) {
      const Kx = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
      const Ky = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];
      let gx = 0, gy = 0;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { gx += P[i][j] * Kx[i][j]; gy += P[i][j] * Ky[i][j]; }
      return { gx, gy, betrag: Math.hypot(gx, gy), winkel: Math.atan2(gy, gx) * 180 / Math.PI };
    },
    hough: (x, y, theta) => x * Math.cos(theta) + y * Math.sin(theta),
    normierung: (g, min, max) => (g - min) / (max - min) * 255,
    ed: (a, b) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0)),
    /** Eigenwerte einer symmetrischen 2×2-Matrix [[a, b], [b, d]]. */
    eigen2(a, b, d) {
      const m = (a + d) / 2, q = Math.sqrt(((a - d) / 2) ** 2 + b * b);
      return [m + q, m - q];
    },
    harrisFolie: (l1, l2, k) => l1 * l2 - k * (l1 - l2) ** 2,
    harrisLiteratur: (l1, l2, k) => l1 * l2 - k * (l1 + l2) ** 2,
    reprojektion(p, ph) { const ex = p[0] - ph[0], ey = p[1] - ph[1]; return { ex, ey, e: Math.hypot(ex, ey) }; },
    ransac(fehler, emax) {
      const inl = fehler.filter((e) => e < emax);
      return { n: inl.length, anteil: inl.length / fehler.length, emean: inl.reduce((s, e) => s + e, 0) / inl.length };
    },
    jpi: (fx, fy, X, Y, Z) => [[fx / Z, 0, -fx * X / (Z * Z)], [0, fy / Z, -fy * Y / (Z * Z)]],
    mse: (y, yh) => y.reduce((s, v, i) => s + (v - yh[i]) ** 2, 0) / y.length,
    varianzanteil: (lam, d) => lam.slice(0, d).reduce((s, v) => s + v, 0) / lam.reduce((s, v) => s + v, 0),
    kmeans1d(x, c) {
      const zu = x.map((v) => c.reduce((best, cc, j) => (Math.abs(v - cc) < Math.abs(v - c[best]) ? j : best), 0));
      const neu = c.map((cc, j) => { const g = x.filter((_, i) => zu[i] === j); return g.length ? g.reduce((s, v) => s + v, 0) / g.length : cc; });
      return { zu, neu };
    },
    lp: (x, y, Z) => [[-1 / Z, 0, x / Z, x * y, -(1 + x * x), y], [0, -1 / Z, y / Z, 1 + y * y, -x * y, -x]],
    /** Ein Gradientenschritt für y = kx + d mit MSE. */
    gdSchritt(xs, ys, k, d, eta) {
      const n = xs.length;
      let gk = 0, gd = 0;
      xs.forEach((x, i) => { const r = ys[i] - (k * x + d); gk += -2 / n * x * r; gd += -2 / n * r; });
      return { gk, gd, k: k - eta * gk, d: d - eta * gd };
    },
    differenzen: (f, x) => [f[x] - f[x - 1], f[x] - f[x + 1], f[x + 1] - f[x - 1]],
    /** Hysterese nach Canny in 1D: stark ab maxVal, schwach ab minVal und nur mit Verbindung zu stark. */
    hysterese(g, min, max) {
      const lab = g.map((v) => (v >= max ? "stark" : v >= min ? "schwach" : "weg"));
      const kante = lab.map((l) => l === "stark");
      let neu = true;
      while (neu) {
        neu = false;
        lab.forEach((l, i) => {
          if (l === "schwach" && !kante[i] && (kante[i - 1] || kante[i + 1])) { kante[i] = true; neu = true; }
        });
      }
      return { lab, kante };
    },
    /** Quadratischer Fehler des Template Matchings, r[y][x] mit x als Spalte. */
    ssd(T, I) {
      const h = T.length, w = T[0].length, r = [];
      for (let y = 0; y + h <= I.length; y++) {
        r.push([]);
        for (let x = 0; x + w <= I[0].length; x++) {
          let s = 0;
          for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) s += (T[yy][xx] - I[y + yy][x + xx]) ** 2;
          r[y].push(s);
        }
      }
      return r;
    },
    houghRueck: (r, theta) => ({ k: -Math.cos(theta) / Math.sin(theta), d: r / Math.sin(theta) }),
    inRange: (p, lo, hi) => p.every((v, i) => lo[i] <= v && v <= hi[i]),
    /** Punkt-Jacobian J_i = J_π [−[P]× I] für f_x = f_y = f. */
    ji(f, X, Y, Z) {
      const Jp = [[f / Z, 0, -f * X / (Z * Z)], [0, f / Z, -f * Y / (Z * Z)]];
      const S = [[0, -Z, Y], [Z, 0, -X], [-Y, X, 0]];
      const rot = Jp.map((row) => [0, 1, 2].map((j) => -(row[0] * S[0][j] + row[1] * S[1][j] + row[2] * S[2][j])));
      return { Jp, S, J: Jp.map((row, i) => rot[i].concat(row)) };
    },
    icp(p, q, n) {
      const d = [q[0] - p[0], q[1] - p[1]];
      return { d, p2p: Math.hypot(d[0], d[1]), p2pl: n[0] * d[0] + n[1] * d[1] };
    },
    ransacIter: (p, w, s) => Math.log(1 - p) / Math.log(1 - w ** s),
    knn(q, pts, k) {
      const d = pts.map((p) => ({ ...p, d: Math.hypot(p.x - q[0], p.y - q[1]) })).sort((a, b) => a.d - b.d);
      const nn = d.slice(0, k), z = {};
      nn.forEach((p) => { z[p.c] = (z[p.c] || 0) + 1; });
      return { sortiert: d, nn, klasse: Object.keys(z).sort((a, b) => z[b] - z[a])[0], zaehl: z };
    },
    varianzU: (a, b, c, u) => a * u[0] * u[0] + 2 * b * u[0] * u[1] + c * u[1] * u[1],
    expo: (e0, lam, t) => e0 * Math.exp(-lam * t),
    vit: (H, W, P) => ({ n: (H / P) * (W / P), tokens: (H / P) * (W / P) + 1, laenge: P * P * 3 }),
    parameter: (H, W, C, n) => H * W * C * n + n,
    relu(Wm, x, b) {
      const z = Wm.map((row, i) => row[0] * x[0] + row[1] * x[1] + b[i]);
      return { z, h: z.map((v) => Math.max(0, v)) };
    },
    attention(q, K, v) {
      const dk = q.length;
      const s = K.map((k) => k.reduce((acc, kv, i) => acc + kv * q[i], 0) / Math.sqrt(dk));
      const m = Math.max(...s), e = s.map((x) => Math.exp(x - m)), sum = e.reduce((a, b) => a + b, 0);
      const a = e.map((x) => x / sum);
      return { s, a, out: a.reduce((acc, ai, i) => acc + ai * v[i], 0) };
    }
  };

  root.RECHNEN = RECHNEN;
  if (typeof module !== "undefined") module.exports = RECHNEN;
  if (!root.MV) return;

  /* ---------- Generatoren ---------- */
  const fmt = root.MV.fmt;
  const t = (x, d) => fmt(x, d === undefined ? 2 : d).replace(",", "{,}");
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const rc = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rs = (a, b, step) => +(a + step * Math.floor(Math.random() * (Math.round((b - a) / step) + 1))).toFixed(6);
  const mat = (P) => String.raw`\begin{bmatrix}` + P.map((r) => r.join(" & ")).join(String.raw` \\ `) + String.raw`\end{bmatrix}`;

  const KERNELS = {
    box: { name: "Box-Blur", K: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], f: 1 / 9, tex: String.raw`\tfrac{1}{9}\begin{bmatrix}1&1&1\\1&1&1\\1&1&1\end{bmatrix}` },
    gauss: { name: "Gauß", K: [[1, 2, 1], [2, 4, 2], [1, 2, 1]], f: 1 / 16, tex: String.raw`\tfrac{1}{16}\begin{bmatrix}1&2&1\\2&4&2\\1&2&1\end{bmatrix}` },
    schaerfen: { name: "Schärfen", K: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]], f: 1, tex: String.raw`\begin{bmatrix}0&-1&0\\-1&5&-1\\0&-1&0\end{bmatrix}` }
  };

  const R = root.RECHNER = root.RECHNER || [];

  R.push({
    id: "r-stereo", k: 1, titel: "Tiefe aus der Disparität einer Stereokamera",
    gen() {
      const f = rc([500, 600, 700, 800, 1000]), B = rc([0.06, 0.1, 0.12, 0.15, 0.2]), d = ri(10, 80);
      const xl = ri(300, 500), xr = xl - d;
      const Z = RECHNEN.stereo(f, B, d);
      return {
        frage: String.raw`Eine Stereokamera hat die Brennweite $f = ${f}\,$px und die Basis $B = ${t(B)}\,$m. Ein Punkt erscheint links bei $x_l = ${xl}\,$px und rechts bei $x_r = ${xr}\,$px. Wie weit ist er entfernt?`,
        loesung: String.raw`$$d = x_l - x_r = ${xl} - ${xr} = ${d}\,\text{px}$$ $$Z = \frac{f\cdot B}{d} = \frac{${f}\cdot ${t(B)}}{${d}} = ${t(Z, 3)}\,\text{m}$$ Große Disparität bedeutet nahes Objekt.`
      };
    }
  });

  R.push({
    id: "r-projektion", k: 1, titel: "Projektion eines Punktes mit der Kameramatrix K",
    gen() {
      const fx = rc([500, 600, 800]), fy = fx, cx = rc([320, 640]), cy = cx === 320 ? 240 : 360;
      const X = rs(-0.3, 0.3, 0.05), Y = rs(-0.2, 0.2, 0.05), Z = rs(1, 4, 0.5);
      const [u, v] = RECHNEN.projektion(fx, fy, cx, cy, X, Y, Z);
      return {
        frage: String.raw`Gegeben $f_x = f_y = ${fx}\,$px, $c_x = ${cx}\,$px, $c_y = ${cy}\,$px. Auf welches Pixel $(u, v)$ wird der Punkt $(X, Y, Z) = (${t(X)},\ ${t(Y)},\ ${t(Z, 1)})\,$m im Kamerasystem projiziert?`,
        loesung: String.raw`$$u = f_x\frac{X}{Z} + c_x = ${fx}\cdot\frac{${t(X)}}{${t(Z, 1)}} + ${cx} = ${t(u, 1)}\,\text{px}$$ $$v = f_y\frac{Y}{Z} + c_y = ${fy}\cdot\frac{${t(Y)}}{${t(Z, 1)}} + ${cy} = ${t(v, 1)}\,\text{px}$$`
      };
    }
  });

  R.push({
    id: "r-verzeichnung", k: 1, titel: "Radiale Verzeichnung",
    gen() {
      const k1 = rc([-0.3, -0.2, -0.1, 0.1, 0.2]), x = rs(0.1, 0.5, 0.1), y = rs(-0.4, 0.4, 0.1);
      const r = RECHNEN.verzeichnung(k1, 0, 0, x, y);
      return {
        frage: String.raw`Normalisierte Koordinaten $x = ${t(x, 1)}$, $y = ${t(y, 1)}$. Radiale Verzeichnung mit $k_1 = ${t(k1, 1)}$, $k_2 = k_3 = 0$. Berechne den Faktor $s$ und die verzeichneten Koordinaten. Ist die Verzeichnung tonnen- oder kissenförmig?`,
        loesung: String.raw`$$r^2 = x^2 + y^2 = ${t(r.r2, 2)}$$ $$s = 1 + k_1 r^2 = 1 + (${t(k1, 1)})\cdot ${t(r.r2, 2)} = ${t(r.s, 3)}$$ $$x_d = x\,s = ${t(r.xd, 3)},\quad y_d = y\,s = ${t(r.yd, 3)}$$ ${k1 < 0 ? "$k_1 < 0$: Der Punkt wird zur Mitte gezogen, tonnenförmig (barrel)." : "$k_1 > 0$: Der Punkt wird nach außen gedrückt, kissenförmig (pincushion)."} Formel aus dem Eigenstudium (OpenCV-Modell).`
      };
    }
  });

  R.push({
    id: "r-speicher", k: 1, titel: "Speicherbedarf eines Bildes",
    gen() {
      const [W, H] = rc([[640, 480], [1280, 720], [1920, 1080]]), C = rc([1, 3]), bits = rc([8, 16]);
      const b = RECHNEN.speicher(H, W, C, bits);
      return {
        frage: String.raw`Wie viel Speicher braucht ein unkomprimiertes Bild mit ${W} × ${H} Pixeln, ${C} Kanal${C > 1 ? "en" : ""} und ${bits} Bit pro Kanal?`,
        loesung: String.raw`$$H\cdot W\cdot C\cdot\frac{\text{Bit}}{8} = ${H}\cdot ${W}\cdot ${C}\cdot\frac{${bits}}{8} = ${String(b).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,")}\ \text{Byte} \approx ${t(b / 1e6, 2)}\ \text{MB}$$`
      };
    }
  });

  R.push({
    id: "r-faltung", k: 2, titel: "Faltung eines 3×3-Ausschnitts",
    gen() {
      const key = rc(Object.keys(KERNELS));
      const k = KERNELS[key];
      const base = ri(1, 5) * 10;
      const P = [0, 1, 2].map(() => [0, 1, 2].map(() => base + rc([0, 0, 10, 20, 40])));
      const roh = RECHNEN.faltung(P, k.K);
      const erg = roh * k.f;
      const terms = [];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const w = k.K[2 - i][2 - j]; if (w !== 0) terms.push(`${P[i][j]}\\cdot${w < 0 ? "(" + w + ")" : w}`); }
      return {
        frage: String.raw`Berechne das Ergebnis am Mittelpixel, wenn der Kernel »${k.name}« $${k.tex}$ auf den Bildausschnitt $${mat(P)}$ angewendet wird.`,
        loesung: String.raw`Gewichtete Summe aus Bildwerten und Kernelgewichten. Bei echter Faltung wird der Kernel um 180° gedreht, bei symmetrischen Kernels ändert das nichts. $$${k.f !== 1 ? (key === "box" ? String.raw`\tfrac{1}{9}` : String.raw`\tfrac{1}{16}`) + "(" : ""}${terms.join(" + ")}${k.f !== 1 ? ")" : ""} = ${k.f !== 1 ? (key === "box" ? String.raw`\tfrac{${roh}}{9}` : String.raw`\tfrac{${roh}}{16}`) + " = " : ""}${t(erg, 2)}$$`
      };
    }
  });

  R.push({
    id: "r-median", k: 2, titel: "Medianfilter gegen Salt-and-Pepper-Rauschen",
    gen() {
      const base = ri(5, 15) * 10;
      const P = [0, 1, 2].map(() => [0, 1, 2].map(() => base + ri(-5, 5)));
      P[ri(0, 2)][ri(0, 2)] = rc([0, 255]);
      P[1][1] = rc([0, 255]);
      const sorted = P.flat().slice().sort((a, b) => a - b);
      return {
        frage: String.raw`Welchen Wert liefert ein 3×3-Medianfilter am Mittelpixel von $${mat(P)}$?`,
        loesung: String.raw`Werte sortieren: ${sorted.join(", ")}. Der Median ist der fünfte Wert: <strong>${sorted[4]}</strong>. Der Ausreißer im Mittelpixel verschwindet.`
      };
    }
  });

  R.push({
    id: "r-sobel", k: 3, titel: "Sobel-Gradient, Betrag und Richtung",
    gen() {
      const a = ri(0, 3) * 10, b = ri(8, 25) * 10;
      const vertikal = Math.random() < 0.5;
      const P = vertikal ? [[a, a, b], [a, a, b], [a, a, b]] : [[a, a, a], [a, a, a], [b, b, b]];
      if (Math.random() < 0.5) P[0][0] += 10;
      const s = RECHNEN.sobel(P);
      return {
        frage: String.raw`Berechne mit den Sobel-Kernels $K_x = \begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix}$ und $K_y = \begin{bmatrix}-1&-2&-1\\0&0&0\\1&2&1\end{bmatrix}$ die Gradienten $G_x$, $G_y$ sowie Betrag und Richtung für $${mat(P)}$.`,
        loesung: String.raw`Gewichtete Summen (Kernel elementweise multiplizieren und summieren): $$G_x = (${P[0][2]} + 2\cdot${P[1][2]} + ${P[2][2]}) - (${P[0][0]} + 2\cdot${P[1][0]} + ${P[2][0]}) = ${s.gx}$$ $$G_y = (${P[2][0]} + 2\cdot${P[2][1]} + ${P[2][2]}) - (${P[0][0]} + 2\cdot${P[0][1]} + ${P[0][2]}) = ${s.gy}$$ $$|\nabla| = \sqrt{G_x^2 + G_y^2} = ${t(s.betrag, 1)}$$ Richtung in der üblichen Form $\theta = \operatorname{atan2}(G_y, G_x) = ${t(s.winkel, 1)}^\circ$. Achtung: Die Folie schreibt die Argumente in vertauschter Reihenfolge.`
      };
    }
  });

  R.push({
    id: "r-hough", k: 3, titel: "Hough-Transformation: r für einen Punkt",
    gen() {
      const x = ri(0, 6), y = ri(0, 6);
      const th = rc([[0, "0"], [Math.PI / 4, String.raw`\tfrac{\pi}{4}`], [Math.PI / 2, String.raw`\tfrac{\pi}{2}`], [3 * Math.PI / 4, String.raw`\tfrac{3\pi}{4}`]]);
      const r = RECHNEN.hough(x, y, th[0]);
      return {
        frage: String.raw`Welchen Abstand $r$ liefert der Punkt $(${x},\ ${y})$ in der Hough-Transformation für $\theta = ${th[1]}$?`,
        loesung: String.raw`$$r = x\cos\theta + y\sin\theta = ${x}\cdot ${t(Math.cos(th[0]), 3)} + ${y}\cdot ${t(Math.sin(th[0]), 3)} = ${t(r, 3)}$$ Alle Punkte einer Geraden liefern für dasselbe $\theta$ dasselbe $r$. Im $\theta$–$r$-Raum schneiden sich ihre Kurven dort.`
      };
    }
  });

  R.push({
    id: "r-normierung", k: 3, titel: "Normierung eines Gradientenbildes",
    gen() {
      const min = -rc([255, 510, 1020]), max = -min, g = ri(-8, 8) * Math.abs(min) / 8;
      const n = RECHNEN.normierung(g, min, max);
      return {
        frage: String.raw`Ein Gradientenbild hat Werte von ${min} bis ${max}. Auf welchen Grauwert wird der Wert ${g} für die Anzeige normiert?`,
        loesung: String.raw`$$G' = \frac{G - \min}{\max - \min}\cdot 255 = \frac{${g} - (${min})}{${max} - (${min})}\cdot 255 = ${t(n, 1)}$$`
      };
    }
  });

  R.push({
    id: "r-ed", k: 4, titel: "Euklidische Distanz zweier Deskriptoren",
    gen() {
      const a = [0, 1, 2].map(() => ri(0, 9)), b = a.map((v) => v + rc([-4, -3, 0, 3, 4]));
      const d = RECHNEN.ed(a, b);
      return {
        frage: String.raw`Berechne die euklidische Distanz zwischen $\vec x = (${a.join(",\\ ")})$ und $\vec y = (${b.join(",\\ ")})$.`,
        loesung: String.raw`$$ED = \sqrt{\textstyle\sum_i (x_i - y_i)^2} = \sqrt{${a.map((v, i) => `(${v}-${b[i]})^2`).join("+")}} = \sqrt{${a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0)}} = ${t(d, 3)}$$`
      };
    }
  });

  R.push({
    id: "r-harris", k: 4, titel: "Harris: Eigenwerte, Klassifikation und Antwort R",
    gen() {
      const typ = rc(["ecke", "kante", "flaeche"]);
      const l = typ === "ecke" ? [ri(40, 60) * 10, ri(35, 50) * 10] : typ === "kante" ? [ri(40, 60) * 10, ri(1, 5)] : [ri(1, 6), ri(1, 5)];
      const k = 0.04;
      const R1 = RECHNEN.harrisFolie(l[0], l[1], k), R2 = RECHNEN.harrisLiteratur(l[0], l[1], k);
      const name = { ecke: "Ecke (beide groß)", kante: "Kante (einer groß, einer klein)", flaeche: "Fläche (beide klein)" }[typ];
      return {
        frage: String.raw`Die Matrix $\mathbf M$ eines Suchfensters hat die Eigenwerte $\lambda_1 = ${l[0]}$ und $\lambda_2 = ${l[1]}$. Was liegt vor? Berechne die Harris-Antwort mit $k = 0{,}04$.`,
        loesung: String.raw`<strong>${name}</strong>. $$R_\text{Folie} = \lambda_1\lambda_2 - k(\lambda_1 - \lambda_2)^2 = ${l[0] * l[1]} - 0{,}04\cdot ${(l[0] - l[1]) ** 2} = ${t(R1, 2)}$$ Zum Vergleich die Literaturform $R = \det\mathbf M - k(\operatorname{tr}\mathbf M)^2 = \lambda_1\lambda_2 - k(\lambda_1 + \lambda_2)^2 = ${t(R2, 2)}$.`
      };
    }
  });

  R.push({
    id: "r-reprojektion", k: 5, titel: "Projektion und Reprojektionsfehler",
    gen() {
      const fx = 800, cx = 320, cy = 240;
      const Z = rc([1, 2, 4]), X = rs(-0.2, 0.2, 0.05), Y = rs(-0.15, 0.15, 0.05);
      const [u, v] = RECHNEN.projektion(fx, fx, cx, cy, X, Y, Z);
      const p = [Math.round(u) + rc([-4, -3, 3, 4]), Math.round(v) + rc([-4, -3, 3, 4])];
      const r = RECHNEN.reprojektion(p, [u, v]);
      return {
        frage: String.raw`Mit $f_x = f_y = ${fx}$, $c_x = ${cx}$, $c_y = ${cy}$ und dem Punkt $\mathbf P^c = (${t(X)},\ ${t(Y)},\ ${Z})\,$m im Kamerasystem. Gemessen wurde $\mathbf p = (${p[0]},\ ${p[1]})$. Berechne den Reprojektionsfehler $e = \lVert\mathbf p - \hat{\mathbf p}\rVert$.`,
        loesung: String.raw`$$\hat u = ${fx}\cdot\frac{${t(X)}}{${Z}} + ${cx} = ${t(u, 1)},\qquad \hat v = ${fx}\cdot\frac{${t(Y)}}{${Z}} + ${cy} = ${t(v, 1)}$$ $$\mathbf e = \mathbf p - \hat{\mathbf p} = (${t(r.ex, 1)},\ ${t(r.ey, 1)}),\qquad e = \sqrt{${t(r.ex, 1)}^2 + ${t(r.ey, 1)}^2} = ${t(r.e, 2)}\,\text{px}$$`
      };
    }
  });

  R.push({
    id: "r-ransac", k: 5, titel: "RANSAC: Inlier, Inlier-Anteil und mittlerer Fehler",
    gen() {
      const n = ri(5, 8);
      const e = Array.from({ length: n }, () => (Math.random() < 0.65 ? rs(0.2, 1.9, 0.1) : rs(3, 15, 0.5)));
      const emax = 2;
      const r = RECHNEN.ransac(e, emax);
      const inl = e.filter((x) => x < emax);
      return {
        frage: String.raw`Eine Pose-Hypothese liefert die Reprojektionsfehler ${e.map((x) => t(x, 1).replace("{,}", ",")).join(" · ")} px. Die Schwelle ist $e_{max} = 2\,$px. Bestimme Inlier-Anzahl, Inlier-Anteil und $e_{mean}$.`,
        loesung: String.raw`Inlier sind alle $e_i < e_{max}$: ${inl.map((x) => t(x, 1).replace("{,}", ",")).join(", ") || "keine"}. $$N_{inlier} = ${r.n},\qquad \text{Anteil} = \frac{${r.n}}{${n}} = ${t(100 * r.anteil, 1)}\,\%$$ $$e_{mean} = \frac{1}{N_{inlier}}\sum_{i\in\mathcal I} e_i = ${r.n ? t(r.emean, 2) : "–"}\,\text{px}$$`
      };
    }
  });

  R.push({
    id: "r-jpi", k: 5, titel: "Jacobi-Matrix der Projektion J_π",
    gen() {
      const f = rc([500, 800]), X = rs(-0.2, 0.2, 0.1), Y = rs(-0.2, 0.2, 0.1), Z = rc([1, 2, 4]);
      const J = RECHNEN.jpi(f, f, X, Y, Z);
      return {
        frage: String.raw`Berechne $\mathbf J_\pi = \partial(\hat u, \hat v)/\partial(X, Y, Z)$ für $f_x = f_y = ${f}$ und $\mathbf P^c = (${t(X, 1)},\ ${t(Y, 1)},\ ${Z})$.`,
        loesung: String.raw`$$\mathbf J_\pi = \begin{bmatrix}\frac{f_x}{Z} & 0 & -\frac{f_x X}{Z^2}\\ 0 & \frac{f_y}{Z} & -\frac{f_y Y}{Z^2}\end{bmatrix} = \begin{bmatrix}${t(J[0][0], 1)} & 0 & ${t(J[0][2], 1)}\\ 0 & ${t(J[1][1], 1)} & ${t(J[1][2], 1)}\end{bmatrix}\ \frac{\text{px}}{\text{m}}$$`
      };
    }
  });

  R.push({
    id: "r-mse", k: 6, titel: "Mittlerer quadratischer Fehler (MSE)",
    gen() {
      const y = [0, 1, 2].map(() => ri(15, 50) * 10);
      const yh = y.map((v) => v + rc([-30, -20, -10, 0, 10, 20]));
      const L = RECHNEN.mse(y, yh);
      return {
        frage: String.raw`Tatsächliche Preise $y = (${y.join(",\\ ")})$, Vorhersagen $\hat y = (${yh.join(",\\ ")})$ (in Tsd. €). Berechne den MSE.`,
        loesung: String.raw`Residuen $y - \hat y = (${y.map((v, i) => v - yh[i]).join(",\\ ")})$. $$L = \frac{1}{N}\sum (y_i - \hat y_i)^2 = \frac{${y.map((v, i) => (v - yh[i]) ** 2).join(" + ")}}{3} = ${t(L, 2)}\ (\text{Tsd. Euro})^2$$`
      };
    }
  });

  R.push({
    id: "r-pca", k: 6, titel: "PCA: erhaltener Varianzanteil",
    gen() {
      const lam = [ri(5, 12), ri(2, 5), ri(1, 2), ri(0, 1) + 0.5].sort((a, b) => b - a);
      const d = ri(1, 3);
      const a = RECHNEN.varianzanteil(lam, d);
      return {
        frage: String.raw`Die Eigenwerte der Kovarianzmatrix sind $\lambda = (${lam.map((v) => t(v, 1)).join(",\\ ")})$. Wie viel Varianz bleibt bei Reduktion auf $d = ${d}$ Dimensionen erhalten?`,
        loesung: String.raw`$$\frac{\sum_{j=1}^{d}\lambda_j}{\sum_{j=1}^{D}\lambda_j} = \frac{${lam.slice(0, d).map((v) => t(v, 1)).join(" + ")}}{${lam.map((v) => t(v, 1)).join(" + ")}} = ${t(100 * a, 1)}\,\%$$`
      };
    }
  });

  R.push({
    id: "r-kmeans", k: 6, titel: "k-Means: eine Iteration in 1D",
    gen() {
      const x = [ri(0, 3), ri(2, 5), ri(8, 11), ri(10, 14), ri(5, 7)].sort((a, b) => a - b);
      const c = [x[0], x[1]];
      const r = RECHNEN.kmeans1d(x, c);
      const g = (j) => x.filter((_, i) => r.zu[i] === j);
      return {
        frage: String.raw`Punkte $${x.join(",\\ ")}$, Startzentren $c_1 = ${c[0]}$, $c_2 = ${c[1]}$. Führe eine k-Means-Iteration aus (Zuordnung und neue Zentren).`,
        loesung: String.raw`Zuordnung zum nächsten Zentrum: Cluster 1 = $\{${g(0).join(",")}\}$, Cluster 2 = $\{${g(1).join(",")}\}$. Neue Zentren als Mittelwert: $c_1 = ${t(r.neu[0], 2)}$, $c_2 = ${t(r.neu[1], 2)}$. Danach wieder zuordnen, bis sich nichts mehr ändert.`
      };
    }
  });

  R.push({
    id: "r-lp", k: 7, titel: "Bildpunktbewegung aus der Interaction Matrix",
    gen() {
      const x = rs(-0.3, 0.3, 0.1), y = rs(-0.3, 0.3, 0.1), Z = rc([0.5, 1, 2]);
      const comp = rc([[2, "v_z", "m/s"], [0, "v_x", "m/s"], [5, "\\omega_z", "rad/s"], [4, "\\omega_y", "rad/s"]]);
      const val = rc([0.1, 0.2, 0.5]);
      const L = RECHNEN.lp(x, y, Z);
      const xd = L[0][comp[0]] * val, yd = L[1][comp[0]] * val;
      return {
        frage: String.raw`Ein Punkt liegt bei $x = ${t(x, 1)}$, $y = ${t(y, 1)}$, Tiefe $Z = ${t(Z, 1)}\,$m. Die Kamera bewegt sich nur mit $${comp[1]} = ${t(val, 1)}\,$${comp[2]}. Berechne $\dot x$ und $\dot y$.`,
        loesung: String.raw`Es wirkt nur die Spalte von $\mathbf L_p$ zu $${comp[1]}$: $(${t(L[0][comp[0]], 3)},\ ${t(L[1][comp[0]], 3)})^T$. $$\dot x = ${t(L[0][comp[0]], 3)}\cdot ${t(val, 1)} = ${t(xd, 4)},\qquad \dot y = ${t(L[1][comp[0]], 3)}\cdot ${t(val, 1)} = ${t(yd, 4)}$$`
      };
    }
  });

  R.push({
    id: "r-gd", k: 8, titel: "Ein Schritt Gradientenabstieg für y = kx + d",
    gen() {
      const xs = [1, 2, 3], k0 = rc([0, 0.5, 1]), d0 = rc([0, 1]);
      const kTrue = rc([1, 2, 3]), ys = xs.map((x) => kTrue * x + rc([-1, 0, 1]));
      const eta = rc([0.01, 0.05, 0.1]);
      const r = RECHNEN.gdSchritt(xs, ys, k0, d0, eta);
      return {
        frage: String.raw`Punkte $(1,\ ${ys[0]}),\ (2,\ ${ys[1]}),\ (3,\ ${ys[2]})$, Modell $y = kx + d$ mit MSE, Start $k = ${t(k0, 1)}$, $d = ${t(d0, 0)}$, Lernrate $\eta = ${t(eta, 2)}$. Berechne einen Schritt Gradientenabstieg.`,
        loesung: String.raw`Gradient des MSE (eigene Herleitung, nicht auf den Folien): $$\frac{\partial L}{\partial k} = -\frac{2}{N}\sum x_i\,(y_i - kx_i - d) = ${t(r.gk, 3)},\qquad \frac{\partial L}{\partial d} = -\frac{2}{N}\sum (y_i - kx_i - d) = ${t(r.gd, 3)}$$ $$k \leftarrow k - \eta\,\frac{\partial L}{\partial k} = ${t(r.k, 3)},\qquad d \leftarrow d - \eta\,\frac{\partial L}{\partial d} = ${t(r.d, 3)}$$`
      };
    }
  });
  /* ---------- Erweiterung: weitere Verfahren der Folien ---------- */
  const matT = (M, d) => mat(M.map((r) => r.map((v) => t(Math.abs(v) < 5e-7 ? 0 : v, d))));
  const kl = (v) => (v < 0 ? `(${v})` : v);
  const vec = (v, d) => "(" + v.map((x) => t(x, d)).join(";\\ ") + ")";

  R.push({
    id: "r-inrange", k: 2, titel: "Maske mit inRange in HSV",
    gen() {
      const h0 = rc([0, 20, 40, 100]), lo = [h0, rc([80, 100]), rc([60, 80])], hi = [h0 + 20, 255, 255];
      const px = [0, 1, 2].map(() => [Math.max(0, h0 + ri(-8, 28)), ri(40, 255), ri(30, 255)]);
      const ok = px.map((p) => RECHNEN.inRange(p, lo, hi));
      const why = (p) => {
        const f = ["H", "S", "V"].filter((_, i) => !(lo[i] <= p[i] && p[i] <= hi[i]));
        return f.length ? f.join(", ") + " außerhalb" : "alle drei Kanäle im Bereich";
      };
      return {
        frage: String.raw`Eine Maske entsteht mit $\text{lower} = (${lo.join(",\\ ")})$ und $\text{upper} = (${hi.join(",\\ ")})$ in HSV. Welchen Maskenwert erhalten die Pixel ${px.map((p, i) => String.fromCharCode(65 + i) + " $= (" + p.join(",\\ ") + ")$").join(", ")}?`,
        loesung: String.raw`Bedingung je Kanal: $\text{lower} \le \text{pixel} \le \text{upper}$. Nur wenn alle drei Kanäle passen, ist der Maskenwert 255, sonst 0.<br>` +
          px.map((p, i) => `${String.fromCharCode(65 + i)}: ${why(p)}, Maske <strong>${ok[i] ? 255 : 0}</strong>`).join("<br>") +
          String.raw`<br>Der Farbton H steht bei konstanter Farbe fest. Helligkeitsänderungen betreffen vor allem V. Deshalb ist HSV hier robuster als RGB.`
      };
    }
  });

  R.push({
    id: "r-differenzen", k: 3, titel: "Die drei Differenzen an einem Grauwertprofil",
    gen() {
      const a = ri(1, 4) * 10, b = ri(15, 25) * 10, m = ri(6, 14) * 10;
      const f = [a, a, a, m, b, b, b];
      const x = 3;
      const d = RECHNEN.differenzen(f, x);
      return {
        frage: String.raw`Gegeben ist die Bildzeile $f = (${f.join(",\\ ")})$ für $x = 0 \dots 6$. Berechne an der Stelle $x = ${x}$ die drei Differenzen der Folie.`,
        loesung: String.raw`$f(${x - 1}) = ${f[x - 1]}$, $f(${x}) = ${f[x]}$, $f(${x + 1}) = ${f[x + 1]}$. $$f(x) - f(x-1) = ${f[x]} - ${f[x - 1]} = ${d[0]}$$ $$f(x) - f(x+1) = ${f[x]} - ${f[x + 1]} = ${d[1]}$$ $$f(x+1) - f(x-1) = ${f[x + 1]} - ${f[x - 1]} = ${d[2]}$$ Die Central Difference $f(x+1) - f(x-1)$ ist symmetrisch und liefert hier den größten Betrag. Sie ist typischerweise implementiert.`
      };
    }
  });

  R.push({
    id: "r-hysterese", k: 3, titel: "Canny: Hysterese mit minVal und maxVal",
    gen() {
      const min = rc([50, 60, 80]), max = rc([150, 180, 200]);
      const pick = () => rc([ri(10, min - 5), ri(min, max - 5), ri(max, 255)]);
      let g, res;
      do {
        g = Array.from({ length: 8 }, pick);
        res = RECHNEN.hysterese(g, min, max);
      } while (!res.lab.includes("stark") || !res.lab.includes("schwach") || !res.lab.includes("weg"));
      const zeile = g.map((v, i) => {
        const l = res.lab[i];
        const text = l === "stark" ? "$\\ge \\text{maxVal}$, sichere Kante"
          : l === "weg" ? "$\\lt \\text{minVal}$, verworfen"
            : res.kante[i] ? "zwischen den Schwellen, über Nachbarn mit einer sicheren Kante verbunden, bleibt" : "zwischen den Schwellen, ohne Verbindung zu einer sicheren Kante, verworfen";
        return `Pixel ${i + 1} ($${v}$): ${text}`;
      });
      return {
        frage: String.raw`Entlang einer Kante liegen nach der Non-Maximum Suppression die Gradientenbeträge $(${g.join(",\\ ")})$ nebeneinander. Welche Pixel bleiben mit $\text{minVal} = ${min}$ und $\text{maxVal} = ${max}$ Kante?`,
        loesung: zeile.join("<br>") + String.raw`<br>Ergebnis: Kante bleiben die Pixel <strong>${res.kante.map((k, i) => (k ? i + 1 : null)).filter(Boolean).join(", ")}</strong>. Verbindung heißt hier: direkter Nachbar ist bereits Kante, auch über eine Kette schwacher Pixel.`
      };
    }
  });

  R.push({
    id: "r-template", k: 3, titel: "Template Matching mit quadratischem Fehler",
    gen() {
      const T = [[ri(1, 4) * 10, ri(1, 4) * 10], [ri(1, 4) * 10, ri(1, 4) * 10]];
      const I = [0, 1, 2].map(() => [0, 1, 2].map(() => ri(0, 5) * 5));
      const px = ri(0, 1), py = ri(0, 1);
      I[py][px] = T[0][0]; I[py][px + 1] = T[0][1]; I[py + 1][px] = T[1][0]; I[py + 1][px + 1] = T[1][1];
      const r = RECHNEN.ssd(T, I);
      const terme = (x, y) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([xx, yy]) => `(${T[yy][xx]}-${I[y + yy][x + xx]})^2`).join("+");
      return {
        frage: String.raw`Template $T = ${mat(T)}$, Bild $I = ${mat(I)}$. Berechne $r(x, y)$ für alle Positionen und gib den besten Match an. $x$ ist die Spalte, $y$ die Zeile.`,
        loesung: String.raw`$$r(x, y) = \sum_{x', y'} \big(T(x', y') - I(x + x', y + y')\big)^2$$` +
          [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => String.raw`$r(${x},${y}) = ${terme(x, y)} = ${r[y][x]}$`).join("<br>") +
          String.raw`<br>Minimum bei <strong>$(${px},\ ${py})$</strong> mit $r = ${r[py][px]}$. Es gibt immer ein Minimum, auch wenn das Objekt fehlt.`
      };
    }
  });

  R.push({
    id: "r-hough-rueck", k: 3, titel: "Hough: Rücktransformation in die Geradengleichung",
    gen() {
      const th = rc([[Math.PI / 4, String.raw`\tfrac{\pi}{4}`], [Math.PI / 3, String.raw`\tfrac{\pi}{3}`], [2 * Math.PI / 3, String.raw`\tfrac{2\pi}{3}`], [3 * Math.PI / 4, String.raw`\tfrac{3\pi}{4}`], [Math.PI / 2, String.raw`\tfrac{\pi}{2}`]]);
      const r = ri(0, 8);
      const g = RECHNEN.houghRueck(r, th[0]);
      return {
        frage: String.raw`Im Hough-Raum liegt das Maximum bei $\theta = ${th[1]}$ und $r = ${r}$. Wie lautet die Gerade in der Form $y = k\cdot x + d$?`,
        loesung: String.raw`$$y = -\frac{\cos\theta}{\sin\theta}\,x + \frac{r}{\sin\theta}$$ $\cos\theta = ${t(Math.cos(th[0]), 3)}$, $\sin\theta = ${t(Math.sin(th[0]), 3)}$. $$k = -\frac{${t(Math.cos(th[0]), 3)}}{${t(Math.sin(th[0]), 3)}} = ${t(g.k, 3)},\qquad d = \frac{${r}}{${t(Math.sin(th[0]), 3)}} = ${t(g.d, 3)}$$ Also <strong>$y = ${t(g.k, 3)}\,x + ${t(g.d, 3)}$</strong>.`
      };
    }
  });

  R.push({
    id: "r-matching", k: 4, titel: "Matching über die euklidische Distanz mit Schwellwert",
    gen() {
      const L = [[ri(0, 8), ri(0, 8)], [ri(0, 8), ri(0, 8)]];
      const F = [0, 1, 2].map(() => [ri(0, 8), ri(0, 8)]);
      const D = L.map((l) => F.map((f) => RECHNEN.ed(l, f)));
      const s = rc([1.5, 2, 2.5, 3]);
      const best = D.map((row) => row.indexOf(Math.min(...row)));
      return {
        frage: String.raw`Gelernte Deskriptoren $\vec d_0^* = (${L[0].join(",\\ ")})$, $\vec d_1^* = (${L[1].join(",\\ ")})$. Gefundene Deskriptoren ${F.map((f, j) => `$\\vec d_${j} = (${f.join(",\\ ")})$`).join(", ")}. Bestimme die Matches ohne und mit Schwellwert $${t(s, 1)}$.`,
        loesung: String.raw`Distanztabelle $ED(\vec d_i^*, \vec d_j)$: $$\begin{array}{c|ccc} & \vec d_0 & \vec d_1 & \vec d_2 \\ \hline \vec d_0^* & ${D[0].map((v) => t(v, 2)).join(" & ")} \\ \vec d_1^* & ${D[1].map((v) => t(v, 2)).join(" & ")} \end{array}$$` +
          `Ohne Schwellwert: ${best.map((j, i) => `$\\vec d_${i}^* \\to \\vec d_${j}$`).join(", ")}.<br>` +
          `Mit Schwellwert $${t(s, 1)}$: ` + (best.map((j, i) => (D[i][j] <= s ? `$\\vec d_${i}^* \\to \\vec d_${j}$` : null)).filter(Boolean).join(", ") || "kein Match") +
          ". Größere Distanzen gelten nicht als Match."
      };
    }
  });

  R.push({
    id: "r-ji", k: 5, titel: "Jacobian eines Punktes J_i",
    gen() {
      const f = rc([400, 500, 800]), Z = rc([1, 2, 4]), X = rs(-0.2, 0.2, 0.1), Y = rs(-0.2, 0.2, 0.1);
      const r = RECHNEN.ji(f, X, Y, Z);
      return {
        frage: String.raw`Für $\mathbf P^c = (${t(X, 1)};\ ${t(Y, 1)};\ ${t(Z, 0)})^T\,$m und $f_x = f_y = ${f}\,$px: Berechne $\mathbf J_\pi$, $[\mathbf P^c]_\times$ und $\mathbf J_i = \mathbf J_\pi\begin{bmatrix} -[\mathbf P^c]_\times & \mathbf I \end{bmatrix}$.`,
        loesung: String.raw`$$\mathbf J_\pi = \begin{bmatrix} \frac{f_x}{Z} & 0 & -\frac{f_x X}{Z^2} \\ 0 & \frac{f_y}{Z} & -\frac{f_y Y}{Z^2} \end{bmatrix} = ${matT(r.Jp, 2)}$$ $$[\mathbf P^c]_\times = \begin{bmatrix} 0 & -Z & Y \\ Z & 0 & -X \\ -Y & X & 0 \end{bmatrix} = ${matT(r.S, 2)}$$ Rotationsteil $\mathbf J_\pi\cdot(-[\mathbf P^c]_\times)$, Translationsteil $\mathbf J_\pi$: $$\mathbf J_i = ${matT(r.J, 2)}$$ Ein Punkt liefert zwei Zeilen, also zwei Fehlerwerte in Abhängigkeit von sechs Poseparametern.`
      };
    }
  });

  R.push({
    id: "r-icp", k: 5, titel: "ICP: Point-to-Point und Point-to-Plane",
    gen() {
      const p = [rs(0, 2, 0.1), rs(0, 2, 0.1)];
      const q = [p[0] + rs(-0.4, 0.4, 0.1), p[1] + rs(-0.4, 0.4, 0.1)];
      const nn = rc([[[0, 1], "(0;\\ 1)"], [[1, 0], "(1;\\ 0)"], [[0.6, 0.8], "(0{,}6;\\ 0{,}8)"]]);
      const r = RECHNEN.icp(p, q, nn[0]);
      return {
        frage: String.raw`Ein transformierter Punkt liegt bei $\mathbf R\mathbf p_i + \mathbf t = ${vec(p, 1)}$, sein nächster Nachbar bei $\mathbf q_i = ${vec(q, 1)}$ mit Normale $\mathbf n_i = ${nn[1]}$. Berechne den Point-to-Point- und den Point-to-Plane-Fehler.`,
        loesung: String.raw`Differenz $\mathbf q_i - (\mathbf R\mathbf p_i + \mathbf t) = ${vec(r.d, 1)}$. $$e_{\text{P2P}} = \sqrt{(${t(r.d[0], 1)})^2 + (${t(r.d[1], 1)})^2} = ${t(r.p2p, 3)}$$ $$e_{\text{P2Pl}} = \mathbf n_i^T\big(\mathbf q_i - (\mathbf R\mathbf p_i + \mathbf t)\big) = ${t(r.p2pl, 3)},\qquad e^2 = ${t(r.p2pl ** 2, 4)}$$ Point-to-Plane bestraft nur den Abstand senkrecht zur Oberfläche, ein Versatz entlang der Fläche zählt nicht.`
      };
    }
  });

  R.push({
    id: "r-ransac-iter", k: 5, titel: "RANSAC: nötige Anzahl an Iterationen (eigene Ergänzung)",
    gen() {
      const p = rc([0.95, 0.99]), w = rc([0.5, 0.6, 0.7, 0.8]), s = rc([3, 4, 6]);
      const K = RECHNEN.ransacIter(p, w, s);
      return {
        frage: String.raw`Der Inlier-Anteil ist $w = ${t(w, 1)}$, eine Hypothese braucht $s = ${s}$ Korrespondenzen. Wie viele Iterationen sind nötig, damit mit Wahrscheinlichkeit $p = ${t(p, 2)}$ mindestens eine Stichprobe nur Inlier enthält?`,
        loesung: String.raw`Wahrscheinlichkeit einer reinen Inlier-Stichprobe: $w^s = ${t(w ** s, 4)}$. $$K \ge \frac{\ln(1 - p)}{\ln(1 - w^s)} = \frac{\ln(${t(1 - p, 2)})}{\ln(${t(1 - w ** s, 4)})} = ${t(K, 2)}$$ Aufgerundet <strong>$K = ${Math.ceil(K)}$</strong>. Die Formel steht nicht auf den Folien, sie erklärt aber den Parameter iterationsCount.`
      };
    }
  });

  R.push({
    id: "r-knn", k: 6, titel: "kNN-Klassifikation",
    gen() {
      const q = [ri(3, 6), ri(3, 6)];
      const pts = Array.from({ length: 6 }, (_, i) => ({ n: "P" + (i + 1), x: ri(0, 9), y: ri(0, 9), c: i % 2 ? "B" : "A" }));
      const k = rc([3, 5]);
      const r = RECHNEN.knn(q, pts, k);
      return {
        frage: String.raw`Klassifiziere den Punkt $(${q.join(",\\ ")})$ mit kNN und $k = ${k}$. Gegeben: ${pts.map((p) => `${p.n} $(${p.x},\\ ${p.y})$ Klasse ${p.c}`).join(", ")}.`,
        loesung: String.raw`Euklidische Distanzen, aufsteigend sortiert: ` + r.sortiert.map((p) => `${p.n} (${p.c}) $${t(p.d, 2)}$`).join(", ") +
          `.<br>Die ${k} nächsten Nachbarn: ${r.nn.map((p) => p.n + " (" + p.c + ")").join(", ")}. Mehrheit: ${Object.entries(r.zaehl).map(([c, n]) => n + " × " + c).join(", ")}. Ergebnis: <strong>Klasse ${r.klasse}</strong>.`
      };
    }
  });

  R.push({
    id: "r-varianz-u", k: 6, titel: "PCA: Varianz in Richtung u",
    gen() {
      const a = ri(2, 6), c = ri(1, 4), b = rc([-2, -1, 1, 2]);
      const u = rc([[[1, 0], "(1;\\ 0)", "0^\\circ"], [[0, 1], "(0;\\ 1)", "90^\\circ"], [[Math.SQRT1_2, Math.SQRT1_2], "\\tfrac{1}{\\sqrt2}(1;\\ 1)", "45^\\circ"], [[Math.SQRT1_2, -Math.SQRT1_2], "\\tfrac{1}{\\sqrt2}(1;\\ -1)", "-45^\\circ"]]);
      const s2 = RECHNEN.varianzU(a, b, c, u[0]);
      const ev = RECHNEN.eigen2(a, b, c);
      return {
        frage: String.raw`Die Kovarianzmatrix ist $\boldsymbol\Sigma = ${mat([[a, b], [b, c]])}$. Wie groß ist die Varianz in Richtung $\mathbf u = ${u[1]}$? Wie groß ist sie höchstens?`,
        loesung: String.raw`$$\sigma^2 = \mathbf u^T\boldsymbol\Sigma\,\mathbf u = ${a}\,u_1^2 + 2\cdot(${b})\,u_1u_2 + ${c}\,u_2^2 = ${t(s2, 3)}$$ Das Maximum ist der größte Eigenwert: $$\lambda_{1,2} = \frac{${a} + ${c}}{2} \pm \sqrt{\Big(\frac{${a} - ${c}}{2}\Big)^2 + (${b})^2} = ${t(ev[0], 3)}\ \text{bzw.}\ ${t(ev[1], 3)}$$ Die erste Hauptkomponente ist der Eigenvektor zu $\lambda_1 = ${t(ev[0], 3)}$.`
      };
    }
  });

  R.push({
    id: "r-lp-matrix", k: 7, titel: "Interaction Matrix eines Punktes aufstellen",
    gen() {
      const x = rs(-0.3, 0.3, 0.1), y = rs(-0.3, 0.3, 0.1), Z = rc([0.5, 1, 2, 4]);
      const L = RECHNEN.lp(x, y, Z);
      return {
        frage: String.raw`Stelle $\mathbf L_p$ für den Punkt $x = ${t(x, 1)}$, $y = ${t(y, 1)}$ mit Tiefe $Z = ${t(Z, 1)}\,$m auf.`,
        loesung: String.raw`$$\mathbf L_p = \begin{bmatrix} -\frac{1}{Z} & 0 & \frac{x}{Z} & xy & -(1+x^2) & y \\ 0 & -\frac{1}{Z} & \frac{y}{Z} & 1+y^2 & -xy & -x \end{bmatrix} = ${matT(L, 3)}$$ Die ersten drei Spalten gehören zu $v_x, v_y, v_z$ und hängen von $Z$ ab. Die letzten drei gehören zu $\omega_x, \omega_y, \omega_z$ und sind unabhängig von der Tiefe.`
      };
    }
  });

  R.push({
    id: "r-exp", k: 7, titel: "Exponentieller Fehlerabbau e(t) = e₀ e^(−λt)",
    gen() {
      const e0 = rc([40, 80, 100, 200]), lam = rc([0.5, 1, 2]), tt = rc([1, 2, 3]), q = rc([0.1, 0.05, 0.01]);
      const e = RECHNEN.expo(e0, lam, tt), tq = Math.log(1 / q) / lam;
      return {
        frage: String.raw`Ein Regler mit $\lambda = ${t(lam, 1)}\,$s$^{-1}$ startet mit einem Bildfehler von $${e0}\,$px. Wie groß ist der Fehler nach $${tt}\,$s? Nach welcher Zeit ist er auf ${t(100 * q, 0)} % gefallen?`,
        loesung: String.raw`$$e(t) = e_0\,e^{-\lambda t} = ${e0}\cdot e^{-${t(lam, 1)}\cdot ${tt}} = ${t(e, 2)}\,\text{px}$$ $$e^{-\lambda t} = ${t(q, 2)} \ \Rightarrow\ t = \frac{\ln(1/${t(q, 2)})}{\lambda} = ${t(tq, 2)}\,\text{s}$$ Größeres $\lambda$ bedeutet schnelleren Abbau, aber auch größere Geschwindigkeiten.`
      };
    }
  });

  R.push({
    id: "r-vit", k: 8, titel: "ViT: Patches, Tokens und Patchvektor (eigene Ergänzung)",
    gen() {
      const P = rc([16, 32]), H = rc([224, 256, 384]), W = rc([224, 256, 384, 448]);
      const r = RECHNEN.vit(H, W, P);
      return {
        frage: String.raw`Ein Bild mit $H \times W = ${H} \times ${W}$ Pixeln und 3 Kanälen wird in Patches der Größe $P = ${P}$ zerlegt. Wie viele Patches und Tokens entstehen, und wie lang ist ein Patchvektor vor der linearen Projektion?`,
        loesung: String.raw`$$\tfrac{H}{P}\cdot\tfrac{W}{P} = ${H / P}\cdot ${W / P} = ${r.n}\ \text{Patches}$$ Mit dem CLS-Token: <strong>$N = ${r.tokens}$ Tokens</strong>. Ein Patch hat $P\cdot P\cdot 3 = ${P}\cdot ${P}\cdot 3 = ${r.laenge}$ Werte.`
      };
    }
  });

  R.push({
    id: "r-parameter", k: 8, titel: "Parameter der ersten Schicht nach dem Flattening (eigene Ergänzung)",
    gen() {
      const H = rc([28, 32, 64, 128]), C = rc([1, 3]), n = rc([64, 128, 256, 1000]);
      const p = RECHNEN.parameter(H, H, C, n);
      return {
        frage: String.raw`Ein Bild mit $${H} \times ${H}$ Pixeln und ${C} Kanal${C > 1 ? "en" : ""} wird geflattet und in eine voll verbundene Schicht mit $n = ${n}$ Neuronen gegeben. Wie viele Parameter hat diese Schicht?`,
        loesung: String.raw`Eingangsgröße $H\cdot W\cdot C = ${H}\cdot ${H}\cdot ${C} = ${H * H * C}$. $$(H\cdot W\cdot C)\cdot n + n = ${H * H * C}\cdot ${n} + ${n} = ${p.toLocaleString("de-AT").replace(/\./g, "\\,").replace(/ /g, "\\,")}$$ Gewichte plus ein Bias je Neuron. Die Zahl wächst mit der Bildgröße quadratisch, ein Grund für CNNs.`
      };
    }
  });

  R.push({
    id: "r-relu", k: 8, titel: "Eine MLP-Schicht mit ReLU",
    gen() {
      const Wm = [[ri(-3, 3), ri(-3, 3)], [ri(-3, 3), ri(-3, 3)]], x = [ri(-2, 3), ri(-2, 3)], b = [ri(-2, 2), ri(-2, 2)];
      const r = RECHNEN.relu(Wm, x, b);
      return {
        frage: String.raw`Berechne $\mathbf h = \operatorname{ReLU}(W\mathbf x + \mathbf b)$ für $W = ${mat(Wm)}$, $\mathbf x = ${mat([[x[0]], [x[1]]])}$, $\mathbf b = ${mat([[b[0]], [b[1]]])}$.`,
        loesung: String.raw`$$W\mathbf x + \mathbf b = ${mat([[`${Wm[0][0]}\\cdot ${kl(x[0])} + ${kl(Wm[0][1])}\\cdot ${kl(x[1])} + ${kl(b[0])}`], [`${Wm[1][0]}\\cdot ${kl(x[0])} + ${kl(Wm[1][1])}\\cdot ${kl(x[1])} + ${kl(b[1])}`]])} = ${mat([[r.z[0]], [r.z[1]]])}$$ $$\mathbf h = \max(0, \mathbf z) = ${mat([[r.h[0]], [r.h[1]]])}$$ Ohne Aktivierung wären mehrere Schichten zusammen wieder nur eine lineare Abbildung.`
      };
    }
  });

  R.push({
    id: "r-attention", k: 8, titel: "Scaled Dot-Product Attention für eine Query",
    gen() {
      const q = [ri(-1, 2), ri(-1, 2)];
      const K = [0, 1, 2].map(() => [ri(-1, 2), ri(-1, 2)]);
      const v = [ri(0, 9), ri(0, 9), ri(0, 9)];
      const r = RECHNEN.attention(q, K, v);
      return {
        frage: String.raw`Query $\mathbf q = (${q.join(",\\ ")})$, Keys ${K.map((k, j) => `$\\mathbf k_${j + 1} = (${k.join(",\\ ")})$`).join(", ")}, Values $v = (${v.join(",\\ ")})$, $d_k = 2$. Berechne die Attention-Gewichte und die Ausgabe.`,
        loesung: String.raw`Scores $s_j = \frac{\mathbf q\cdot\mathbf k_j}{\sqrt{d_k}}$: ${r.s.map((s, j) => `$s_${j + 1} = \\tfrac{${q[0] * K[j][0] + q[1] * K[j][1]}}{\\sqrt2} = ${t(s, 3)}$`).join(", ")}. $$\alpha_j = \operatorname{softmax}(\mathbf s)_j = \frac{e^{s_j}}{\sum_m e^{s_m}} = (${r.a.map((a) => t(a, 3)).join(";\\ ")})$$ $$\text{Ausgabe} = \sum_j \alpha_j v_j = ${r.a.map((a, j) => t(a, 3) + "\\cdot " + v[j]).join(" + ")} = ${t(r.out, 3)}$$ Die Gewichte summieren sich zu 1. Der Key, der am besten zur Query passt, bekommt das größte Gewicht.`
      };
    }
  });
})(typeof window !== "undefined" ? window : globalThis);
