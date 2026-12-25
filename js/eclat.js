/* Tutty : l'éclat, version finale.
   Sept V autour d'un vide. Le petit bras de chacun longe le grand bras de son voisin.
   Repère : le signe tient dans un cercle de rayon 100. */
{
  const G = TT.geo;
  const { TAU } = G;
  const E = {};
  TT.eclat = E;

  const HAUT = -Math.PI / 2;
  E.NB = 7;
  E.PAS = TAU / E.NB;
  /* le V corail : la voix qui te parle. Il pointe à droite */
  E.ACCENT = 2;
  E.longueurs = [1, 0.78, 0.94, 0.82, 1, 0.76, 0.9];
  /* recentrage à l'œil : les bras inégaux tirent le signe vers la droite */
  E.CENTRE = [-4, 1.5];

  E.angle = (i) => HAUT + i * E.PAS;

  /* un V, posé au rayon r0, dans la direction donnée */
  E.piece = (angle, { r0, long, court, w, tour = 0, dx = E.CENTRE[0], dy = E.CENTRE[1] }) => {
    const h = w / 2;
    const v = [Math.cos(E.PAS), Math.sin(E.PAS)];
    const nv = [-v[1], v[0]];
    const bec = 0.31 * w;
    const p = [
      [long, -h], [long, h],
      [h / Math.tan(E.PAS / 2), h],
      [v[0] * court - nv[0] * h, v[1] * court - nv[1] * h],
      [v[0] * court + nv[0] * h, v[1] * court + nv[1] * h],
      [-v[0] * bec + nv[0] * h, -v[1] * bec + nv[1] * h, w * 0.3],
      [-bec, -h, w * 0.3]
    ];
    return G.coins(p.map((q) => {
      const [a, b, r] = G.tourne(q, tour);
      const [x, y] = G.tourne([a + r0, b], angle);
      return [x + dx, y + dy, r];
    }));
  };

  /* trois réglages dessinés : normal, inversé (un peu plus fin), tout petit (plus ouvert) */
  E.coupes = {
    normal: { w: 20, coeur: 1.62, court: 0.46, longs: E.longueurs },
    inverse: { w: 19, coeur: 1.7, court: 0.46, longs: E.longueurs },
    petit: { w: 22, coeur: 1.72, court: 0.44, longs: [1, 0.88, 0.96, 0.9, 1, 0.86, 0.94] }
  };

  /* geste(i) peut écarter, tourner ou allonger chaque V : { loin, tour, long } */
  E.pieces = ({ coupe = 'normal', geste = null } = {}) => {
    const { w, coeur, court, longs } = E.coupes[coupe];
    const r0 = w * coeur;
    return longs.map((l, i) => {
      const g = geste ? geste(i) : {};
      return E.piece(E.angle(i), {
        r0: r0 + (g.loin || 0),
        long: (100 - r0) * G.borne(l + (g.long || 0), 0.5, 1.12),
        court: (100 - r0) * court,
        w,
        tour: g.tour || 0
      });
    });
  };

  /* ---------- les gestes ---------- */

  /* parler : les bras battent l'un après l'autre */
  E.parle = (v, h, t) => (i) => ({
    long: (G.lerp(0.72, 1.04, v) - 1) + Math.sin(t * (3 + h * 6) - i * 1.8) * 0.2 * v,
    loin: Math.sin(t * (3 + h * 6) - i * 1.8 - 0.6) * 3 * v
  });

  /* s'assembler : q va de 0 (dispersé) à 1 (emboîté) */
  E.assemble = (q) => (i) => {
    const u = G.ressort(G.borne((q - i * 0.07) / 0.58));
    return { loin: (1 - u) * 190, tour: (1 - u) * (i % 2 ? 1.5 : -1.5) };
  };
}
