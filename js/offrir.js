/* Tutty : offrir.
   Le colis dont le nœud est l'éclat, et le rayon où la couleur monte de boîte en boîte. */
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

  /* ---------- le colis ---------- */

  /* le papier : l'éclat semé en quinconce, chaque signe un peu tourné, sur la nuit qui s'éclaire */
  const papier = (haut, bas) => M.toile(1024, 1024, (c, l) => {
    const g = c.createLinearGradient(0, 0, 0, l);
    for (let k = 0; k <= 12; k++) g.addColorStop(k / 12, D.hex('aube', G.lerp(haut, bas, k / 12)));
    c.fillStyle = g;
    c.fillRect(0, 0, l, l);
    const pas = l / 4;
    for (let y = -1; y <= 9; y++) {
      for (let x = -1; x <= 5; x++) {
        const [px, py] = [(x + (y % 2 ? 0.5 : 0)) * pas, y * pas * 0.5];
        const rang = (((x * 3 + y * 5) % 7) + 7) % 7;
        const n = 1 + rang;
        const teinte = [C.citron, C.corail, C.pervenche][(((x + y * 2) % 3) + 3) % 3];
        c.save();
        c.translate(px, py);
        c.rotate(((x * 2 + y * 3) % 7) * E.PAS);
        N.peint(c, n, 0, 0, pas * 0.62, teinte, teinte, { centre: [0, 0], coupe: 'petit' });
        c.restore();
      }
    }
  });

  O.colis = () => {
    const g = new T3.Group();
    const [L, HB, HC] = [10, 7.4, 2.6];
    const EP = 0.22;
    const cote = M.imprime(papier(0.28, 0));
    const dessus = M.imprime(papier(0.28, 0.4));
    const rebord = M.imprime(papier(0.4, 0.28));
    const dedans = M.teinte(M.carton('#FFFFFF'), 'midi', { axe: [0, 1, 0], de: 0, a: HB });
    /* la caisse : quatre parois, dehors en papier, dedans en couleur */
    for (let k = 0; k < 4; k++) {
      const mur = new T3.Group();
      const f = maille(new T3.BoxGeometry(L, HB, EP), [dedans, dedans, M.chant(), dedans, cote, dedans]);
      f.position.set(0, HB / 2, L / 2 - EP / 2);
      mur.add(f);
      mur.rotation.y = (k * Math.PI) / 2;
      g.add(mur);
    }
    g.add(maille(F.couche(F.contour([[-L / 2, -L / 2], [L / 2, -L / 2], [L / 2, L / 2], [-L / 2, L / 2]]), 0.2), M.carton(C.citron)));
    const ruban = () => {
      const m = M.vernis(C.corail);
      m.side = T3.DoubleSide;
      return m;
    };
    const satin = ruban();
    const bande = (parent, l, h, p, x, y, z) => {
      const b = maille(new T3.BoxGeometry(l, h, p), satin);
      b.position.set(x, y, z);
      parent.add(b);
    };
    const W = 1.3;
    for (const c of [-1, 1]) {
      bande(g, W, HB, 0.05, 0, HB / 2, c * (L / 2 + 0.02));
      bande(g, 0.05, HB, W, c * (L / 2 + 0.02), HB / 2, 0);
    }
    /* le couvercle */
    const v = new T3.Group();
    const LC = L + 0.34;
    const chapeau = maille(new T3.BoxGeometry(LC, HC, LC), [rebord, rebord, dessus, M.carton(C.corail), rebord, rebord]);
    chapeau.position.y = HC / 2;
    v.add(chapeau);
    for (const c of [-1, 1]) {
      bande(v, W, HC, 0.05, 0, HC / 2, c * (LC / 2 + 0.02));
      bande(v, 0.05, HC, W, c * (LC / 2 + 0.02), HC / 2, 0);
    }
    bande(v, W, 0.05, LC + 0.08, 0, HC + 0.02, 0);
    bande(v, LC + 0.08, 0.05, W, 0, HC + 0.026, 0);
    /* le nœud : sept boucles, aux sept places du logo */
    g.boucles = Array.from({ length: 7 }, (_, i) => {
      const o = new T3.Group();
      const long = 5.1 * E.longueurs[i];
      const p = Array.from({ length: 49 }, (_, k) => {
        const t = k / 48;
        const x = long * Math.sin(Math.PI * t) ** 0.9;
        return [x, x * 0.42 + 1.15 * Math.sin(2 * Math.PI * t) * Math.sin(Math.PI * t) ** 0.4];
      });
      o.add(maille(F.ruban(p, (t) => 0.42 + 1.05 * Math.sin(Math.PI * t) ** 0.8), i === E.ACCENT ? Object.assign(ruban(), { color: new T3.Color(C.citron) }) : satin));
      o.rotation.y = -E.angle(i);
      o.position.y = HC + 0.42;
      v.add(o);
      return o;
    });
    const coeur = maille(new T3.SphereGeometry(0.78, 36, 24), satin);
    coeur.scale.y = 0.72;
    coeur.position.y = HC + 0.6;
    v.add(coeur);
    /* les deux bouts */
    [[0.95, 6.4], [2.1, 5.4]].forEach(([a, long]) => {
      const p = Array.from({ length: 34 }, (_, k) => {
        const t = k / 33;
        return [long * t, 0.35 * (1 - t) + 0.16 + 0.42 * Math.abs(Math.sin(t * 8)) * (1 - t * 0.5)];
      });
      const o = maille(F.ruban(p, () => 1.05), satin);
      o.rotation.y = -a;
      o.position.y = HC;
      v.add(o);
    });
    v.position.y = HB - 0.7;
    g.add(v);
    /* dedans : l'étui, sur son coussin */
    g.etui = O.etui('fete');
    g.etui.position.y = 3.6;
    g.add(g.etui);
    const coussin = maille(F.couche(F.rectangle(L - 0.6, L - 0.6, 0.4), 3.5, 0.3, 4), M.doux(C.corail));
    coussin.position.y = 0.15;
    g.add(coussin);
    g.ouvre = (q) => {
      const u = G.doux(q);
      v.position.set(6 * G.doux(q * 1.5 - 0.5), HB - 0.7 + 8.4 * Math.sin(Math.PI * Math.min(1, u * 0.62)), -3.4 * u);
      v.rotation.set(-0.12 * u, 0.5 * u, -0.62 * G.doux(q * 1.5 - 0.5));
      g.etui.position.y = 3.6 + 1.5 * G.ressort(G.borne(q * 1.8 - 0.8));
    };
    g.ouvre(0);
    return g;
  };

  Z.colis = (toile) => {
    const s = S.prise(toile, { degrade: 'joue', fond: C.corail, but: [0, 6.4, 0], portee: 19, angle: 25, ouverture: 0.13, ombre: '#7A1F4E' });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0.62, haut: 0.5, loin: 54, etroit: 1.12, serre: [0, 0.16] });
    const colis = O.colis();
    s.scene.add(colis);
    const q = Q.glisse(0, 1.8);
    return {
      s,
      m,
      geste(o) {
        q.cible = o ? 1 : 0;
        m.vise.loin = o ? 72 : 54;
        m.vise.haut = o ? 0.6 : 0.5;
        m.vise.but.set(o ? 1.5 : 0, o ? 8 : 6.4, 0);
      },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = q.avance(dt, calme);
        if (b) colis.ouvre(q.x);
        return a || b;
      }
    };
  };

  /* ---------- le rayon ---------- */

  const face = (k) => M.toile(768, 960, (c, l, h) => {
    const f = N.liste[k];
    D.remplit(c, f.deg, 0, 0, l, h);
    N.peint(c, k, l / 2, h * 0.56, l * 0.86, f.a, f.b);
    c.fillStyle = D.encre(f.deg, 0.05, 0.16);
    c.font = '700 112px "Inter Tight", Inter, sans-serif';
    c.fillText(f.nom, 46, 138);
    N.mot(c, 48, h - 62, 38, D.encre(f.deg, 0.9, 0.96));
  });
  const tranche = (k) => M.toile(384, 960, (c, l, h) => {
    const f = N.liste[k];
    c.fillStyle = C.nuit;
    c.fillRect(0, 0, l, h);
    c.save();
    c.translate(l / 2 + 34, h - 60);
    c.rotate(-Math.PI / 2);
    c.fillStyle = C.blanc;
    c.font = '700 100px "Inter Tight", Inter, sans-serif';
    c.fillText(f.nom, 0, 0);
    c.restore();
  });

  O.rayon = () => {
    const g = new T3.Group();
    const [L, P, H] = [33, 6.4, 24.4];
    const bois = M.doux(C.roi);
    const planche = (l, h, p, x, y, z, m = bois) => {
      const o = maille(F.couche(F.rectangle(l, p, 0.14), h, 0.06, 3), m);
      o.position.set(x, y, z);
      g.add(o);
    };
    [0, 11.6, H - 0.6].forEach((y) => planche(L, 0.6, P, 0, y, 0));
    [-1, 1].forEach((c) => planche(0.6, H, P, c * (L / 2), 0, 0));
    const fond = maille(new T3.BoxGeometry(L, H, 0.3), M.teinte(M.doux('#FFFFFF'), 'maree', { axe: [0, 1, 0], de: H, a: -H * 0.4 }));
    fond.position.set(0, H / 2, -P / 2 + 0.1);
    g.add(fond);
    /* le chant éclairé des planches */
    [0, 11.6].forEach((y) => {
      const o = maille(new T3.BoxGeometry(L - 0.7, 0.12, 0.06), new T3.MeshBasicMaterial({ color: C.citron }), { projette: false });
      o.position.set(0, y + 0.32, P / 2 + 0.02);
      g.add(o);
    });
    const [l, h, p] = [6.9, 8.6, 2.7];
    const noir = M.carton(C.nuit);
    g.boites = Array.from({ length: 8 }, (_, k) => {
      const etage = k < 4 ? 1 : 0;
      const x = -L / 2 + 4.5 + (k % 4) * 8;
      const y = etage ? 12.2 : 0.6;
      const b = new T3.Group();
      b.position.set(x, y, -0.1);
      b.z0 = -0.1;
      if (k) {
        const t = M.imprime(tranche(k));
        const boite = maille(new T3.BoxGeometry(l, h, p), [t, t, noir, noir, M.imprime(face(k), { roughness: 0.55 }), noir]);
        boite.position.y = h / 2;
        b.add(boite);
      } else {
        /* silence : la place est vide, il ne reste que l'étiquette */
        const e = maille(new T3.BoxGeometry(4.2, 1.5, 0.12), [noir, noir, noir, noir, M.imprime(M.toile(560, 200, (c, a, z) => {
          c.fillStyle = C.nuit;
          c.fillRect(0, 0, a, z);
          c.fillStyle = C.blanc;
          c.font = '700 112px "Inter Tight", Inter, sans-serif';
          c.fillText('Silence', 34, 138);
        })), noir]);
        e.position.set(-1.1, 0.76, 1.6);
        e.rotation.x = -0.12;
        b.add(e);
      }
      g.add(b);
      return b;
    });
    return g;
  };

  Z.rayon = (toile) => {
    const s = S.prise(toile, { degrade: 'veille', fond: C.roi, but: [0, 12, 0], portee: 25, angle: 25, ouverture: 0.14, ombre: '#02062A', cle: { d: [-9, 11, 13], force: 2.2, large: 3 } });
    if (!s) return null;
    const m = Q.manege(s, { tour: -0.42, haut: 0.1, loin: 78, etroit: 1.16, bornes: [0.02, 0.9], serre: [0, 0.15] });
    const rayon = O.rayon();
    s.scene.add(rayon);
    const vague = Q.coup(3.2);
    return {
      s,
      m,
      geste: () => vague.part(),
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = vague.avance(dt, calme);
        if (b) rayon.boites.forEach((o, k) => {
          const x = vague.t < 0 ? 0 : G.borne((vague.t - k * 0.22) / 1.5);
          const u = Math.sin(Math.PI * G.doux(x)) * (k ? 1 : 0);
          o.position.z = o.z0 + 3.4 * u;
          o.rotation.y = 0.34 * u;
        });
        return a || b;
      }
    };
  };
}
