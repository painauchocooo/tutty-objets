/* Tutty : l'application.
   Trois écrans, dessinés dans un canvas : le même tourne dans le téléphone en volume.
   On choisit combien de voix il y a autour de soi ; les appareils font le reste. */
{
  const G = TT.geo;
  const C = TT.couleurs;
  const E = TT.eclat;
  const N = TT.ensembles;
  const D = TT.degrades;

  const L = 390;
  const H = 836;
  const POLICE = '"Inter Tight", Inter, sans-serif';

  TT.appli = () => {
    const toile = TT.matieres.toile(L * 1.6, H * 1.6);
    const c = toile.getContext('2d', { willReadFrequently: true });
    const A = { toile, page: 'ecoute', n: 2, vu: 2, vise: 0, cap: 0, quand: -9, passe: 1, avant: null };
    const ONGLETS = [['ecoute', 'Écoute'], ['semaine', 'Semaine'], ['charge', 'Charge']];

    const mot = (t, x, y, corps, couleur, graisse = 700, cote = 'left') => {
      c.font = `${graisse} ${corps}px ${POLICE}`;
      c.fillStyle = couleur;
      c.textAlign = cote;
      c.fillText(t, x, y);
    };

    const ecrans = {
      ecoute(t) {
        const f = N.liste[A.n];
        D.remplit(c, f.deg, 0, 0, L, H);
        const haut = D.encre(f.deg, 0.02, 0.22);
        const bas = D.encre(f.deg, 0.75, 0.95);
        mot(f.nom, 24, 148, f.nom.length > 8 ? 74 : 88, haut);
        mot(f.lieu, 27, 182, 21, haut, 600);
        /* le signe : la voix corail se tourne vers l'endroit que l'on vise */
        const vit = G.borne(1.6 - (t - A.quand));
        const parle = E.parle(0.55, 0.3, t);
        c.save();
        c.translate(L / 2, 418);
        c.rotate(A.cap);
        N.peint(c, N.presences(A.vu), 0, 0, 356, f.a, f.b, {
          centre: [0, 0],
          geste: (i) => {
            const g = parle(i);
            return { long: g.long * (0.25 + 0.75 * vit) * (A.n ? 1 : 0), loin: g.loin * vit };
          }
        });
        c.restore();
        mot(A.n ? 'Fais tourner pour viser une voix' : 'Tout est coupé', L / 2, 640, 17, bas, 600, 'center');
        /* combien de voix autour de toi */
        for (let k = 1; k <= 7; k++) {
          const x = 45 + (k - 1) * 50;
          c.fillStyle = bas;
          c.globalAlpha = k <= A.n ? 1 : 0.28;
          c.beginPath();
          c.arc(x, 690, k === A.n ? 19 : 12, 0, G.TAU);
          c.fill();
          c.globalAlpha = 1;
          if (k === A.n) mot(String(k), x, 697, 20, bas === C.nuit ? C.blanc : C.nuit, 700, 'center');
        }
        A.haut = haut;
        return bas;
      },
      semaine() {
        c.fillStyle = C.nuit;
        c.fillRect(0, 0, L, H);
        const h = 101;
        for (let k = 1; k <= 7; k++) {
          const f = N.liste[k];
          const y = 48 + (k - 1) * h;
          D.remplit(c, f.deg, 0, k === 1 ? 0 : y, L, k === 1 ? h + 48 : h + 1, 'droite');
          const encre = D.encre(f.deg, 0.05, 0.5);
          const signe = D.encre(f.deg, 0.78, 0.95);
          mot(f.nom, 22, y + 56, 42, encre);
          mot(f.lieu, 24, y + 80, 16, encre, 600);
          N.peint(c, k, L - 58, y + h / 2, 78, signe, signe, { coupe: 'petit' });
        }
        c.fillStyle = C.nuit;
        c.fillRect(0, 755, L, H - 755);
        return C.blanc;
      },
      charge(t) {
        const cotes = [['Gauche', C.pervenche, 5.4], ['Droite', C.corail, 6.6]];
        cotes.forEach(([nom, fond, plein], k) => {
          const y = k ? 400 : 0;
          c.fillStyle = fond;
          c.fillRect(0, y, L, 420);
          mot(nom, 24, y + (k ? 74 : 118), 60, C.nuit);
          const vu = Math.min(plein, Math.max(0, (t - A.quand) * 6 - k));
          N.peint(c, N.presences(vu), L / 2 + 60, y + 250, 250, C.nuit, C.citron, { centre: [0, 0] });
          mot(`${Math.floor(plein)} voix`, 26, y + 320, 24, C.nuit);
          mot('sur 7', 26, y + 348, 24, C.nuit);
        });
        c.fillStyle = C.nuit;
        c.fillRect(0, 755, L, H - 755);
        return C.blanc;
      }
    };

    A.peint = (t) => {
      A.vu += (A.n - A.vu) * 0.16;
      if (Math.abs(A.n - A.vu) < 0.004) A.vu = A.n;
      A.cap += (A.vise - A.cap) * 0.16;
      c.setTransform(1.6, 0, 0, 1.6, 0, 0);
      const encre = ecrans[A.page](t);
      const barre = A.page === 'semaine' || A.page === 'charge' ? C.nuit : A.haut;
      mot('9:41', 40, 34, 17, barre, 700);
      c.fillStyle = barre;
      [5, 8, 11, 14].forEach((h, k) => c.fillRect(L - 78 + k * 6, 34 - h, 4, h));
      c.fillRect(L - 48, 21, 24, 13);
      ONGLETS.forEach(([id, nom], k) => {
        c.globalAlpha = id === A.page ? 1 : 0.55;
        mot(nom, 65 + k * 130, 786, 18, encre, 700, 'center');
        c.globalAlpha = 1;
      });
      c.fillStyle = encre;
      c.fillRect(L / 2 - 66, H - 13, 132, 5);
    };

    /* encore en mouvement ? */
    A.bouge = (t) => A.vu !== A.n || Math.abs(A.vise - A.cap) > 0.002 || t - A.quand < 1.7;
    A.choisit = (n, t) => {
      A.n = n;
      A.quand = t;
    };
    A.va = (page, t) => {
      A.page = page;
      A.quand = t;
    };
    /* un doigt à (u, v), de 0 à 1 ; rend ce qui a été touché */
    A.touche = (u, v, t) => {
      const x = u * L;
      const y = v * H;
      if (y > 755) {
        A.va(ONGLETS[Math.min(2, Math.floor(x / 130))][0], t);
        return 'onglet';
      }
      if (A.page === 'semaine') {
        A.choisit(G.borne(Math.floor((y - 48) / 101) + 1, 1, 7), t);
        A.page = 'ecoute';
        return 'jour';
      }
      if (A.page === 'ecoute' && y > 655) {
        const k = G.borne(Math.round((x - 45) / 50) + 1, 1, 7);
        A.choisit(k === A.n && k === 1 ? 0 : k, t);
        return 'voix';
      }
      if (A.page === 'ecoute' && y > 220) {
        A.vise = Math.atan2(y - 418, x - L / 2);
        A.quand = t;
        return 'vise';
      }
      return null;
    };
    A.peint(0);
    return A;
  };
}
