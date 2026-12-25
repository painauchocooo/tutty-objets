/* Tutty, le kit : outils communs.
   Nombres, couleurs, contours arrondis. Tout le reste s'appuie dessus. */
const TT = {};

{
  const G = {};
  TT.geo = G;

  G.TAU = Math.PI * 2;
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  G.doux = (t) => {
    const u = G.borne(t);
    return u * u * (3 - 2 * u);
  };
  /* arrive vite, dépasse un peu, se pose : le geste d'une pièce qui s'emboîte */
  G.ressort = (t) => {
    const u = G.borne(t) - 1;
    return 1 + 2.4 * u * u * u + 1.4 * u * u;
  };
  G.n = (x) => {
    const r = Math.round(x * 100) / 100;
    return Object.is(r, -0) ? '0' : String(r);
  };
  G.pt = (x, y) => `${G.n(x)} ${G.n(y)}`;
  G.tourne = ([x, y, r = 0], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), r];

  /* polygone dont certains coins sont arrondis : p = [x, y, rayon] */
  G.coins = (p) => {
    let d = '';
    p.forEach(([x, y, r = 0], i) => {
      const a = p[(i - 1 + p.length) % p.length];
      const b = p[(i + 1) % p.length];
      const la = Math.hypot(a[0] - x, a[1] - y);
      const lb = Math.hypot(b[0] - x, b[1] - y);
      const q = Math.min(r, la / 2, lb / 2);
      const lie = i ? 'L' : 'M';
      if (!q) {
        d += lie + G.pt(x, y);
        return;
      }
      /* une cubique à 0,6 : la courbe entre doucement, sans effet « os » */
      const e = [(a[0] - x) / la, (a[1] - y) / la];
      const s = [(b[0] - x) / lb, (b[1] - y) / lb];
      d += lie + G.pt(x + e[0] * q, y + e[1] * q);
      d += `C${G.pt(x + e[0] * q * 0.42, y + e[1] * q * 0.42)} ${G.pt(x + s[0] * q * 0.42, y + s[1] * q * 0.42)} ${G.pt(x + s[0] * q, y + s[1] * q)}`;
    });
    return `${d}Z`;
  };

  /* ---------- couleurs ---------- */

  const C = {
    corail: '#FD4442',
    pervenche: '#96A8FE',
    citron: '#D9F855',
    roi: '#06369A',
    nuit: '#040E55',
    blanc: '#FFFFFF',
    noir: '#000000'
  };
  TT.couleurs = C;

  C.rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  /* vers la lumière linéaire, celle où les calculs d'éclairage sont justes */
  C.lineaire = (h) => C.rvb(h).map((v) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  const clarte = (h) => {
    const [r, g, b] = C.lineaire(h);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  /* rapport de contraste, règle WCAG */
  C.contraste = (a, b) => {
    const [x, y] = [clarte(a), clarte(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
}
