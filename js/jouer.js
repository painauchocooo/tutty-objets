/* Tutty : jouer.
   Le tambourin, dont la boîte vide garde les sept cymbalettes, et l'éventail aux sept façons de se parler. */
{
  const G = TT.geo;
  const C = TT.couleurs;
  const D = TT.degrades;
  const E = TT.eclat;
  const N = TT.ensembles;
  const M = TT.matieres;
  const F = TT.volumes;
  const O = TT.objets;
  const S = TT.studio;
  const Q = TT.regie;
  const Z = TT.scenes;
  const T3 = THREE;
  const { maille } = F;

  /* ---------- le tambourin ---------- */

  O.tambourin = () => {
    const g = new T3.Group();
    const [R, W, H] = [9, 0.6, 3.6];
    const [BAS, TROU] = [0.95, 1.7];
    const bois = () => M.teinte(M.doux('#FFFFFF'), 'aube', { axe: [0, 1, 0], de: -0.6, a: H * 1.25 });
    const cercle = F.anneau(R - W, R, 160);
    const bas = maille(F.couche(cercle, BAS, 0.12, 4), bois());
    g.add(bas);
    const haut = maille(F.couche(cercle, H - BAS - TROU, 0.12, 4), M.teinte(M.doux('#FFFFFF'), 'aube', { axe: [0, 1, 0], de: -0.6 - BAS - TROU, a: H * 1.25 - BAS - TROU }));
    haut.position.y = BAS + TROU;
    g.add(haut);
    const OUVERT = 0.52;
    const montant = M.teinte(M.doux('#FFFFFF'), 'aube', { axe: [0, 1, 0], de: -0.6 - BAS + 0.1, a: H * 1.25 - BAS + 0.1 });
    for (let i = 0; i < 7; i++) {
      const a = E.angle(i) + E.PAS / 2;
      const p = maille(F.couche(F.arc(R - W + 0.03, R - 0.03, a - (E.PAS * (1 - OUVERT)) / 2, a + (E.PAS * (1 - OUVERT)) / 2), TROU + 0.2, 0), montant);
      p.position.y = BAS - 0.1;
      g.add(p);
    }
    /* le fond de la boîte */
    g.add(maille(F.couche(F.contour(F.cercle(R - W + 0.02)), 0.3), M.carton(C.corail)));
    /* sept paires de cymbalettes, une par voix */
    const dore = M.metal('#E9D9A6', 0.24);
    const corail = M.metal('#FF8A78', 0.26);
    const zil = F.tour([[0.09, 0.16], [0.3, 0.2], [0.42, 0.06], [0.98, 0], [1, 0.03], [0.44, 0.1], [0.31, 0.25], [0.09, 0.21], [0.09, 0.16]], 56);
    g.zils = [];
    for (let i = 0; i < 7; i++) {
      const a = E.angle(i);
      const [x, z] = [Math.cos(a) * (R - W / 2), Math.sin(a) * (R - W / 2)];
      const axe = maille(new T3.CylinderGeometry(0.07, 0.07, TROU + 0.2, 14), M.metal());
      axe.position.set(x, BAS + TROU / 2, z);
      g.add(axe);
      [0, 1].forEach((k) => {
        const o = maille(zil, i === E.ACCENT ? corail : dore);
        if (k) o.rotation.x = Math.PI;
        o.position.set(x, BAS + 0.52 + k * 0.62, z);
        o.y0 = o.position.y;
        o.rang = N.rang[i];
        o.dessus = k;
        g.add(o);
        g.zils.push(o);
      });
    }
    /* la peau : le couvercle de la boîte, tendu */
    const image = M.toile(1400, 1400, (c, l) => {
      const r = c.createRadialGradient(l / 2, l / 2, l * 0.04, l / 2, l / 2, l * 0.5);
      for (let k = 0; k <= 16; k++) r.addColorStop(k / 16, D.hex('midi', k / 16));
      c.fillStyle = r;
      c.fillRect(0, 0, l, l);
      N.peint(c, 7, l / 2, l / 2, l * 0.76, C.nuit, C.blanc, { centre: [0, 0] });
    });
    const RP = R - 0.16;
    const peau = maille(F.habille(F.couche(F.contour(F.cercle(RP, 140)), 0.12, 0.05, 3), -RP, -RP, 2 * RP, 2 * RP), M.imprime(image, { roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35 }));
    peau.position.y = H - 0.02;
    g.add(peau);
    return g;
  };

  Z.tambourin = (toile) => {
    const s = S.prise(toile, { degrade: 'fete', but: [0, 2, 0], portee: 17, angle: 25, ouverture: 0.12, ombre: '#7A0E22' });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0.24, haut: 0.74, loin: 50, etroit: 1.14, serre: [0, 0.18] });
    const t0 = O.tambourin();
    s.scene.add(t0);
    const coup = Q.coup(1.9);
    return {
      s,
      m,
      geste() {
        coup.part();
        return 'secoue';
      },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = coup.avance(dt, calme);
        if (b) {
          const u = coup.t < 0 ? 0 : G.doux(coup.t / 0.18) * G.doux((1.9 - coup.t) / 0.9);
          const p = coup.t * 37;
          t0.position.y = u * (2.6 + Math.abs(Math.sin(p / 2)) * 0.7);
          t0.rotation.set(Math.sin(p / 2) * 0.16 * u + 0.12 * u, Math.sin(p / 4) * 0.12 * u, Math.cos(p / 2) * 0.17 * u);
          t0.zils.forEach((o) => {
            const x = Math.sin(p + o.rang * 1.9 + o.dessus * 2);
            o.position.y = o.y0 + x * 0.17 * u;
            o.rotation.z = x * 0.16 * u;
          });
        }
        return a || b;
      }
    };
  };

  /* ---------- l'éventail ---------- */

  O.CONSEILS = [['Parle-moi', 'de face'], ['Coupe', 'la radio'], ['Un seul', 'à la fois'], ['Articule', 'sans crier'], ['Redis-le', 'autrement'], ['Viens', 'plus près'], ['Prends', 'ton temps']];

  O.eventail = () => {
    const g = new T3.Group();
    const U = 0.122;
    const EP = 0.17;
    const [r0, r1] = [16.5, 29.5];
    const chant = M.chant();
    g.lames = Array.from({ length: 7 }, (_, k) => {
      const i = N.ORDRE[k];
      const deg = D.ETATS[k + 1];
      const image = M.toile(1200, 1200, (c, l) => {
        const e = l / 240;
        const centre = l / 2;
        D.remplit(c, deg, 0, centre - 104 * e, l, 92 * e);
        c.fillStyle = D.hex(deg, 1);
        c.fillRect(0, centre - 13 * e, l, l);
        c.save();
        c.translate(centre, centre - 45 * e);
        /* à gauche du logo, on lit depuis la pointe : aucun mot n'est à l'envers */
        c.rotate(i > 3 ? Math.PI / 2 : -Math.PI / 2);
        c.textAlign = i > 3 ? 'right' : 'left';
        c.font = `700 ${7.4 * e}px "Inter Tight", Inter, sans-serif`;
        O.CONSEILS[k].forEach((mot, n) => {
          c.fillStyle = D.encre(deg, 0.2, 0.62);
          c.fillText(mot, 0, (n * 8 - 1.6) * e);
        });
        c.restore();
      });
      const papier = [M.imprime(image, { roughness: 0.55 }), chant];
      const cote = 240 * U;
      const lame = new T3.Group();
      const long = 32.4 + 67.6 * E.longueurs[i];
      const v = F.couche(F.forme(E.piece(E.angle(0), { r0: 32.4, long: long - 32.4, court: 31, w: 20, dx: 0, dy: 0 }), U), EP, 0.02, 2);
      const rond = F.couche(F.anneau(r0 * U, r1 * U, 72), EP, 0.02, 2);
      [v, rond].forEach((f) => lame.add(maille(F.habille(f, -cote / 2, -cote / 2, cote, cote), papier)));
      lame.position.y = k * (EP + 0.015);
      lame.place = i;
      g.add(lame);
      return lame;
    });
    /* l'œillet : on passe le doigt dedans */
    const h = 7 * (EP + 0.015);
    g.add(maille(F.tour([[r0 * U - 0.16, -0.05], [r0 * U + 0.4, -0.05], [r0 * U + 0.02, 0.02], [r0 * U + 0.02, h], [r0 * U + 0.42, h + 0.02], [r0 * U + 0.36, h + 0.12], [r0 * U - 0.1, h + 0.12], [r0 * U - 0.16, h], [r0 * U - 0.16, -0.05]], 72), M.metal('#E8EAF4', 0.22)));
    /* q : 0 replié, un seul V ; 1 ouvert, le logo entier */
    g.ouvre = (q) => {
      const u = G.doux(q);
      g.lames.forEach((l) => { l.rotation.y = -(l.place - 2) * E.PAS * u - 0.62 * (1 - u) + u * -2 * E.PAS; });
    };
    g.ouvre(0);
    return g;
  };

  Z.eventail = (toile) => {
    const s = S.prise(toile, { degrade: 'seuil', fond: C.corail, but: [0, 0.6, 0], portee: 18, angle: 25, ouverture: 0.12, ombre: '#02062A' });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0, haut: 1.12, loin: 64, etroit: 1.14, bornes: [0.2, 1.5], serre: [0, 0.15] });
    const e = O.eventail();
    e.position.y = 0.05;
    s.scene.add(e);
    const q = Q.glisse(0, 1.7);
    return {
      s,
      m,
      geste(o) {
        q.cible = o ? 1 : 0;
        m.vise.haut = o ? 1.24 : 1.12;
      },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = q.avance(dt, calme);
        if (b) e.ouvre(q.x);
        return a || b;
      }
    };
  };
}
