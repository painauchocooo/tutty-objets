/* Tutty : la boîte des sept jours.
   Les traits de coupe sont ceux du logo : ils passent dans le vide entre deux V, parallèles aux bras.
   Chaque volet porte donc un V entier. Le rond du milieu est un vrai trou, et l'étui apparaît dedans.
   Autour, une bande de sept volets tient le tout : c'est le livret. */
{
  const G = TT.geo;
  const C = TT.couleurs;
  const E = TT.eclat;
  const N = TT.ensembles;
  const M = TT.matieres;
  const F = TT.volumes;
  const T3 = THREE;
  const D = TT.degrades;
  const P = {};
  TT.pack = P;

  /* le signe fait 200 unités ; une unité = 0,74 mm sur la boîte */
  P.K = 0.074;
  P.HAUT = 5;
  P.TROU = 21;
  P.PUITS = 57;
  P.COIN = 118;
  /* le trait de coupe passe à mi-chemin entre un grand bras et le petit bras voisin */
  const ECART = 12.65;

  const e = (i) => [Math.cos(E.angle(i)), Math.sin(E.angle(i))];
  const n = (i) => [-Math.sin(E.angle(i)), Math.cos(E.angle(i))];
  const sur = (i, c, s) => [e(i)[0] * s - n(i)[0] * c, e(i)[1] * s - n(i)[1] * c];
  P.coin = (i, r = P.COIN) => sur(i, ECART, Math.sqrt(r * r - ECART * ECART));

  const croise = (p, d, q, f) => {
    const k = d[0] * f[1] - d[1] * f[0];
    const t = ((q[0] - p[0]) * f[1] - (q[1] - p[1]) * f[0]) / k;
    return [p[0] + d[0] * t, p[1] + d[1] * t];
  };

  /* un volet vu à plat, en unités du signe ; retrait : le jeu tout autour ; dedans : rayon du trou */
  P.volet = (i, retrait, dedans) => {
    const [a, b] = [P.coin(i), P.coin(i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const vers = [-u[1], u[0]];
    const bord = [a[0] + vers[0] * retrait, a[1] + vers[1] * retrait];
    const [c0, c1] = [ECART - retrait, ECART + retrait];
    const p = [croise(bord, u, sur(i, c0, 0), e(i)), croise(bord, u, sur(i + 1, c1, 0), e(i + 1))];
    const i1 = sur(i + 1, c1, Math.sqrt(dedans * dedans - c1 * c1));
    const i0 = sur(i, c0, Math.sqrt(dedans * dedans - c0 * c0));
    let a1 = Math.atan2(i1[1], i1[0]);
    const a0 = Math.atan2(i0[1], i0[0]);
    if (a1 < a0) a1 += G.TAU;
    for (let k = 0; k <= 12; k++) {
      const t = G.lerp(a1, a0, k / 12);
      p.push([Math.cos(t) * dedans, Math.sin(t) * dedans]);
    }
    return p;
  };
  const cm = (p) => p.map(([x, y]) => [x * P.K, y * P.K]);
  const cercle = (r, nb = 72) => Array.from({ length: nb }, (_, k) => [Math.cos((k / nb) * G.TAU) * r, Math.sin((k / nb) * G.TAU) * r]);

  /* le dedans d'un volet : le nom du jour côté pli, le symbole vers la pointe */
  const dedans = (rang) => {
    const f = N.liste[rang + 1];
    return M.toile(768, 768, (c, l) => {
      D.remplit(c, f.deg, 0, 0, l, l * 0.86);
      c.fillStyle = D.hex(f.deg, 1);
      c.fillRect(0, l * 0.855, l, l * 0.15);
      c.fillStyle = D.encre(f.deg, 0.08, 0.36);
      c.textAlign = 'center';
      c.font = '700 124px "Inter Tight", Inter, sans-serif';
      c.fillText(f.nom, l / 2, 168);
      c.font = '600 40px "Inter Tight", Inter, sans-serif';
      c.fillText(f.lieu, l / 2, 228);
      N.peint(c, rang + 1, l / 2, 420, 250, f.a, f.b);
    });
  };

  /* ---------- la bande : un livret de sept volets, fermé en couronne ou déplié ---------- */

  P.COTE = Math.hypot(P.coin(1)[0] - P.coin(0)[0], P.coin(1)[1] - P.coin(0)[1]) * P.K + 0.06;

  /* chaque image n'est peinte qu'une fois, même si la boîte revient dans plusieurs scènes */
  const garde = new Map();
  const unique = (cle, fait) => {
    if (!garde.has(cle)) garde.set(cle, fait());
    return garde.get(cle);
  };

  const page = (rang, face) => {
    const f = N.liste[rang + 1];
    const L = 1140;
    const H = 750;
    return M.toile(L, H, (c) => {
      const recto = face === 'dehors';
      D.remplit(c, recto ? 'veille' : f.deg, 0, 0, L, H);
      if (recto) {
        N.peint(c, rang + 1, L / 2, H / 2, 520, C.citron, C.corail);
        return;
      }
      N.peint(c, rang + 1, L - 240, 268, 390, f.a, f.b);
      c.fillStyle = D.encre(f.deg, 0.76, 0.93);
      c.font = '700 158px "Inter Tight", Inter, sans-serif';
      c.fillText(f.nom, 52, 690);
      c.fillStyle = D.encre(f.deg, 0.05, 0.42);
      c.font = '600 60px "Inter Tight", Inter, sans-serif';
      let ligne = '';
      let y = 104;
      for (const m of f.texte.split(' ')) {
        if (c.measureText(`${ligne} ${m}`).width > 620) {
          c.fillText(ligne, 56, y);
          ligne = m;
          y += 70;
        } else ligne = ligne ? `${ligne} ${m}` : m;
      }
      c.fillText(ligne, 56, y);
    });
  };

  P.livret = () => {
    const g = new T3.Group();
    const chant = M.chant();
    const geo = new T3.BoxGeometry(P.COTE, P.HAUT, 0.05);
    const volets = Array.from({ length: 7 }, (_, k) => {
      const lu = unique(`lu${k}`, () => M.imprime(page(k, 'dedans')));
      const vu = unique(`vu${k}`, () => M.imprime(page(6 - k, 'dehors')));
      const o = F.maille(geo, [chant, chant, chant, chant, lu, vu]);
      g.add(o);
      return o;
    });
    const tourne = G.TAU / 7;
    const [a, b] = [P.coin(0), P.coin(1)];
    const depart = Math.atan2(b[1] - a[1], b[0] - a[0]);
    /* q : 0 en couronne, 1 déplié en accordéon ; pli : ouverture de l'accordéon ; face : vers qui il se tourne */
    g.plie = (q, pli = 0.62, face = 0) => {
      const u = G.doux(q);
      const p = [[0, 0]];
      const sens = [];
      for (let k = 0; k < 7; k++) {
        const couronne = depart + k * tourne;
        const plat = face + (k % 2 ? 1 : -1) * pli;
        sens.push(G.lerp(couronne, plat, u));
        const [x, z] = p[k];
        p.push([x + Math.cos(sens[k]) * P.COTE, z + Math.sin(sens[k]) * P.COTE]);
      }
      const mx = p.slice(0, 7).reduce((s, v, k) => s + (v[0] + p[k + 1][0]) / 14, 0);
      const mz = p.slice(0, 7).reduce((s, v, k) => s + (v[1] + p[k + 1][1]) / 14, 0);
      volets.forEach((o, k) => {
        o.position.set((p[k][0] + p[k + 1][0]) / 2 - mx, P.HAUT / 2, (p[k][1] + p[k + 1][1]) / 2 - mz);
        o.rotation.y = -sens[k];
      });
    };
    g.plie(0);
    return g;
  };

  /* ---------- la boîte ---------- */

  P.boite = ({ etui = true, livret = true, objets = true } = {}) => {
    const g = new T3.Group();
    const dehors = M.teinte(M.carton(C.nuit), 'veille', { axe: [0, 0, 1], de: 0, a: 6.4 });
    const chant = M.chant();
    const coins = cm(Array.from({ length: 7 }, (_, i) => P.coin(i)));
    const EP = 0.17;

    /* la caisse : un pourtour, sept cloisons, un puits rond */
    const caisse = F.contour(coins);
    caisse.holes.push(F.trou(cm(cercle(P.PUITS))));
    for (let i = 0; i < 7; i++) caisse.holes.push(F.trou(cm(P.volet(i, 1.7, P.PUITS + 3))));
    const corps = F.maille(F.couche(caisse, P.HAUT - EP * 2, 0.025, 2), M.carton(C.roi));
    corps.position.y = EP;
    g.add(corps, F.maille(F.couche(F.contour(coins), EP, 0.02, 2), M.carton(C.roi)));

    /* le fond de chaque case, relevé pour présenter l'objet ; le socle de l'étui */
    const SOL = 2.5;
    for (let i = 0; i < 7; i++) {
      const o = F.maille(F.couche(F.contour(cm(P.volet(i, 2, P.PUITS + 3.4))), SOL, 0.03, 2), M.teinte(M.carton('#FFFFFF'), N.liste[N.rang[i] + 1].deg, { rond: true, de: 8.6, a: 4 }));
      o.position.y = EP;
      g.add(o);
    }
    const socle = F.maille(F.couche(F.contour(cm(cercle(P.PUITS - 0.5))), 1.5, 0.03, 2), M.carton(C.pervenche));
    socle.position.y = EP;
    g.add(socle);

    if (etui) {
      g.etui = TT.objets.etui('fete');
      g.etui.position.y = EP + 1.5;
      g.add(g.etui);
    }
    if (objets) {
      for (let k = 0; k < 7; k++) {
        const i = N.ORDRE[k];
        const o = TT.objets.cadeaux[k]();
        const z = cm(P.volet(i, 2, P.PUITS + 3.4));
        const bords = [z[0], z[1], z[2], z[z.length - 1]];
        o.position.set(bords.reduce((s, q) => s + q[0], 0) / 4, EP + SOL, bords.reduce((s, q) => s + q[1], 0) / 4);
        const u = Math.atan2(z[1][1] - z[0][1], z[1][0] - z[0][0]);
        o.rotation.y = -u + Math.PI;
        g.add(o);
      }
    }

    /* les volets : chacun bascule sur son grand bord */
    const formes = N.formes(Array(7).fill(1), { centre: [0, 0] });
    g.volets = Array.from({ length: 7 }, (_, i) => {
      const [a, b] = [coins[i], coins[(i + 1) % 7]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = new T3.Vector3((b[0] - a[0]) / l, 0, (b[1] - a[1]) / l);
      const haut = new T3.Vector3(0, 1, 0);
      const vers = u.clone().cross(haut);
      const pivot = new T3.Group();
      const m = new T3.Matrix4().makeBasis(u, haut, vers).setPosition((a[0] + b[0]) / 2, P.HAUT - EP, (a[1] + b[1]) / 2);
      pivot.applyMatrix4(m);
      const retour = m.clone().invert();
      const plan = cm(P.volet(i, 0.35, P.TROU));
      const couche = (haut0, ep, matiere, arete) => {
        const q = F.couche(F.contour(plan), ep, arete, 2);
        q.translate(0, P.HAUT - EP + haut0, 0);
        q.applyMatrix4(retour);
        return F.maille(q, matiere);
      };
      const rang = N.rang[i];
      const dessous = couche(0, 0.07, [unique(`volet${rang}`, () => M.imprime(dedans(rang))), chant], 0);
      F.habille(dessous.geometry, -l / 2, 0, l, l, true);
      pivot.add(dessous, couche(0.07, EP - 0.07, [dehors, chant], 0));
      const v = F.couche(F.forme(formes[i], P.K), 0.026, 0.012, 2);
      v.translate(0, P.HAUT - 0.004, 0);
      v.applyMatrix4(retour);
      pivot.add(F.maille(v, M.vernis(i === E.ACCENT ? C.corail : C.citron), { projette: false }));
      pivot.jour = rang + 1;
      g.add(pivot);
      return pivot;
    });

    if (livret) {
      g.livret = P.livret();
      g.livret.plie(0);
      g.add(g.livret);
    }

    /* q[jour] de 0 à 1 ; le volet dépasse un peu avant de se poser */
    g.ouvre = (q, angle = 2.62) => {
      g.volets.forEach((v) => {
        const t = G.borne(q(v.jour));
        v.matrixAutoUpdate = true;
        const pose = t >= 1 ? 1 : 1 - (1 - t) ** 3 * Math.cos(t * 5.2);
        v.inclinaison = t <= 0 ? 0 : -angle * pose;
      });
      g.volets.forEach((v) => {
        v.base ||= v.quaternion.clone();
        v.quaternion.copy(v.base).multiply(new T3.Quaternion().setFromAxisAngle(new T3.Vector3(1, 0, 0), v.inclinaison));
      });
    };
    return g;
  };
}
