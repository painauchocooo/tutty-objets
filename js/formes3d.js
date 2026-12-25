/* Tutty : les volumes.
   L'appareil : sa coque, ses boutons, son tube, son écouteur, son dôme.
   Tout est calculé ici : aucun modèle n'est importé. Unité : le millimètre. */
{
  const G = TT.geo;
  const V = {
    moins: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    plus: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
    croix: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    point: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    unite: (a) => {
      const l = Math.hypot(...a) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    }
  };
  const F = {};
  TT.formes3d = F;

  /* une grille de points -> triangles et normales ; tour : la grille se referme sur elle-même */
  const grille = (pts, nu, nv, tour) => {
    const p = new Float32Array(pts.length * 3);
    pts.forEach((q, k) => p.set(q, k * 3));
    const n = new Float32Array(p.length);
    const i = [];
    const lv = tour ? nv : nv - 1;
    const id = (a, b) => a * nv + (b % nv);
    for (let a = 0; a < nu - 1; a++) {
      for (let b = 0; b < lv; b++) i.push(id(a, b), id(a + 1, b), id(a + 1, b + 1), id(a, b), id(a + 1, b + 1), id(a, b + 1));
    }
    for (let k = 0; k < i.length; k += 3) {
      const [A, B, C] = [pts[i[k]], pts[i[k + 1]], pts[i[k + 2]]];
      const f = V.croix(V.moins(B, A), V.moins(C, A));
      for (let j = 0; j < 3; j++) {
        const o = i[k + j] * 3;
        n[o] += f[0];
        n[o + 1] += f[1];
        n[o + 2] += f[2];
      }
    }
    for (let k = 0; k < n.length; k += 3) {
      const u = V.unite([n[k], n[k + 1], n[k + 2]]);
      n.set(u, k);
    }
    return { p, n, i };
  };

  F.miroir = ({ p, n, c, i }) => {
    const q = Float32Array.from(p);
    const m = Float32Array.from(n);
    for (let k = 0; k < q.length; k += 3) {
      q[k] = -q[k];
      m[k] = -m[k];
    }
    return { p: q, n: m, c, i };
  };

  /* un corps le long d'une ligne : rayon variable, section aplatie, bouts arrondis */
  F.corps = (ligne, rayons, { plat = 1, nv = 40, carre = 2, bouts = [1, 1] } = {}) => {
    const l = ligne.map((q) => (q.length === 3 ? q : [...q, 0]));
    const r = rayons.slice();
    const sens = (k) => V.unite(V.moins(l[Math.min(l.length - 1, k + 1)], l[Math.max(0, k - 1)]));
    const anneaux = [];
    const debut = sens(0);
    const fin = sens(l.length - 1);
    const NB = 9;
    if (bouts[0]) for (let k = NB; k > 0; k--) {
      const a = (k / NB) * Math.PI * 0.497;
      anneaux.push([V.plus(l[0], debut, -r[0] * Math.sin(a) * bouts[0]), r[0] * Math.cos(a), debut]);
    }
    l.forEach((q, k) => anneaux.push([q, r[k], sens(k)]));
    if (bouts[1]) for (let k = 1; k <= NB; k++) {
      const a = (k / NB) * Math.PI * 0.497;
      const R = r[r.length - 1];
      anneaux.push([V.plus(l[l.length - 1], fin, R * Math.sin(a) * bouts[1]), R * Math.cos(a), fin]);
    }
    const pts = [];
    for (const [q, R, t] of anneaux) {
      const cote = V.unite(V.croix([0, 0, 1], t));
      const face = V.croix(t, cote);
      for (let b = 0; b < nv; b++) {
        const a = (b / nv) * G.TAU;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const e = 2 / carre;
        const x = Math.sign(c) * Math.abs(c) ** e * R;
        const y = Math.sign(s) * Math.abs(s) ** e * R * plat;
        pts.push(V.plus(V.plus(q, cote, x), face, y));
      }
    }
    const m = grille(pts, anneaux.length, nv, true);
    /* les normales regardent vers l'extérieur */
    const k = Math.floor(anneaux.length / 2) * nv;
    if (V.point(V.moins(pts[k], anneaux[Math.floor(anneaux.length / 2)][0]), [m.n[k * 3], m.n[k * 3 + 1], m.n[k * 3 + 2]]) < 0) m.n = m.n.map((v) => -v);
    return m;
  };

  const courbe = (p, nb = 14) => {
    const s = [];
    for (let k = 0; k < p.length - 1; k++) {
      const [a, b, c, d] = [p[Math.max(0, k - 1)], p[k], p[k + 1], p[Math.min(p.length - 1, k + 2)]];
      for (let j = 0; j < nb; j++) {
        const t = j / nb;
        s.push([0, 1, 2].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t)));
      }
    }
    s.push(p[p.length - 1]);
    return s;
  };

  /* ---------- l'appareil ---------- */

  /* il suit le haut de l'oreille : fin devant, plein derrière */
  const dos = (() => {
    const l = [];
    const r = [];
    for (let k = 0; k <= 46; k++) {
      const q = k / 46;
      const a = ((62 + q * 188) * Math.PI) / 180;
      const R = 15 + 1.6 * Math.sin(q * Math.PI);
      l.push([Math.cos(a) * R * 0.86, Math.sin(a) * R * 1.14, 0]);
      r.push(G.lerp(2.3, 6.9, G.doux(q * 1.1) ** 1.12));
    }
    return { l, r };
  })();
  F.dos = dos;
  F.PLAT = 0.74;

  const bout = dos.l[0];
  const fil = courbe([[bout[0] + 0.6, bout[1] + 0.2, 0], [bout[0] + 5.6, bout[1] - 0.6, -0.6], [bout[0] + 10.6, bout[1] - 6.5, -1.6], [bout[0] + 12, bout[1] - 14.5, -2.6], [bout[0] + 10.4, bout[1] - 20.5, -3], [bout[0] + 8, bout[1] - 24, -3]]);
  const finFil = fil[fil.length - 1];
  const versFil = V.unite(V.moins(finFil, fil[fil.length - 4]));
  const suit = (d) => V.plus(finFil, versFil, d);
  F.fil = fil;

  /* où poser le signe : au plus large, en bas */
  F.signe = { x: dos.l[43][0] - 0.4, y: dos.l[43][1] + 0.9, taille: 11.6 };

  F.appareil = () => {
    const dehors = (k, e) => {
      const q = dos.l[k];
      const n = V.unite([q[0] / 0.86 / 0.86, q[1] / 1.14 / 1.14, 0]);
      return V.plus(q, n, dos.r[k] * e);
    };
    const ruban = (a, b, e) => Array.from({ length: b - a + 1 }, (_, j) => dehors(a + j, e));
    return {
      coque: F.corps(dos.l, dos.r, { plat: F.PLAT, nv: 56, carre: 2.25 }),
      /* l'anneau de côté : corail à droite, pervenche à gauche */
      anneau: F.corps(dos.l.slice(2, 5), dos.r.slice(2, 5).map((v) => v * 1.045), { plat: F.PLAT, nv: 48, carre: 2.25, bouts: [0.04, 0.04] }),
      bouton: F.corps(ruban(25, 30, 0.93), [0.9, 1.15, 1.2, 1.2, 1.15, 0.9], { plat: 1.7, nv: 24, bouts: [0.6, 0.6] }),
      micros: [F.corps(ruban(12, 14, 0.985), [0.42, 0.46, 0.42], { plat: 1.5, nv: 16 }), F.corps(ruban(18, 20, 0.985), [0.42, 0.46, 0.42], { plat: 1.5, nv: 16 })],
      tube: F.corps(fil, fil.map(() => 0.85), { nv: 20, bouts: [0, 0] }),
      cable: F.corps(fil, fil.map(() => 0.26), { nv: 10, bouts: [0, 0] }),
      ecouteur: F.corps([0, 1, 2, 3, 4, 5, 6].map(suit), [1.5, 1.9, 1.95, 1.95, 1.95, 1.85, 1.5], { nv: 28, bouts: [0.5, 0.5] }),
      dome: F.corps([4.6, 4.7, 5, 5.7, 6.7, 7.9, 9, 9.9, 10.5, 10.8].map(suit), [3.9, 4.25, 4.45, 4.5, 4.35, 3.95, 3.35, 2.6, 1.8, 0.9], { nv: 36, bouts: [0, 0.6] })
    };
  };

  /* la place occupée, vue à plat : sert à creuser le plateau */
  F.capsules = (() => {
    const s = [];
    dos.l.forEach((q, k) => { if (k % 2 === 0) s.push([q[0], q[1], dos.r[k]]); });
    fil.forEach((q, k) => { if (k % 5 === 0) s.push([q[0], q[1], 1.6]); });
    for (let d = 0; d <= 10; d += 2) s.push([...suit(d).slice(0, 2), d < 4 ? 2.4 : 4.6]);
    return s;
  })();
}
