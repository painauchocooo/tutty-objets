/* Tutty : les ensembles.
   La règle du système : un V, c'est une voix ; un point, c'est une place encore vide ;
   le corail, c'est la voix que tu écoutes ; le vide du milieu, c'est toi.
   De zéro à sept voix, le logo se construit : silence, solo, duo… tutti. */
{
  const G = TT.geo;
  const C = TT.couleurs;
  const E = TT.eclat;
  const N = {};
  TT.ensembles = N;

  /* les places se remplissent en vis-à-vis : on commence face à face, on finit en cercle */
  N.ORDRE = [2, 5, 0, 4, 6, 3, 1];
  N.rang = N.ORDRE.reduce((r, place, k) => {
    r[place] = k;
    return r;
  }, []);

  N.liste = [
    { nom: 'Silence', lieu: 'Appareils éteints', texte: 'Sept places vides. Le logo attend.', fond: C.nuit, a: C.pervenche, b: C.pervenche, mot: C.blanc },
    { nom: 'Solo', lieu: 'Chez toi', texte: 'Une heure au calme. La pluie, le frigo, ta propre voix.', objet: 'Trois tailles de dômes', fond: C.pervenche, a: C.nuit, b: C.corail, mot: C.nuit },
    { nom: 'Duo', lieu: 'En face', texte: 'Une seule personne, en face de toi. Regarde-la parler.', objet: 'La brosse', fond: C.citron, a: C.nuit, b: C.corail, mot: C.nuit },
    { nom: 'Trio', lieu: 'Dans la cuisine', texte: 'Deux voix et la radio. Laisse la radio.', objet: 'Les filtres', fond: C.roi, a: C.pervenche, b: C.corail, mot: C.blanc },
    { nom: 'Quatuor', lieu: 'À table', texte: 'Un repas. Chacun parle à son tour, ou presque.', objet: 'Le câble', fond: C.corail, a: C.nuit, b: C.citron, mot: C.nuit },
    { nom: 'Quintette', lieu: 'Dans la rue', texte: 'Tu entends les choses arriver avant de les voir.', objet: 'Le cordon', fond: C.nuit, a: C.citron, b: C.corail, mot: C.blanc },
    { nom: 'Sextuor', lieu: 'Au café', texte: 'Beaucoup de bruit. Choisis une voix et garde-la.', objet: 'Les pastilles sèches', fond: C.pervenche, a: C.roi, b: C.corail, mot: C.nuit },
    { nom: 'Tutti', lieu: 'Avec tout le monde', texte: 'Ils parlent tous en même temps. Tu es au milieu.', objet: 'La carte à offrir', fond: C.citron, a: C.nuit, b: C.corail, mot: C.nuit }
  ];

  /* chaque état a son dégradé ; l'accent est corail sur le froid, blanc sur le chaud */
  const signes = [[C.pervenche, C.pervenche], [C.citron, C.corail], [C.citron, C.corail], [C.nuit, C.corail], [C.nuit, C.blanc], [C.nuit, C.blanc], [C.nuit, C.blanc], [C.nuit, C.blanc]];
  N.liste.forEach((f, k) => {
    f.deg = TT.degrades.ETATS[k];
    [f.a, f.b] = signes[k];
  });

  /* un rond en quatre cubiques : le même tracé sert au SVG, au canvas et aux volumes */
  N.rond = (x, y, r) => {
    const k = r * 0.5523;
    const p = G.pt;
    return `M${p(x + r, y)}C${p(x + r, y + k)} ${p(x + k, y + r)} ${p(x, y + r)}C${p(x - k, y + r)} ${p(x - r, y + k)} ${p(x - r, y)}C${p(x - r, y - k)} ${p(x - k, y - r)} ${p(x, y - r)}C${p(x + k, y - r)} ${p(x + r, y - k)} ${p(x + r, y)}Z`;
  };

  /* la présence de chaque place pour n voix, n pouvant être à virgule : la dernière arrive peu à peu */
  N.presences = (n) => N.rang.map((k) => G.borne(n - k));

  /* les sept formes ; q[i] de 0 (un point) à 1 (un V entier) ; geste comme dans l'éclat */
  N.formes = (q, { coupe = 'normal', geste = null, centre = E.CENTRE, point = 0.4 } = {}) => {
    const { w, coeur, court, longs } = E.coupes[coupe];
    const r0 = w * coeur;
    const [dx, dy] = centre;
    return q.map((u, i) => {
      const g = geste ? geste(i) : {};
      const a = E.angle(i);
      const r = r0 + (g.loin || 0);
      if (u < 0.04) return N.rond(Math.cos(a) * r + dx, Math.sin(a) * r + dy, w * point);
      const e = G.ressort(u);
      const long = (100 - r0) * G.borne(longs[i] + (g.long || 0), 0.5, 1.12);
      return E.piece(a, {
        r0: r,
        long: G.lerp(w * 0.45, long, e),
        court: G.lerp(w * 0.45, (100 - r0) * court, e),
        w: G.lerp(w * 0.82, w, e),
        tour: (g.tour || 0) + (1 - e) * 0.9,
        dx,
        dy
      });
    });
  };

  N.svg = (n, a, b, options) => {
    const q = N.presences(n);
    return N.formes(q, options).map((d, i) => `<path d="${d}" fill="${i === E.ACCENT ? b : a}"/>`).join('');
  };

  /* sur un canvas : centre x, y ; taille = largeur du signe */
  N.peint = (c, n, x, y, taille, a, b, options) => {
    const q = Array.isArray(n) ? n : N.presences(n);
    c.save();
    c.translate(x, y);
    c.scale(taille / 200, taille / 200);
    N.formes(q, options).forEach((d, i) => {
      c.fillStyle = i === E.ACCENT ? b : a;
      c.fill(new Path2D(d));
    });
    c.restore();
  };

  N.mot = (c, x, y, haut, couleur, blanc) => {
    const m = TT.mot.trace(haut, blanc);
    c.save();
    c.translate(x, y);
    c.fillStyle = couleur;
    m.traces.forEach((t) => c.fill(new Path2D(t.d)));
    c.restore();
    return m.l;
  };
}
