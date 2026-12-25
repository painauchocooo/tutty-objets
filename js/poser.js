/* Tutty : poser.
   Ce qu'on laisse dehors, sur la table ou l'étagère : le chœur, le lever, le mobile. */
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

  /* ---------- le chœur : un V plus une tête, c'est quelqu'un ---------- */

  const K = 0.062;
  const corps = () => F.forme(E.piece(-PI / 2, { r0: 0, long: 100, court: 58, w: 25, tour: -E.PAS / 2, dx: 0, dy: 0 }), K);
  let moule = null;

  /* un chanteur : bras levés, tête ronde, bouche qui s'ouvre */
  O.chanteur = (deg, tete, encre = C.nuit) => {
    moule ||= F.assied(F.debout(corps(), 1.55, 0.42, 6, 18));
    const g = new T3.Group();
    const buste = new T3.Group();
    buste.add(maille(moule, M.teinte(M.doux('#FFFFFF'), deg, { axe: [0, 1, 0], de: 0, a: 6.4 })));
    const crane = new T3.Group();
    crane.position.y = 4.62;
    crane.add(maille(new T3.SphereGeometry(1.02, 48, 32), M.doux(tete)));
    const noir = M.brillant(encre);
    [-1, 1].forEach((c) => {
      const o = maille(new T3.SphereGeometry(0.105, 20, 14), noir, { projette: false });
      o.position.set(c * 0.34, 0.2, 0.94);
      crane.add(o);
    });
    g.bouche = maille(new T3.SphereGeometry(0.25, 28, 20), noir, { projette: false });
    g.bouche.position.set(0, -0.26, 0.9);
    crane.add(g.bouche);
    buste.add(crane);
    /* le pied : un palet, pour tenir debout */
    const pied = maille(F.tour([[0, 0], [1.2, 0], ...F.arrondi(1.24, 0.14, 0.14, -0.5, 0.5, 8), [0, 0.28]], 48), M.doux(D.hex(deg, 0)));
    buste.position.y = 0.2;
    g.add(buste, pied);
    g.buste = buste;
    g.crane = crane;
    /* v : ce qu'il chante, de 0 à 1 */
    g.chante = (v, t = 0) => {
      const vibre = v * (0.82 + 0.18 * Math.sin(t * 19));
      g.bouche.scale.set(0.62 + 0.45 * vibre, 0.62 + 0.95 * vibre, 0.6);
      buste.scale.set(1 - 0.035 * vibre, 1 + 0.06 * vibre, 1);
      buste.rotation.z = Math.sin(t * 4.2) * 0.07 * v;
      crane.rotation.x = -0.24 * v;
    };
    g.chante(0);
    return g;
  };

  /* la coupelle : le rond du milieu, où dorment les deux appareils */
  O.coupelle = (r = 4.1) => {
    const g = new T3.Group();
    const p = [[0, 0], [r * 0.7, 0], ...F.arrondi(r * 0.72, 0.5, 0.5, -0.5, -0.12, 8), [r, 0.98], ...F.arrondi(r - 0.1, 1.02, 0.1, 0, 1, 8), [r * 0.76, 0.34], [r * 0.7, 0.26], [0, 0.26]];
    g.add(maille(F.tour(p), M.teinte(M.doux('#FFFFFF'), 'midi', { rond: true, de: 0.6, a: r })));
    [-1, 1].forEach((c) => {
      const a = O.appareil(c, C.nuit, C.citron);
      a.rotation.set(-PI / 2, 0, c * 0.1);
      a.position.set(c * 1.55, 0.74, 0.1);
      a.scale.multiplyScalar(0.86);
      g.add(a);
    });
    return g;
  };

  Z.choeur = (toile) => {
    const s = S.prise(toile, { degrade: 'joue', but: [0, 3.2, -1.5], portee: 19, angle: 25, ouverture: 0.13, ombre: '#7A1F4E' });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0.12, haut: 0.34, loin: 53, etroit: 1.32, bornes: [0.1, 1.2], cadre: [0.12, 0.1], serre: [0, 0.15] });
    const tetes = [C.pervenche, C.citron, C.corail, C.nuit, C.citron, C.pervenche, C.nuit];
    const tailles = [0.92, 1.12, 0.74, 1.18, 1, 0.66, 1.06];
    const eux = Array.from({ length: 7 }, (_, k) => {
      const o = O.chanteur(D.ETATS[k + 1], tetes[k], tetes[k] === C.nuit ? C.citron : C.nuit);
      const a = PI * (1.12 + (k / 6) * 0.76);
      o.position.set(Math.cos(a) * 11, 0, Math.sin(a) * 8.6 + 3.2);
      o.rotation.y = Math.atan2(-o.position.x, 9 - o.position.z) * 0.8;
      o.scale.setScalar(tailles[k]);
      s.scene.add(o);
      return o;
    });
    const coupelle = O.coupelle();
    coupelle.position.set(0, 0, 4.6);
    s.scene.add(coupelle);
    const chant = Q.coup(3.6);
    return {
      s,
      m,
      geste: () => chant.part(),
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = chant.avance(dt, calme);
        if (b) eux.forEach((o, k) => {
          const u = chant.t < 0 ? 0 : G.doux((chant.t - k * 0.16) / 0.25) * G.doux((3.5 - chant.t) / 0.5);
          o.chante(u, chant.t + k * 1.7);
        });
        return a || b;
      }
    };
  };

  /* ---------- le lever : une lampe-réveil qui se lève au lieu de sonner ---------- */

  const RAYON = 8;
  O.lever = () => {
    const g = new T3.Group();
    const peau = () => M.teinte(M.doux('#FFFFFF'), 'veille', { axe: [0, 1, 0], de: 0, a: 9 });
    /* le socle : une marche basse, deux lits pour la nuit */
    const socle = maille(F.couche(F.rectangle(17, 8.4, 2.4), 1.5, 0.4, 6, 20), peau());
    socle.position.z = 1.6;
    g.add(socle);
    const lit = maille(F.couche(F.rectangle(10.6, 4.6, 2.1), 0.1, 0.03, 2, 20), M.doux(C.corail));
    lit.position.set(0, 1.45, 3);
    g.add(lit);
    g.paire = [-1, 1].map((c) => {
      const a = O.appareil(c, 'midi', C.nuit);
      a.rotation.set(-PI / 2, 0, c * 0.2);
      a.position.set(c * 2.5, 2.02, 3.1);
      a.scale.multiplyScalar(0.92);
      g.add(a);
      return a;
    });
    /* le disque : un tissu tendu devant sept lampes */
    const tete = new T3.Group();
    const coque = maille(F.tour([[0, -1.1], [RAYON - 1.2, -1.1], ...F.arrondi(RAYON - 0.8, -0.3, 0.8, -0.5, 0, 12), [RAYON, 0.3], ...F.arrondi(RAYON - 0.3, 0.3, 0.3, 0, 0.5, 8), [RAYON - 0.42, 0.52], [0, 0.52]], 120), M.doux(C.nuit));
    coque.rotation.x = PI / 2;
    tete.add(coque);
    /* des calques transparents, l'un devant l'autre : la carte graphique dose, rien n'est repeint */
    const T = 640;
    let devant = 0.53;
    const calque = (image, rayon = RAYON - 0.4) => {
      const m = new T3.MeshBasicMaterial({ map: M.image(image), transparent: true, opacity: 0, depthWrite: false });
      const o = maille(new T3.CircleGeometry(rayon, 96), m, { projette: false, recoit: false });
      devant += 0.012;
      o.position.z = devant;
      o.renderOrder = devant * 100;
      tete.add(o);
      return m;
    };
    const nuit = calque(M.toile(8, 8, (c) => {
      c.fillStyle = C.nuit;
      c.fillRect(0, 0, 8, 8);
    }));
    nuit.opacity = 1;
    const aurore = calque(M.toile(T, T, (c) => D.remplit(c, 'fete', 0, 0, T, T)));
    const dessin = (d, passes) => M.toile(T, T, (c) => {
      c.translate(T / 2, T / 2);
      c.scale(T / 236, T / 236);
      passes.forEach(([flou, force, teinte]) => {
        c.filter = flou ? `blur(${flou}px)` : 'none';
        c.globalAlpha = force;
        c.fillStyle = teinte;
        c.fill(new Path2D(d));
      });
    });
    const points = N.formes(Array(7).fill(0), { centre: [0, 0], point: 0.26 }).map((d) => calque(dessin(d, [[0, 1, C.pervenche]])));
    const lueurs = N.formes(Array(7).fill(1), { centre: [0, 0], coupe: 'inverse' }).map((d, i) => {
      const chaud = i === E.ACCENT ? C.corail : '#FFC36B';
      return calque(dessin(d, [[38, 0.7, chaud], [13, 0.6, chaud], [0, 1, '#FFFBE6']]));
    });
    tete.position.set(0, RAYON + 0.9, -1.4);
    tete.rotation.x = -0.1;
    g.add(tete);
    /* la lumière tombe sur le socle et sur les appareils */
    const lampe = new T3.PointLight('#FFB37A', 0, 60, 1.6);
    lampe.position.set(0, 8, 6);
    g.add(lampe);

    /* n : combien de V sont levés, de 0 à 7 */
    g.leve = (n) => {
      const q = N.presences(n).map(G.doux);
      const u = n / 7;
      aurore.opacity = G.doux(u * 1.15);
      q.forEach((x, i) => {
        lueurs[i].opacity = x;
        points[i].opacity = (1 - x) * 0.55;
      });
      lampe.intensity = u * 260;
    };
    g.leve(0);
    return g;
  };

  Z.lever = (toile) => {
    const s = S.prise(toile, { degrade: 'veille', fond: C.nuit, but: [0, 7.6, 0], portee: 16, angle: 25, ouverture: 0.1, ombre: '#02062A', ciel: 1.1 });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0.42, haut: 0.24, loin: 47, etroit: 1.3, bornes: [0.04, 1.1], serre: [0, 0.12] });
    const lampe = O.lever();
    s.scene.add(lampe);
    const jour = Q.glisse(0, 3.4);
    return {
      s,
      m,
      geste(o) { jour.cible = o ? 1 : 0; },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = jour.avance(dt, calme);
        if (b) {
          lampe.leve(jour.x * 7);
          s.passe('veille', 'fete', G.doux(jour.x));
        }
        return a || b;
      }
    };
  };

  /* ---------- le mobile : il bouge quand quelqu'un entre ---------- */

  O.mobile = () => {
    const g = new T3.Group();
    const fil = M.metal('#D7DAE6', 0.35);
    const tige = M.metal('#2A2F5C', 0.4);
    const habits = ['braise', 'aube', 'midi', 'clairiere', 'aube', 'fete', 'gamme'];
    const droit = (haut) => {
      const o = maille(new T3.CylinderGeometry(0.022, 0.022, haut, 8), fil);
      o.position.y = -haut / 2;
      return o;
    };
    /* un V pendu par le bout de son grand bras */
    const pendu = (k, taille, long) => {
      const o = new T3.Group();
      const f = F.forme(E.piece(-PI / 2, { r0: 0, long: 100, court: 50, w: 21, dx: 0, dy: 0 }), taille);
      const v = maille(F.debout(f, 0.2, 0.06, 3, 14), M.teinte(M.vernis('#FFFFFF'), habits[k], { axe: [0, -1, 0], de: -100 * taille, a: 6 * taille }));
      v.position.y = -long - 100 * taille + 0.12;
      const perle = maille(new T3.SphereGeometry(0.11, 16, 12), fil);
      perle.position.y = -long + 0.02;
      o.add(droit(long), v, perle);
      return o;
    };
    g.bras = [];
    let ou = g;
    const cordon = maille(new T3.CylinderGeometry(0.022, 0.022, 30, 8), fil);
    cordon.position.y = 15;
    g.add(cordon);
    for (let k = 0; k < 6; k++) {
      const [a, b] = [7.6 - k * 0.78, 4.4 - k * 0.42];
      const bras = new T3.Group();
      const arc = Array.from({ length: 13 }, (_, i) => {
        const x = G.lerp(-a, b, i / 12);
        return [x, 0.55 * (1 - (x / a) ** 2) - 0.55, 0];
      });
      bras.add(maille(F.tube(arc, 0.075, 60), tige));
      const v = pendu(k, 0.071 - k * 0.0045, 0.9);
      v.position.set(arc[0][0], arc[0][1], 0);
      bras.add(v);
      const suite = new T3.Group();
      suite.position.set(arc[12][0], arc[12][1], 0);
      suite.add(droit(1.7));
      const bas = new T3.Group();
      bas.position.y = -1.7;
      suite.add(bas);
      bras.add(suite);
      ou.add(bras);
      g.bras.push({ o: bras, v, b: Q.balance([0.35, 1.15, -0.9, 1.5, -1.1, 1.3][k], 1.6 + k * 0.45, 0.62) });
      ou = bas;
    }
    ou.add(pendu(6, 0.046, 0.5));
    /* au repos, chaque V fait face à la pièce ; dès que l'air bouge, ils se croisent */
    const face = [0.3, -0.35, 0.45, -0.2, 0.4, -0.4];
    let somme = 0;
    g.bras.forEach((q, k) => {
      somme += q.b.x;
      q.face = face[k] - somme;
    });
    g.tourne = () => g.bras.forEach((q) => {
      q.o.rotation.y = q.b.x;
      q.v.rotation.y = q.face + q.b.v * 0.12;
    });
    g.tourne();
    return g;
  };

  Z.mobile = (toile) => {
    const s = S.prise(toile, { degrade: 'soir', fond: C.pervenche, but: [0, 9.8, 0], portee: 19, angle: 25, ouverture: 0.12, ombre: C.nuit });
    if (!s) return null;
    const m = Q.manege(s, { tour: -0.15, haut: 0.2, loin: 58, etroit: 1.1, bornes: [0.03, 1.2], serre: [0, 0.13] });
    const mobile = O.mobile();
    mobile.position.set(-2.6, 21, 0);
    s.scene.add(mobile);
    return {
      s,
      m,
      geste() { mobile.bras.forEach((q, k) => q.b.pousse((k % 2 ? -1 : 1) * (2.6 + k * 0.35))); },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        let b = false;
        if (!calme) mobile.bras.forEach((q) => { b = q.b.avance(dt) || b; });
        if (b) mobile.tourne();
        return a || b;
      }
    };
  };
}
