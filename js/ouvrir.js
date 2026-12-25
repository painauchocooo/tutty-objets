/* Tutty : ouvrir.
   L'orange qu'on épluche en sept, la boîte qui monte en sept marches. */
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
  const PI = Math.PI;
  const { maille } = F;

  /* ---------- l'orange ---------- */

  const R = 6;
  const EP = 0.42;
  /* angle par unité du signe : les bras s'arrêtent à l'équateur */
  const K = 0.0155;
  const [DEDANS, DEHORS] = [21, 172];
  const ECART = 12.65;

  /* la même coupe que la boîte, enroulée sur une boule : l'épluchure tourne un peu, comme une vraie */
  const quartier = (i) => {
    const [NR, NA] = [44, 14];
    const point = (u, v, r) => {
      const rho = G.lerp(DEDANS, DEHORS, u);
      const jeu = 0.32;
      const a0 = E.angle(i) - Math.asin((ECART - jeu) / rho);
      const a1 = E.angle(i + 1) - Math.asin((ECART + jeu) / rho);
      const f = G.lerp(a0, a1, v);
      const t = rho * K;
      return [Math.sin(t) * Math.cos(f) * r, Math.cos(t) * r, Math.sin(t) * Math.sin(f) * r];
    };
    const peau = (r, dehors) => {
      const [p, n, id] = [[], [], []];
      for (let a = 0; a <= NR; a++) {
        for (let b = 0; b <= NA; b++) {
          const q = point(a / NR, b / NA, r);
          p.push(...q);
          n.push(...q.map((x) => (dehors ? x : -x) / r));
          if (a < NR && b < NA) {
            const k = a * (NA + 1) + b;
            const w = [k, k + 1, k + NA + 2, k + NA + 1];
            id.push(...(dehors ? [w[0], w[1], w[2], w[0], w[2], w[3]] : [w[0], w[2], w[1], w[0], w[3], w[2]]));
          }
        }
      }
      const g = new T3.BufferGeometry();
      g.setAttribute('position', new T3.Float32BufferAttribute(p, 3));
      g.setAttribute('normal', new T3.Float32BufferAttribute(n, 3));
      g.setIndex(id);
      return g;
    };
    /* la tranche : blanche, comme sous le zeste */
    const tour = [];
    for (let a = 0; a <= NR; a++) tour.push([a / NR, 0]);
    for (let b = 1; b <= NA; b++) tour.push([1, b / NA]);
    for (let a = NR - 1; a >= 0; a--) tour.push([a / NR, 1]);
    for (let b = NA - 1; b >= 0; b--) tour.push([0, b / NA]);
    const [p, id] = [[], []];
    tour.forEach(([u, v], k) => {
      p.push(...point(u, v, R), ...point(u, v, R - EP));
      if (k) id.push(k * 2 - 2, k * 2 - 1, k * 2 + 1, k * 2 - 2, k * 2 + 1, k * 2);
    });
    const bord = new T3.BufferGeometry();
    bord.setAttribute('position', new T3.Float32BufferAttribute(p, 3));
    bord.setIndex(id);
    bord.computeVertexNormals();
    return { dehors: peau(R, true), dedans: peau(R - EP, false), bord };
  };

  O.orange = () => {
    const g = new T3.Group();
    const PIED = 1.55;
    const boule = new T3.Group();
    boule.position.y = R + PIED - 0.45;
    g.add(boule);
    const formes = N.formes(Array(7).fill(1), { centre: [0, 0] });
    const zeste = M.chant();
    zeste.side = T3.DoubleSide;
    const matiere = (deg, de, a) => {
      const m = M.teinte(M.carton('#FFFFFF'), deg, { axe: [0, 1, 0], de, a });
      m.side = T3.DoubleSide;
      return m;
    };
    const dehors = matiere('maree', R * 1.3, -R * 0.7);
    const dedans = matiere('braise', R * 0.75, -R);
    g.quartiers = Array.from({ length: 7 }, (_, i) => {
      const q = quartier(i);
      const pivot = new T3.Group();
      const bas = DEHORS * K;
      const a = E.angle(i) + E.PAS / 2 - Math.asin(ECART / DEHORS);
      const vers = [Math.cos(a), Math.sin(a)];
      const p = [Math.sin(bas) * vers[0] * R, Math.cos(bas) * R, Math.sin(bas) * vers[1] * R];
      const v = F.surBoule(F.affine(F.couche(F.forme(formes[i], 1), 0.03, 0), 9), R + 0.004, K);
      for (const [geo, m] of [[q.dehors, dehors], [q.dedans, dedans], [q.bord, zeste], [v, M.vernis(i === E.ACCENT ? C.corail : C.nuit)]]) {
        const o = maille(geo, m);
        o.position.set(-p[0], -p[1], -p[2]);
        pivot.add(o);
      }
      pivot.position.set(...p);
      pivot.axe = new T3.Vector3(vers[1], 0, -vers[0]);
      boule.add(pivot);
      return pivot;
    });
    /* le coquetier */
    g.add(maille(F.tour([[0, 0], [2.5, 0], ...F.arrondi(2.5, 0.16, 0.16, -0.5, 0.3, 8), [1.5, 0.75], [1.7, 1.3], [2.25, PIED], [2.1, PIED + 0.06], [0, PIED + 0.02]], 90), M.doux(C.nuit)));
    /* le cœur : les deux appareils, dos à dos sur un noyau citron */
    const noyau = maille(F.tour([[0, 0], [1.9, 0], [2, 0.12], [1.7, 0.95], ...F.arrondi(1.55, 0.95, 0.15, 0, 0.5, 6), [0, 1.1]], 72), M.doux(C.citron));
    noyau.position.y = PIED + 0.05;
    g.add(noyau);
    g.paire = [-1, 1].map((c) => {
      const a = O.appareil(c, 'midi', C.nuit);
      a.position.set(c * 1.35, PIED + 3.7, 0.2);
      a.rotation.y = c * 0.25;
      a.scale.multiplyScalar(0.92);
      g.add(a);
      return a;
    });
    /* q : 0 fermée, 1 épluchée ; les quartiers tombent dans l'ordre des sept jours */
    g.epluche = (q) => g.quartiers.forEach((p, i) => {
      const u = G.ressort(G.borne(q * 2.1 - N.rang[i] * 0.18));
      p.quaternion.setFromAxisAngle(p.axe, u * 1.06);
    });
    g.epluche(0);
    return g;
  };

  Z.orange = (toile) => {
    const s = S.prise(toile, { degrade: 'aube', fond: C.citron, but: [0, 5.4, 0], portee: 15, angle: 25, ouverture: 0.12, ombre: '#46602A' });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0.3, haut: 0.62, loin: 36, etroit: 1.14, serre: [0, 0.14] });
    const orange = O.orange();
    s.scene.add(orange);
    const q = Q.glisse(0, 2.6);
    return {
      s,
      m,
      geste(o) {
        q.cible = o ? 1 : 0;
        m.vise.loin = o ? 57 : 36;
        m.vise.but.y = o ? 4 : 5.4;
        m.vise.haut = o ? 0.72 : 0.62;
      },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = q.avance(dt, calme);
        if (b) orange.epluche(q.x);
        return a || b;
      }
    };
  };

  /* ---------- le crescendo ---------- */

  const HAUT = 3;
  const MARCHE = 2.05;
  const sept = (r) => Array.from({ length: 7 }, (_, k) => {
    const a = PI / 2 + PI / 7 + k * E.PAS;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });

  O.crescendo = () => {
    const g = new T3.Group();
    const [R0, R1] = [12.2, 4.7];
    const pas = (R0 - R1) / 7;
    g.marches = Array.from({ length: 7 }, (_, k) => {
      const o = new T3.Group();
      const [dehors, dedans] = [R0 - k * pas - (k ? 0.05 : 0), R0 - (k + 1) * pas];
      const plan = F.contour(sept(dehors));
      const plein = k === 6;
      plan.holes.push(F.trou(sept(plein ? R1 : dedans)));
      /* la couleur monte d'une marche à l'autre sans se couper */
      const m = M.teinte(M.carton('#FFFFFF'), 'gamme', { axe: [0, 1, 0], de: -k * HAUT * 1.02, a: (7 - k) * HAUT * 1.02 });
      o.add(maille(F.couche(plan, HAUT, 0.07, 3), m));
      /* le symbole de la marche, sur la face de devant */
      const image = M.image(M.toile(256, 256, (c, l) => N.peint(c, k + 1, l / 2, l / 2, l * 0.94, k < 3 ? C.citron : C.nuit, k < 3 ? C.corail : C.blanc, { centre: [0, 0], coupe: 'petit' })));
      const signe = maille(new T3.PlaneGeometry(1.86, 1.86), new T3.MeshPhysicalMaterial({ map: image, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), { projette: false });
      signe.position.set(0, HAUT - 1.02, dehors * Math.cos(PI / 7) + 0.012);
      o.add(signe);
      g.add(o);
      return o;
    });
    /* tout en haut : le lit des appareils */
    const lit = maille(F.couche(F.contour(sept(R1 + 0.02)), 0.3, 0.02), M.doux(C.nuit));
    lit.position.y = 1.7;
    const haut = g.marches[6];
    haut.add(lit);
    [-1, 1].forEach((c) => {
      const a = O.appareil(c, C.citron, C.nuit);
      a.rotation.x = -PI / 2;
      a.position.set(c * 1.78, 2.5, 0.05);
      a.scale.multiplyScalar(0.88);
      haut.add(a);
    });
    g.monte = (q) => {
      let y = 0;
      g.marches.forEach((o, k) => {
        if (k) y += MARCHE * G.ressort(G.borne(q * 1.9 - (6 - k) * 0.15));
        o.position.y = y;
      });
    };
    g.monte(0);
    return g;
  };

  Z.crescendo = (toile) => {
    const s = S.prise(toile, { degrade: 'braise', but: [0, 1.8, 0], portee: 20, angle: 25, ouverture: 0.13, ombre: '#7E3A12' });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0.36, haut: 0.86, loin: 62, etroit: 1.2, serre: [0, 0.12] });
    const pile = O.crescendo();
    s.scene.add(pile);
    const q = Q.glisse(0, 2);
    return {
      s,
      m,
      geste(o) {
        q.cible = o ? 1 : 0;
        m.vise.haut = o ? 0.5 : 0.86;
        m.vise.but.y = o ? 6.6 : 1.8;
        m.vise.loin = o ? 70 : 62;
      },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = q.avance(dt, calme);
        if (b) pile.monte(q.x);
        return a || b;
      }
    };
  };
}
