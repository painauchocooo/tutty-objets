/* Tutty : les objets d'avant, remis en scène dans leurs dégradés.
   L'ouverture, les appareils, l'application, l'étui, la boîte, le livret, le disque, les bancs. */
{
  const G = TT.geo;
  const C = TT.couleurs;
  const D = TT.degrades;
  const E = TT.eclat;
  const S = TT.studio;
  const N = TT.ensembles;
  const O = TT.objets;
  const M = TT.matieres;
  const F = TT.volumes;
  const Q = TT.regie;
  const Z = TT.scenes;
  const T3 = THREE;

  /* ---------- l'ouverture : de la nuit au plein jour, une voix après l'autre ---------- */

  Z.seuil = (toile) => {
    const s = S.prise(toile, { degrade: 'veille', fond: C.pervenche, but: [0, 11, 0], portee: 18, angle: 24, ouverture: 0.1, ombre: C.nuit, cle: { d: [-10, 13, 14], force: 2.2, large: 3 } });
    if (!s) return null;
    const m = Q.manege(s, { tour: -0.34, haut: 0.1, loin: 64, etroit: 1, bornes: [0.02, 0.8], cadre: [0.21, 0.01], serre: [0, 0.14] });
    const K = 0.104;
    const { w, coeur, court, longs } = E.coupes.normal;
    const r0 = w * coeur;
    const signe = new T3.Group();
    signe.position.y = 11.6;
    s.scene.add(signe);
    const froid = new T3.Color(C.citron);
    const chaud = new T3.Color(C.nuit);
    const pieces = Array.from({ length: 7 }, (_, i) => {
      const a = E.angle(i);
      const o = new T3.Group();
      o.position.set(Math.cos(a) * r0 * K, -Math.sin(a) * r0 * K, 0);
      const mv = M.doux(C.citron);
      const mp = M.doux(C.pervenche);
      const v = F.maille(F.debout(F.forme(E.piece(a, { r0: 0, long: (100 - r0) * longs[i], court: (100 - r0) * court, w, dx: 0, dy: 0 }), K), 3.2, 0.34, 6, 18), mv);
      const p = F.maille(new T3.SphereGeometry(w * 0.42 * K, 40, 28), mp);
      o.add(v, p);
      signe.add(o);
      return { o, v, p, mv, mp, a };
    });
    const voix = Q.glisse(0, 1);
    const pose = (t) => {
      const n = voix.x;
      const k = Math.min(6, Math.floor(n));
      s.passe(D.ETATS[k], D.ETATS[k + 1], G.doux(n - k));
      const q = N.presences(n);
      const tiede = G.doux((n - 2.1) / 0.8);
      const brule = G.doux((n - 3.3) / 0.7);
      pieces.forEach((x, i) => {
        const u = q[i];
        const e = G.ressort(u);
        x.v.visible = u > 0.02;
        x.v.scale.setScalar(Math.max(0.01, e));
        x.v.rotation.z = (1 - e) * 1.3;
        x.p.visible = u < 0.5;
        x.p.scale.setScalar(1 - G.doux(u * 2) * 0.6);
        if (i === E.ACCENT) x.mv.color.set(C.corail).lerp(new T3.Color('#FFFFFF'), brule);
        else x.mv.color.copy(froid).lerp(chaud, tiede);
        x.mp.color.set(C.pervenche).lerp(chaud, tiede);
      });
      signe.rotation.y = Math.sin(t * 0.7) * 0.02;
    };
    pose(0);
    return {
      s,
      m,
      voix,
      vers(n) { voix.cible = G.borne(n, 0, 7); },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = voix.avance(dt * (1.6 + Math.abs(voix.cible - voix.x) * 1.4), calme);
        if (b) pose(t);
        return a || b;
      }
    };
  };

  /* ---------- la paire ---------- */

  Z.paire = (toile) => {
    const s = S.prise(toile, { degrade: 'maree', fond: C.roi, but: [0, 3.2, 0], portee: 9, angle: 24, ouverture: 0.05, ombre: '#01041F' });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0, haut: 0.12, loin: 21, etroit: 1.02, bornes: [0.02, 1.1], serre: [0, 0.14] });
    const eux = [-1, 1].map((c) => {
      const a = O.appareil(c, c < 0 ? 'gamme' : 'midi', c < 0 ? C.nuit : C.nuit);
      a.position.set(c * 2.15, 3.35, 0);
      s.scene.add(a);
      return a;
    });
    const q = Q.glisse(0, 1.5);
    const pose = () => {
      const u = G.ressort(q.x);
      eux.forEach((a, k) => {
        const c = k ? 1 : -1;
        a.rotation.y = c * 0.34 + c * u * Math.PI;
        a.rotation.z = c * -0.05;
      });
    };
    pose();
    return {
      s,
      m,
      geste(o) { q.cible = o ? 1 : 0; },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = q.avance(dt, calme);
        if (b) pose();
        return a || b;
      }
    };
  };

  /* ---------- l'application ---------- */

  Z.appli = (toile) => {
    const s = S.prise(toile, { degrade: 'seuil', fond: C.corail, but: [0, 8, 0], portee: 14, angle: 24, ouverture: 0.1, ombre: '#5A0A2A' });
    if (!s) return null;
    const m = Q.manege(s, { tour: -0.5, haut: 0.12, loin: 43, bornes: [0.02, 0.8], etroit: 1.16, serre: [0, 0.1] });
    m.vise.tour = -0.16;
    const appli = TT.appli();
    const tel = O.telephone(appli.toile);
    tel.position.y = 7.9;
    tel.rotation.x = -0.07;
    s.scene.add(tel);
    const image = tel.ecran.material.image;
    let vu = -9;
    const z = {
      s,
      m,
      appli,
      /* un doigt sur l'image ; rend vrai s'il est tombé sur l'écran */
      touche(x, y, t) {
        const r = S.touche(s, x, y, [tel]);
        if (!r || r.object !== tel.ecran) return false;
        appli.touche(r.uv.x, 1 - r.uv.y, t);
        return true;
      },
      geste(o, t) {
        appli.page = 'ecoute';
        appli.choisit(appli.n >= 7 ? 1 : appli.n + 1, t);
      },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = appli.bouge(t);
        if (b || t - vu < 0.1) {
          appli.peint(calme ? t + 9 : t);
          image.needsUpdate = true;
          if (b) vu = t;
        }
        return a || b || t - vu < 0.1;
      }
    };
    appli.peint(0);
    return z;
  };

  /* ---------- l'étui ---------- */

  Z.etui = (toile) => {
    const s = S.prise(toile, { degrade: 'braise', but: [0, 1.6, 0], portee: 11, angle: 26, ouverture: 0.09, ombre: '#7E3A12' });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0.36, haut: 0.62, loin: 30, etroit: 1.2, cadre: [0.17, 0.06], serre: [0, 0.16] });
    const etui = O.etui('maree');
    s.scene.add(etui);
    const paire = [-1, 1].map((c) => {
      const a = O.appareil(c);
      s.scene.add(a);
      return a;
    });
    const q = Q.glisse(0, 1.3);
    const charge = Q.glisse(0, 0.32);
    charge.cible = 7;
    etui.charge(0);
    const pose = () => {
      const u = G.ressort(q.x);
      etui.ouvre(u);
      paire.forEach((a, k) => {
        const c = k ? 1 : -1;
        a.rotation.set(-Math.PI / 2 + 0.02, 0, c * 0.42);
        a.position.set(4.6 + c * 2.2 + u * 0.3, 0.52, 4.6 - c * 1.1);
      });
    };
    pose();
    return {
      s,
      m,
      geste(o) {
        q.cible = o ? 1 : 0;
        m.vise.haut = o ? 0.78 : 0.62;
        m.vise.loin = o ? 40 : 30;
        m.vise.but.y = o ? 2.9 : 1.6;
      },
      charge(n) { charge.cible = n; },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = q.avance(dt, calme);
        const c = charge.avance(dt, calme);
        if (b) pose();
        if (c) etui.charge(charge.x);
        return a || b || c;
      }
    };
  };

  /* ---------- la boîte ---------- */

  Z.boite = (toile) => {
    const s = S.prise(toile, { degrade: 'midi', but: [0, 2, 0], portee: 19, angle: 27, ouverture: 0.12, ombre: '#7A0E22' });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0.25, haut: 0.82, loin: 52, etroit: 1.2, cadre: [0.18, 0.02], serre: [0, 0.2] });
    const boite = TT.pack.boite();
    s.scene.add(boite);
    const q = Array.from({ length: 8 }, () => Q.glisse(0, 1.15));
    boite.ouvre(() => 0);
    let file = [];
    const z = {
      s,
      m,
      jour: 0,
      geste(o) { z.montre(o ? 'tout' : 0); },
      /* n : un jour, ou 'tout', ou 0 pour refermer */
      montre(n) {
        file = [];
        z.jour = n;
        if (n === 'tout' || !n) {
          for (let k = 1; k <= 7; k++) file.push([(n ? k - 1 : 7 - k) * 0.2, () => { q[k].cible = n ? 1 : 0; }]);
          m.vise.loin = n ? 60 : 52;
          m.vise.haut = n ? 0.95 : 0.82;
          m.vise.but.set(0, n ? 1.4 : 2, 0);
          return;
        }
        for (let k = 1; k <= 7; k++) q[k].cible = k <= n ? 1 : 0;
        /* la table tourne pour amener la case du jour devant toi */
        const a = E.angle(N.ORDRE[n - 1]) + 0.26;
        const vers = Math.atan2(Math.cos(a), Math.sin(a));
        const tours = Math.round((m.vise.tour - vers) / G.TAU);
        m.vise.tour = vers + tours * G.TAU;
        m.vise.haut = 0.98;
        m.vise.loin = 40;
        m.vise.but.set(Math.cos(a) * 4.6, 2.4, Math.sin(a) * 4.6);
      },
      anime(t, dt, calme) {
        file = file.filter((f) => {
          f[0] -= calme ? 9 : dt;
          if (f[0] <= 0) f[1]();
          return f[0] > 0;
        });
        const a = m.avance(dt, calme);
        let b = file.length > 0;
        for (let k = 1; k <= 7; k++) b = q[k].avance(dt, calme) || b;
        if (b) boite.ouvre((j) => q[j].x);
        return a || b;
      }
    };
    return z;
  };

  /* ---------- le livret ---------- */

  Z.livret = (toile) => {
    const s = S.prise(toile, { degrade: 'maree', fond: C.roi, but: [0, 2.4, 0], portee: 27, angle: 26, ouverture: 0.18, ombre: '#01041F', cle: { d: [-7, 13, 13], force: 2.4, large: 3 } });
    if (!s) return null;
    const m = Q.manege(s, { tour: -0.12, haut: 0.42, loin: 50, etroit: 1.45, cadre: [0, 0.17], serre: [0, 0.14] });
    const livret = TT.pack.livret();
    s.scene.add(livret);
    const q = Q.glisse(0, 2.1);
    return {
      s,
      m,
      geste(o) {
        q.cible = o ? 1 : 0;
        m.vise.loin = o ? 66 : 50;
      },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = q.avance(dt, calme);
        if (b) livret.plie(q.x, 0.5);
        return a || b;
      }
    };
  };

  /* ---------- le 45 tours ---------- */

  Z.disque = (toile) => {
    const s = S.prise(toile, { degrade: 'soir', fond: C.pervenche, but: [0, 0, 0], portee: 23, angle: 27, ouverture: 0.14, ombre: C.nuit });
    if (!s) return null;
    const m = Q.manege(s, { tour: -0.3, haut: 0.95, loin: 68, etroit: 1.35, cadre: [0.18, 0.05], serre: [0, 0.16] });
    const pochette = O.pochette();
    const disque = O.disque();
    s.scene.add(F.groupe(pochette, disque));
    const q = Q.glisse(0, 1.5);
    let vitesse = 0;
    let jusque = 0;
    const pose = () => {
      const u = G.doux(q.x);
      pochette.position.x = -5.2 * u;
      disque.position.set(8.2 * u, 0.08, 0);
    };
    pose();
    return {
      s,
      m,
      geste(o, t) {
        q.cible = o ? 1 : 0;
        jusque = o ? t + 6.5 : 0;
      },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = q.avance(dt, calme);
        if (b) pose();
        const cible = !calme && q.x === 1 && t < jusque ? 4.7 : 0;
        vitesse += (cible - vitesse) * (1 - Math.exp(-dt * 2.2));
        if (!cible && vitesse < 0.02) vitesse = 0;
        disque.rotation.y -= vitesse * dt;
        return a || b || vitesse > 0;
      }
    };
  };

  /* ---------- les bancs ---------- */

  const affiche = () => M.toile(900, 1320, (c, l, h) => {
    D.remplit(c, 'fete', 0, 0, l, h);
    c.fillStyle = C.nuit;
    c.font = '700 168px "Inter Tight", Inter, sans-serif';
    c.fillText('Il manque', 58, 218);
    c.fillText('une voix.', 58, 376);
    /* six V ; la septième place, c'est le banc clair, juste à côté */
    N.peint(c, [1, 1, 0, 1, 1, 1, 1], l / 2, 830, 780, C.nuit, C.blanc);
    N.mot(c, 62, h - 62, 46, C.nuit);
  });

  Z.bancs = (toile) => {
    const s = S.prise(toile, { degrade: 'clairiere', fond: C.citron, but: [0, 3.4, 0], portee: 27, angle: 30, genre: 'dehors', cle: { d: [-13, 13, 5], force: 2.15, large: 0.9 }, ciel: 1.2, ouverture: 0.1, ombre: '#3F6A4A' });
    if (!s) return null;
    const m = Q.manege(s, { tour: 0.62, haut: 0.27, loin: 56, bornes: [0.1, 1.5], etroit: 1.25, cadre: [0.15, 0.06], serre: [0, 0.14] });
    const bancs = O.bancs();
    s.scene.add(bancs);
    const mat = O.mat(affiche());
    mat.position.set(-3.4, 0, -18.4);
    mat.rotation.y = 0.5;
    s.scene.add(mat);
    const g = O.gobelet();
    g.position.set(8.6, 2.25, 2.1);
    s.scene.add(g);
    const q = Q.glisse(0, 2.2);
    const pose = () => bancs.places.forEach((b, i) => {
      const u = G.ressort(G.borne(q.x * 2.2 - N.rang[i] * 0.18));
      b.position.set(b.vers[0] * 26 * (1 - u), 0, b.vers[1] * 26 * (1 - u));
      b.visible = u > 0.02;
    });
    pose();
    q.cible = 1;
    return {
      s,
      m,
      geste(o) {
        m.vise.haut = o ? 1.5 : 0.27;
        m.vise.tour = o ? 0 : 0.62;
        m.vise.but.y = o ? 1.5 : 3.4;
        m.vise.loin = o ? 60 : 56;
      },
      anime(t, dt, calme) {
        const a = m.avance(dt, calme);
        const b = q.avance(dt, calme);
        if (b) pose();
        return a || b;
      }
    };
  };
}
