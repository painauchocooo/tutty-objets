/* Tutty : les dégradés.
   Les dix de la planche « Couleurs » du Figma, relevés en dix-sept points de haut en bas.
   Leur règle ici : la nuit, c'est le silence ; plus il y a de voix, plus la couleur chauffe. */
{
  const G = TT.geo;
  const C = TT.couleurs;
  const D = {};
  TT.degrades = D;

  const RELEVE = {
    veille: '040e55 040e55 040e55 040e55 040e55 040e55 040e55 040e55 040e55 040e55 051057 031561 052277 052c88 063497 1741a4 3e60c0',
    aube: '040e55 04125c 041a6a 05257c 062f8d 063598 09379c 1c45a6 385cba 5474ce 748ee6 8ca1f6 96a8fe 9cb4ee b0d0c4 c9e988 d8f758',
    clairiere: '06369a 1440a3 2f54b4 4d6dcb 6c87e0 859bf3 94a7fd 97aafb 9cb4ef a4c0df afceca b6d6b8 bbdbaf bedfa7 c9e98f d2f26e d9f856',
    joue: '96a8fe 96a8fe 96a8fe 96a8fe 96a8fe 96a8fe 96a8fe 96a8fe 9ca6f7 ac9fe5 be93c9 cc89b2 d283a7 d87f9c e86d7f f45558 fc4543',
    fete: '96a9fd 9eb6ee adcdca c4e49a d4f467 daf855 e1e953 edcd50 f7a74c fc8248 fe5e45 fd4642 fd4442 fd4442 fd4442 fd4442 fd4442',
    braise: 'fd4442 fd4442 fd4442 fd4442 fd4442 fd4442 fd4442 fd4442 fd4442 fd4442 fd4842 fd6645 fb8849 f9a14b f5ac4c ead450 daf655',
    midi: 'd9f855 d9f855 d9f855 d9f855 d9f855 d8f754 dbf756 e6de52 f4b84e fb9149 fc6444 fe4643 fd4442 fd4442 fd4442 fd4442 fd4442',
    soir: 'fd4442 fb4d4d f35a60 ea6977 e1768c d97e9d d585a7 d186ab c690c0 b599d7 a3a2ed 97a8fe 8da1f8 6f88e2 4566c3 1f46a8 07379b',
    maree: '96a7fe 879bf3 6782dd 4365c3 224bab 0b399c 053498 06308f 04257d 051c6d 04135d 040e55 040e55 040e55 040e55 040e55 040e55',
    seuil: '063699 06308f 05267c 051a68 041059 040e55 040e55 040e55 040e55 040e55 040e55 040e55 040e55 231f58 6e3859 c8444f f94443'
  };
  D.NB = 17;
  D.noms = Object.keys(RELEVE);
  D.points = {};
  D.noms.forEach((nom) => { D.points[nom] = RELEVE[nom].split(' ').map((h) => C.rvb(`#${h}`).map((v) => v / 255)); });

  /* la gamme entière, bout à bout : la nuit, le bleu, le citron, l'orange, le corail */
  D.points.gamme = [...D.points.aube.filter((_, k) => k % 2 === 0), ...D.points.midi.slice(6, 14)];

  /* la couleur à la hauteur t, de 0 (haut) à 1 (bas) */
  D.rvb = (nom, t) => {
    const p = D.points[nom];
    const x = G.borne(t) * (p.length - 1);
    const k = Math.min(p.length - 2, Math.floor(x));
    return p[k].map((v, i) => G.lerp(v, p[k + 1][i], x - k));
  };
  D.hex = (nom, t) => `#${D.rvb(nom, t).map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`;

  D.css = (nom, vers = 'to bottom') => `linear-gradient(${vers}, ${D.points[nom].map((_, k, p) => D.hex(nom, k / (p.length - 1))).join(', ')})`;

  /* sur un canvas : sens 'bas', 'haut', 'droite' ou 'gauche' */
  D.remplit = (c, nom, x, y, l, h, sens = 'bas') => {
    const bouts = { bas: [x, y, x, y + h], haut: [x, y + h, x, y], droite: [x, y, x + l, y], gauche: [x + l, y, x, y] }[sens];
    const g = c.createLinearGradient(...bouts);
    D.points[nom].forEach((_, k, p) => g.addColorStop(k / (p.length - 1), D.hex(nom, k / (p.length - 1))));
    c.fillStyle = g;
    c.fillRect(x, y, l, h);
  };

  /* l'encre la plus lisible sur une tranche du dégradé : nuit ou blanc, au pire endroit de la tranche */
  D.lisible = (nom, t0, t1, encre) => {
    let pire = 99;
    for (let k = 0; k <= 6; k++) pire = Math.min(pire, C.contraste(encre, D.hex(nom, G.lerp(t0, t1, k / 6))));
    return pire;
  };
  D.encre = (nom, t0, t1 = t0) => (D.lisible(nom, t0, t1, C.nuit) >= D.lisible(nom, t0, t1, C.blanc) ? C.nuit : C.blanc);

  /* la même chose sur un ciel en plein fondu : on lit les couleurs affichées, pas celles du départ ou de l'arrivée */
  D.encreDuCiel = (teintes, t0, t1) => {
    const pire = (encre) => {
      let bas = 99;
      for (let k = 0; k <= 6; k++) {
        const x = G.borne(G.lerp(t0, t1, k / 6)) * (D.NB - 1);
        const i = Math.min(D.NB - 2, Math.floor(x));
        const v = [0, 1, 2].map((c) => G.lerp(teintes[i * 3 + c], teintes[i * 3 + 3 + c], x - i));
        bas = Math.min(bas, C.contraste(encre, '#' + v.map((n) => Math.round(G.borne(n) * 255).toString(16).padStart(2, '0')).join('')));
      }
      return bas;
    };
    return pire(C.nuit) >= pire(C.blanc) ? C.nuit : C.blanc;
  };

  /* les dix-sept points à plat, pour le ciel du studio */
  D.ciel = (nom, sortie = new Float32Array(D.NB * 3)) => {
    for (let k = 0; k < D.NB; k++) sortie.set(D.rvb(nom, k / (D.NB - 1)), k * 3);
    return sortie;
  };

  const textures = {};
  D.texture = (nom) => {
    if (textures[nom]) return textures[nom];
    const t = document.createElement('canvas');
    t.width = 256;
    t.height = 4;
    D.remplit(t.getContext('2d'), nom, 0, 0, 256, 4, 'droite');
    const i = new THREE.CanvasTexture(t);
    i.colorSpace = THREE.SRGBColorSpace;
    i.generateMipmaps = false;
    i.minFilter = THREE.LinearFilter;
    textures[nom] = i;
    return i;
  };

  /* huit états, huit ciels : de silence à tutti */
  D.ETATS = ['veille', 'maree', 'aube', 'clairiere', 'joue', 'fete', 'midi', 'braise'];
}
