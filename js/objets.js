/* Tutty : les objets.
   Les appareils, l'étui qui les recharge, le téléphone, le disque, les bancs,
   et les sept petites choses rangées dans la boîte. */
{
  const G = TT.geo;
  const C = TT.couleurs;
  const E = TT.eclat;
  const N = TT.ensembles;
  const M = TT.matieres;
  const F = TT.volumes;
  const T3 = THREE;
  const D = TT.degrades;
  const O = {};
  TT.objets = O;

  const PI = Math.PI;
  const { maille, groupe } = F;

  /* le signe en relief, posé à plat ; rend sept pièces */
  O.eclat = (k, haut, arete, matieres, centre = [0, 0]) => N.formes(Array(7).fill(1), { centre })
    .map((d, i) => maille(F.couche(F.forme(d, k), haut, arete, 2), matieres(i)));

  /* ---------- l'appareil ---------- */

  /* les volumes sont calculés une fois, puis partagés par toutes les paires */
  let moule = null;
  const TOILE = { x: -2.6, y: -3, l: 5.2, h: 5.2 };
  const prepare = () => {
    const a = TT.formes3d.appareil();
    const un = (f) => F.reprend(f);
    moule = { coque: un(a.coque), anneau: un(a.anneau), bouton: un(a.bouton), micros: a.micros.map(un), cable: un(a.cable), tube: un(a.tube), ecouteur: un(a.ecouteur), dome: un(a.dome) };
    /* l'image du signe tombe droit sur la face ; le dos prend le bord de la toile, sans le signe */
    const q = moule.coque.attributes.position;
    const uv = new Float32Array(q.count * 2);
    for (let k = 0; k < q.count; k++) {
      const face = q.getZ(k) > 0;
      uv[k * 2] = face ? (q.getX(k) - TOILE.x) / TOILE.l : 0.01;
      uv[k * 2 + 1] = (q.getY(k) - TOILE.y) / TOILE.h;
    }
    moule.coque.setAttribute('uv', new T3.BufferAttribute(uv, 2));
  };

  O.appareil = (cote, coque = C.nuit, encre = C.citron) => {
    if (!moule) prepare();
    const repere = cote > 0 ? C.corail : C.pervenche;
    const g = new T3.Group();
    const piece = (f, m, o) => {
      const p = maille(f, m, o);
      g.add(p);
      return p;
    };
    const { x, y, taille } = TT.formes3d.signe;
    const peau = M.toile(1024, 1024, (c, l) => {
      const e = l / TOILE.l;
      if (D.points[coque]) D.remplit(c, coque, 0, l * 0.06, l, l * 0.9);
      else {
        c.fillStyle = coque;
        c.fillRect(0, 0, l, l);
      }
      c.translate((x / 10 - TOILE.x) * e, l - (y / 10 - TOILE.y) * e);
      if (cote > 0) c.scale(-1, 1);
      N.peint(c, 7, 0, 0, (taille / 10) * e, encre, encre, { centre: [0, 0], coupe: 'inverse' });
    });
    piece(moule.coque, M.doux('#FFFFFF', { map: M.image(peau) }));
    piece(moule.anneau, M.brillant(repere));
    piece(moule.bouton, M.doux(D.points[coque] ? D.hex(coque, 0.45) : coque));
    moule.micros.forEach((m) => piece(m, M.metal('#5B5F78', 0.4)));
    piece(moule.cable, M.metal('#8C90A3', 0.4));
    piece(moule.tube, M.silicone('#FFFFFF', 0.3), { projette: false });
    piece(moule.ecouteur, M.brillant(repere));
    piece(moule.dome, M.silicone('#FFFFFF', 0.42)).renderOrder = 2;
    if (cote > 0) g.scale.x = -1;
    return g;
  };

  /* ---------- l'étui ---------- */

  O.etui = (couleur = C.pervenche) => {
    const g = new T3.Group();
    const R = 3.95;
    const JOINT = 1.5;
    const HAUT = 2.9;
    const noir = M.doux(C.nuit);
    const bas = maille(F.tour([[0, 0], [R - 1, 0], ...F.arrondi(R - 0.9, 0.9, 0.9, -0.5, 0, 14), [R, JOINT - 0.05], ...F.arrondi(R - 0.05, JOINT - 0.05, 0.05, 0, 0.5, 4), [R - 0.22, JOINT], [R - 0.22, JOINT - 0.35], [0, JOINT - 0.35]]), D.points[couleur] ? M.teinte(M.doux('#FFFFFF'), couleur, { axe: [0, -1, 0], de: -HAUT, a: 0 }) : M.doux(couleur));
    g.add(bas);

    /* le lit : une gorge sous chaque appareil */
    const lit = F.contour(Array.from({ length: 72 }, (_, k) => [Math.cos((k / 72) * G.TAU) * (R - 0.24), Math.sin((k / 72) * G.TAU) * (R - 0.24)]));
    const creux = maille(F.couche(lit, 0.2, 0.05, 2), noir);
    creux.position.y = JOINT - 0.38;
    g.add(creux);
    g.paire = [-1, 1].map((c) => {
      const a = O.appareil(c, C.citron, C.nuit);
      a.rotation.x = -PI / 2;
      a.position.set(c * 1.72, JOINT + 0.2, 0.12);
      a.scale.multiplyScalar(0.86);
      g.add(a);
      return a;
    });

    /* le couvercle : creux, avec une cuvette pour le pouce au centre */
    const c = new T3.Group();
    const profil = [
      [R - 0.22, 0.02], ...F.arrondi(R - 0.05, 0.05, 0.05, -0.5, 0, 4), [R, 0.7], ...F.arrondi(R - 0.42, HAUT - JOINT - 0.42, 0.42, 0, 0.5, 12),
      [0.86, HAUT - JOINT], ...Array.from({ length: 12 }, (_, k) => {
        const t = k / 11;
        return [0.8 * (1 - t), HAUT - JOINT - 0.16 * (1 - (1 - t) ** 2)];
      })
    ];
    const creuxC = [[0, HAUT - JOINT - 0.3], [R - 0.7, HAUT - JOINT - 0.3], ...F.arrondi(R - 0.62, HAUT - JOINT - 0.7, 0.4, 0.5, 0, 8), [R - 0.22, 0.02]];
    const dome = D.points[couleur] ? M.teinte(M.doux('#FFFFFF'), couleur, { axe: [0, -1, 0], de: JOINT - HAUT, a: JOINT }) : M.doux(couleur);
    c.add(maille(F.tour(profil), dome), maille(F.tour(creuxC), noir));
    g.lampes = O.eclat(0.0335, 0.05, 0.015, () => M.lueur(C.nuit, C.citron));
    g.lampes.forEach((l) => {
      l.position.y = HAUT - JOINT - 0.032;
      l.castShadow = false;
      c.add(l);
    });
    /* le mot, au revers du couvercle */
    const m = TT.mot.trace(0.42, 0.95);
    m.traces.forEach((t) => {
      const l = maille(F.couche(F.forme(t.d, 1, -m.l / 2, 0.15), 0.03), M.vernis(C.citron), { projette: false });
      l.rotation.z = PI;
      l.rotation.y = PI;
      l.position.y = HAUT - JOINT - 0.3;
      c.add(l);
    });
    const pivot = new T3.Group();
    pivot.position.set(0, JOINT, -R + 0.12);
    c.position.set(0, 0, R - 0.12);
    pivot.add(c);
    const axe = maille(new T3.CylinderGeometry(0.13, 0.13, 1.5, 24), M.metal());
    axe.rotation.z = PI / 2;
    axe.position.set(0, JOINT, -R + 0.06);
    g.add(pivot, axe);
    g.couvercle = c;
    g.ouvre = (q) => { pivot.rotation.x = -1.92 * q; };
    /* la charge se lit comme un ensemble : une voix de plus à chaque septième */
    g.charge = (nb) => N.presences(nb).forEach((q, i) => g.lampes[i].material.allume(G.doux(q)));
    g.charge(7);
    return g;
  };

  /* ---------- le téléphone ---------- */

  O.telephone = (toile) => {
    const g = new T3.Group();
    const [L, H, E3] = [7.1, 14.8, 0.8];
    const cadre = maille(F.couche(F.rectangle(L, H, 1.18), E3, 0.13, 6, 24), M.metal('#3A3F63', 0.36));
    const dalle = maille(F.couche(F.rectangle(L - 0.29, H - 0.29, 1.05), 0.05, 0.02, 3, 24), M.brillant('#05060F'));
    dalle.position.y = E3 - 0.03;
    const image = F.habille(F.couche(F.rectangle(L - 0.44, H - 0.44, 0.97), 0.012, 0, 1, 24), -(L - 0.44) / 2, -(H - 0.44) / 2, L - 0.44, H - 0.44);
    g.ecran = maille(image, M.ecran(toile), { projette: false });
    g.ecran.position.y = E3 + 0.012;
    const ile = maille(F.couche(F.rectangle(1.75, 0.5, 0.25), 0.006, 0, 1, 16), M.brillant('#020208'), { projette: false });
    ile.position.set(0, E3 + 0.022, -H / 2 + 0.72);
    const dos = maille(F.couche(F.rectangle(L - 0.2, H - 0.2, 1.08), 0.05, 0.02, 3, 24), M.doux(C.nuit));
    dos.position.y = -0.02;
    const bouton = (x, z, l) => {
      const b = maille(F.couche(F.rectangle(0.16, l, 0.07), 0.24, 0.05, 3), M.metal('#3A3F63', 0.36));
      b.position.set(x, E3 / 2 - 0.12, z);
      return b;
    };
    g.add(cadre, dalle, g.ecran, ile, dos, bouton(-L / 2, -3.2, 0.9), bouton(-L / 2, -1.8, 0.9), bouton(L / 2, -2.6, 1.5));
    /* couché -> debout : l'écran regarde +z, le centre à l'origine */
    const debout = new T3.Group();
    g.rotation.x = PI / 2;
    g.position.z = -E3 / 2;
    debout.add(g);
    debout.ecran = g.ecran;
    return debout;
  };

  /* ---------- le 45 tours ---------- */

  O.disque = () => {
    const g = new T3.Group();
    const [R, r] = [8.75, 4.6];
    const nb = 180;
    const p = [];
    const uv = [];
    const id = [];
    for (let a = 0; a <= nb; a++) {
      const t = (a / nb) * G.TAU;
      for (const [k, q] of [[0, r - 0.05], [1, R]]) {
        p.push(Math.cos(t) * q, 0.09, -Math.sin(t) * q);
        uv.push(a / nb, k);
      }
      if (a < nb) id.push(a * 2, a * 2 + 1, a * 2 + 3, a * 2, a * 2 + 3, a * 2 + 2);
    }
    const face = new T3.BufferGeometry();
    face.setAttribute('position', new T3.Float32BufferAttribute(p, 3));
    face.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2));
    face.setIndex(id);
    face.computeVertexNormals();
    /* sept plages : entre deux morceaux, le sillon s'écarte et brille */
    const sillon = M.toile(8, 1024, (c, l, h) => {
      for (let y = 0; y < h; y++) {
        const q = 1 - y / h;
        const plage = (q * 7.35) % 1;
        const lisse = plage < 0.045 || q > 0.955 || q < 0.02;
        const v = lisse ? 70 : 118 + (M.hasard() - 0.5) * 64;
        c.fillStyle = `rgb(${v},${v},${v})`;
        c.fillRect(0, y, l, 1);
      }
    });
    const vinyle = new T3.MeshPhysicalMaterial({ color: '#0A0C22', roughness: 0.62, roughnessMap: M.image(sillon, { couleur: false }), bumpMap: M.image(sillon, { couleur: false }), bumpScale: 0.6, anisotropy: 0.86, clearcoat: 0.25, clearcoatRoughness: 0.3, side: T3.DoubleSide });
    vinyle.roughness = 0.8;
    g.add(maille(face, vinyle));
    g.add(maille(F.tour([[0.36, 0], [R - 0.05, 0], [R, 0.045], [R - 0.05, 0.088], [0.36, 0.088], [0.36, 0]], 160), M.brillant('#0A0C22')));
    const rond = M.toile(1024, 1024, (c, l) => {
      D.remplit(c, 'midi', 0, 0, l, l, 'haut');
      c.fillStyle = C.nuit;
      c.textAlign = 'center';
      c.font = '700 74px "Inter Tight", Inter, sans-serif';
      c.fillText('Sept sons à réentendre', l / 2, 300);
      c.font = '600 44px "Inter Tight", Inter, sans-serif';
      c.fillText('Face A, 45 tours', l / 2, 372);
      const m = TT.mot.trace(60);
      N.mot(c, l / 2 - m.l / 2, 770, 60, C.nuit);
      N.peint(c, 7, l / 2, l / 2, 230, C.nuit, C.blanc, { centre: [0, 0] });
    });
    const forme = F.contour(Array.from({ length: 90 }, (_, k) => [Math.cos((k / 90) * G.TAU) * r, Math.sin((k / 90) * G.TAU) * r]));
    forme.holes.push(F.trou(Array.from({ length: 30 }, (_, k) => [Math.cos((k / 30) * G.TAU) * 0.36, Math.sin((k / 30) * G.TAU) * 0.36])));
    const label = maille(F.habille(F.couche(forme, 0.02), -r, -r, 2 * r, 2 * r), M.imprime(rond), { projette: false });
    label.position.y = 0.088;
    g.add(label);
    return g;
  };

  /* la pochette : le même trou que la boîte, le rond du disque se voit dedans */
  O.pochette = () => {
    const g = new T3.Group();
    const c = 18.4;
    const K = 0.083;
    const carre = [[-c / 2, -c / 2], [c / 2, -c / 2], [c / 2, c / 2], [-c / 2, c / 2]];
    const devant = F.contour(carre);
    devant.holes.push(F.trou(Array.from({ length: 80 }, (_, k) => [Math.cos((k / 80) * G.TAU) * 21 * K, Math.sin((k / 80) * G.TAU) * 21 * K])));
    const papier = [M.teinte(M.carton(C.citron), 'gamme', { axe: [0.4, 0, 1], de: -11, a: 13 }), M.chant()];
    const haut = maille(F.couche(devant, 0.045), papier);
    haut.position.y = 0.2;
    g.add(haut, maille(F.couche(F.contour(carre), 0.045), papier));
    const bord = (x, z, l, p) => {
      const b = maille(new T3.BoxGeometry(l, 0.2, p), papier[0]);
      b.position.set(x, 0.12, z);
      g.add(b);
    };
    bord(0, -c / 2 + 0.03, c, 0.06);
    bord(0, c / 2 - 0.03, c, 0.06);
    bord(-c / 2 + 0.03, 0, 0.06, c);
    O.eclat(K, 0.02, 0.008, (i) => M.vernis(i === E.ACCENT ? C.corail : C.blanc)).forEach((v) => {
      v.position.y = 0.242;
      v.castShadow = false;
      g.add(v);
    });
    return g;
  };

  /* ---------- les bancs : un V, deux assises qui se regardent ---------- */

  O.BANC = 0.125;
  O.bancs = () => {
    const g = new T3.Group();
    const plein = Array(7).fill(1);
    const dessus = N.formes(plein, { centre: [0, 0] });
    g.places = dessus.map((d, i) => {
      const o = new T3.Group();
      const teinte = i === E.ACCENT ? C.corail : C.nuit;
      const assise = maille(F.couche(F.forme(d, O.BANC), 1.05, 0.12, 4), M.teinte(M.beton(teinte), i === E.ACCENT ? 'midi' : 'veille', { rond: true, de: i === E.ACCENT ? 13 : 3.6, a: i === E.ACCENT ? 0 : 13.6 }));
      assise.position.y = 1.2;
      /* le pied, en retrait : le banc flotte dans son ombre */
      const pied = maille(F.couche(F.forme(E.piece(E.angle(i), { r0: 35, long: 67.6 * E.longueurs[i] - 6, court: 27, w: 11, dx: 0, dy: 0 }), O.BANC), 1.25, 0), M.beton(TT.matieres.fonce(teinte, 0.6)));
      o.add(assise, pied);
      const a = E.angle(i);
      o.vers = [Math.cos(a), Math.sin(a)];
      g.add(o);
      return o;
    });
    return g;
  };

  /* un gobelet oublié : il donne l'échelle */
  O.gobelet = () => {
    const g = groupe(maille(F.tour([[0, 0], [0.15, 0], [0.21, 0.5], [0.2, 0.5], [0.14, 0.02], [0, 0.02]], 40), M.carton('#FFFFFF')));
    g.add(maille(F.tour([[0.17, 0.16], [0.192, 0.34], [0.205, 0.34], [0.183, 0.16], [0.17, 0.16]], 40), M.carton(C.corail)));
    const couvercle = maille(F.tour([[0, 0.53], [0.19, 0.53], [0.215, 0.5], [0.22, 0.47], [0.2, 0.47]], 40), M.doux(C.nuit));
    g.add(couvercle);
    return g;
  };

  /* le mât d'affichage : une affiche éclairée, un pied, une vitre */
  O.mat = (toile) => {
    const g = new T3.Group();
    const metal = M.metal('#BFC3D2', 0.42);
    const [L, H] = [6, 8.8];
    const caisse = maille(F.couche(F.rectangle(L + 0.7, H + 0.7, 0.3), 0.8, 0.08, 3), metal);
    caisse.rotation.x = PI / 2;
    caisse.position.set(0, H / 2 + 3.6, -0.4);
    const image = M.ecran(toile);
    image.clearcoat = 0.4;
    g.affiche = maille(new T3.PlaneGeometry(L, H), image, { projette: false });
    g.affiche.position.set(0, H / 2 + 3.6, 0.41);
    const pied = maille(new T3.BoxGeometry(1.5, 3.7, 0.42), metal);
    pied.position.y = 1.8;
    const plaque = maille(F.couche(F.rectangle(3, 1.6, 0.1), 0.1, 0.03), metal);
    g.add(caisse, g.affiche, pied, plaque);
    return g;
  };

  /* ---------- les sept petites choses, une par jour ---------- */

  const spirale = (r0, r1, tours, y = 0, nb = 90) => Array.from({ length: nb + 1 }, (_, k) => {
    const t = k / nb;
    const r = G.lerp(r0, r1, t);
    const a = t * tours * G.TAU;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });

  O.cadeaux = [
    /* les dômes : petit, moyen, grand */
    () => {
      const g = new T3.Group();
      [[-1.35, 0.42], [0, 0.55], [1.55, 0.7]].forEach(([x, r]) => {
        const d = maille(F.tour([[r, 0], ...F.arrondi(0, 0, r, 0.02, 0.44, 14), [0.22 * r, r * 1.02], [0.22 * r, r * 1.16], [0.12 * r, r * 1.16], [0.12 * r, r * 0.7], [0, r * 0.7]], 48), M.brillant('#F4F5FF', { roughness: 0.34, side: T3.DoubleSide }));
        d.position.set(x, 0.02, 0);
        g.add(d);
      });
      return g;
    },
    /* la brosse */
    () => {
      const g = new T3.Group();
      const manche = maille(new T3.CapsuleGeometry(0.3, 2.2, 8, 28), M.doux(C.corail));
      manche.rotation.z = PI / 2;
      manche.position.set(-0.5, 0.31, 0);
      const bague = maille(new T3.CylinderGeometry(0.26, 0.31, 0.34, 28), M.metal());
      bague.rotation.z = PI / 2;
      bague.position.set(1, 0.31, 0);
      g.add(manche, bague);
      const poil = new T3.CylinderGeometry(0.012, 0.016, 0.85, 5);
      const poils = new T3.InstancedMesh(poil, new T3.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.5 }), 120);
      const m = new T3.Matrix4();
      for (let k = 0; k < 120; k++) {
        const a = k * 2.39996;
        const r = 0.21 * Math.sqrt(k / 120);
        const [y, z] = [Math.cos(a) * r, Math.sin(a) * r];
        m.compose(new T3.Vector3(1.55, 0.31 + y * 1.25, z * 1.25), new T3.Quaternion().setFromEuler(new T3.Euler(z * 0.9, y * -0.9, PI / 2 + y * 0.5)), new T3.Vector3(1, 1, 1));
        poils.setMatrixAt(k, m);
      }
      poils.castShadow = true;
      g.add(poils);
      return g;
    },
    /* les filtres : quatre bâtonnets, un bout pour ôter, un bout pour poser */
    () => {
      const g = new T3.Group();
      [-0.75, -0.25, 0.25, 0.75].forEach((z, k) => {
        const b = maille(new T3.CapsuleGeometry(0.1, 2.3, 6, 16), M.brillant('#FFFFFF'));
        b.rotation.z = PI / 2;
        b.position.set((k % 2) * 0.22 - 0.1, 0.11, z);
        const tete = maille(new T3.CylinderGeometry(0.15, 0.15, 0.2, 20), M.brillant(k < 2 ? C.pervenche : C.corail));
        tete.position.set((k % 2) * 0.22 + 0.95, 0.24, z);
        g.add(b, tete);
      });
      return g;
    },
    /* le câble de charge, enroulé */
    () => {
      const g = new T3.Group();
      const fil = spirale(0.55, 1.02, 3.1, 0.12);
      const bout = fil[fil.length - 1];
      g.add(maille(F.tube([...fil, [bout[0] + 0.5, 0.12, bout[2] + 0.5], [2, 0.14, 0.75]], 0.085, 220), M.doux(C.citron)));
      const prise = maille(F.couche(F.rectangle(0.75, 0.42, 0.12), 0.26, 0.06, 3), M.doux(C.citron));
      prise.position.set(2.2, 0.02, 0.75);
      const nez = maille(F.couche(F.rectangle(0.36, 0.32, 0.05), 0.12, 0.05, 3), M.metal());
      nez.position.set(2.68, 0.09, 0.75);
      g.add(prise, nez);
      return g;
    },
    /* le cordon : pour courir sans les perdre */
    () => {
      const g = new T3.Group();
      const fil = Array.from({ length: 120 }, (_, k) => {
        const t = (k / 119) * G.TAU * 3;
        return [Math.sin(t) * (1.35 + 0.1 * Math.sin(k)), 0.1 + 0.05 * (k / 40) + 0.05 * Math.sin(k * 0.7), Math.sin(t * 2) * 0.62];
      });
      g.add(maille(F.tube(fil, 0.07, 300), M.doux(C.corail)));
      [-1, 1].forEach((c) => {
        const b = maille(new T3.CapsuleGeometry(0.15, 0.42, 6, 20), M.brillant(C.nuit));
        b.rotation.set(0, c * 0.5, PI / 2);
        b.position.set(c * 0.5, 0.42, c * 0.25);
        g.add(b);
      });
      return g;
    },
    /* les pastilles sèches */
    () => {
      const g = new T3.Group();
      [[-1.3, 0], [0, 0.12], [1.3, 0]].forEach(([x, z]) => {
        const d = maille(F.tour([[0, 0], [0.5, 0], [0.58, 0.07], [0.58, 0.25], [0.5, 0.32], [0, 0.32]], 48), M.carton('#FFFFFF'));
        d.position.set(x, 0, z);
        g.add(d);
        O.eclat(0.0042, 0.02, 0, () => M.vernis(C.roi)).forEach((v) => {
          v.position.set(x, 0.32, z);
          g.add(v);
        });
      });
      return g;
    },
    /* la carte à offrir : à qui te parle */
    () => {
      const g = new T3.Group();
      const toile = M.toile(640, 420, (c, l, h) => {
        c.fillStyle = C.nuit;
        c.fillRect(0, 0, l, h);
        c.fillStyle = C.citron;
        c.font = '700 86px "Inter Tight", Inter, sans-serif';
        ['Parle-moi', 'de face.'].forEach((s, k) => c.fillText(s, 40, 112 + k * 88));
        N.peint(c, 2, l - 120, h - 104, 170, C.pervenche, C.corail);
      });
      const f = F.habille(F.couche(F.rectangle(3.3, 2.15, 0.12), 0.05), -1.65, -1.075, 3.3, 2.15);
      const c1 = maille(f, [M.imprime(toile), M.chant()]);
      const c2 = maille(F.couche(F.rectangle(3.3, 2.15, 0.12), 0.05), [M.carton(C.corail), M.chant()]);
      c1.position.y = 0.06;
      c1.rotation.y = 0.06;
      c2.rotation.y = -0.05;
      g.add(c2, c1);
      return g;
    }
  ];
}
