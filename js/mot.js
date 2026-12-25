/* Tutty : le mot.
   Bas de casse gras, très espacé, comme sur l'éclat de départ.
   Les lettres sont des tracés (Inter Bold, licence libre OFL) : aucune police à installer. */
{
  const G = TT.geo;
  /* 1000 unités par corps, ligne de base à 0 */
  const lettres = {
    "t": {
        "d": "M231.4-545.9L333.5-545.9L333.5-434.1L231.4-434.1L231.4-159.7Q231.4-133.8 242.9-121.3Q254.4-108.9 281.3-108.9L281.3-108.9Q289.6-108.9 304.7-111.1Q319.8-113.3 327.6-115.2L327.6-115.2L348.6-5.4Q324.2 2.0 300.0 4.9Q275.9 7.8 253.9 7.8L253.9 7.8Q171.9 7.8 128.4-32.2Q85.0-72.3 85.0-147.0L85.0-147.0L85.0-434.1L9.8-434.1L9.8-545.9L85.0-545.9L85.0-675.8L231.4-675.8L231.4-545.9Z",
        "x0": 9.8,
        "x1": 348.6,
        "h": 675.8,
        "b": 7.8
    },
    "u": {
        "d": "M250.5 6.8L250.5 6.8Q193.8 6.8 151.4-17.8Q108.9-42.5 85.7-88.6Q62.5-134.8 62.5-198.7L62.5-198.7L62.5-545.9L209.0-545.9L209.0-224.1Q209.0-173.3 235.4-144.5Q261.7-115.7 307.6-115.7L307.6-115.7Q338.9-115.7 362.8-129.2Q386.7-142.6 400.1-168.2Q413.6-193.8 413.6-230.0L413.6-230.0L413.6-545.9L560.1-545.9L560.1 0L421.9 0L420.4-113.8Q399.4-61.0 362.8-30.3L362.8-30.3Q318.4 6.8 250.5 6.8Z",
        "x0": 62.5,
        "x1": 560.1,
        "h": 545.9,
        "b": 6.8
    },
    "y": {
        "d": "M58.6 193.4L58.6 193.4L92.3 83.0L110.4 87.4Q139.6 95.2 162.6 91.8Q185.5 88.4 199.5 73.2Q213.4 58.1 216.3 30.8L216.3 30.8L220.2 1.5L15.1-545.9L170.9-545.9L262.7-262.7Q279.3-209.0 290.0-155.3L290.0-155.3Q293.5-137.2 297.4-118.7L297.4-118.7Q301.8-137.2 306.2-155.8L306.2-155.8Q319.3-209.5 336.9-262.7L336.9-262.7L432.6-545.9L586.4-545.9L354.5 64.5Q337.9 108.4 312.0 140.6Q286.1 172.9 247.6 190.4Q209.0 208.0 154.3 208.0L154.3 208.0Q125 208.0 99.6 203.9Q74.2 199.7 58.6 193.4Z",
        "x0": 15.1,
        "x1": 586.4,
        "h": 545.9,
        "b": 208
    }
};

  /* place et met à l'échelle un tracé en coordonnées absolues */
  const place = (d, x, e) => {
    let axe = 0;
    return d.replace(/([MLCQZ])|(-?\d*\.?\d+)/g, (m, lettre) => {
      if (lettre) {
        axe = 0;
        return lettre;
      }
      const r = G.n((+m + (axe % 2 ? 0 : x)) * e);
      axe += 1;
      return `${r} `;
    }).replace(/ (?=[MLCQZ]|$)/g, '');
  };

  const M = {};
  TT.mot = M;

  /* blanc entre deux lettres, en hauteurs de t. Le y ouvre son propre vide : on le rapproche un peu */
  M.BLANC = 1.36;
  const T = lettres.t.h;

  /* le mot, haut : hauteur du t ; blanc : espace entre lettres */
  M.trace = (haut = 200, blanc = M.BLANC) => {
    const e = haut / T;
    let x = 0;
    const suite = [...'tutty'];
    const bornes = [];
    const traces = suite.map((c, i) => {
      const l = lettres[c];
      const d = place(l.d, x - l.x0, e);
      bornes.push([x * e, (x + l.x1 - l.x0) * e]);
      x += l.x1 - l.x0;
      if (i < 4) x += blanc * T * (i === 3 ? 0.94 : 1);
      return { d, c: 'a' };
    });
    return { traces, bornes, l: x * e, haut, bas: lettres.y.b * e };
  };
}
