/* Tutty : fabriquer des volumes.
   Un tracé devient une pièce : on l'extrude, on lui casse les arêtes, on le couche sur la table.
   Unité : le centimètre. */
{
  const G = TT.geo;
  const T3 = THREE;
  const F = {};
  TT.volumes = F;

  /* tracé SVG en coordonnées absolues -> forme, y retourné */
  F.forme = (d, e = 1, x0 = 0, y0 = 0) => {
    const s = new T3.Shape();
    const mots = d.match(/[MLCQZ]|-?\d*\.?\d+(?:e-?\d+)?/g);
    let k = 0;
    let ordre = '';
    const lit = () => {
      const x = +mots[k++];
      const y = +mots[k++];
      return [x0 + x * e, -(y0 + y * e)];
    };
    while (k < mots.length) {
      if (/[A-Z]/.test(mots[k])) ordre = mots[k++];
      if (ordre === 'Z') continue;
      if (ordre === 'M') {
        s.moveTo(...lit());
        ordre = 'L';
      } else if (ordre === 'L') s.lineTo(...lit());
      else if (ordre === 'Q') s.quadraticCurveTo(...lit(), ...lit());
      else if (ordre === 'C') s.bezierCurveTo(...lit(), ...lit(), ...lit());
    }
    return s;
  };

  /* polygone [x, z] posé à plat */
  F.contour = (p) => {
    const s = new T3.Shape();
    p.forEach(([x, y], i) => (i ? s.lineTo(x, -y) : s.moveTo(x, -y)));
    s.closePath();
    return s;
  };
  F.trou = (p) => {
    const s = new T3.Path();
    p.forEach(([x, y], i) => (i ? s.lineTo(x, -y) : s.moveTo(x, -y)));
    s.closePath();
    return s;
  };

  /* couché : dessous à y = 0, dessus à y = haut ; arete : rayon des arêtes cassées */
  F.couche = (forme, haut, arete = 0, finesse = 3, courbe = 10) => {
    const a = Math.min(arete, haut / 2.01);
    const g = new T3.ExtrudeGeometry(forme, { depth: haut - 2 * a, bevelEnabled: a > 0, bevelThickness: a, bevelSize: a, bevelOffset: -a, bevelSegments: finesse, curveSegments: courbe });
    g.rotateX(-Math.PI / 2);
    g.translate(0, a, 0);
    return g;
  };

  F.rectangle = (l, h, r) => {
    const s = new T3.Shape();
    const [x, y] = [l / 2, h / 2];
    s.moveTo(-x + r, -y);
    s.lineTo(x - r, -y);
    s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
    s.lineTo(x, y - r);
    s.absarc(x - r, y - r, r, 0, Math.PI / 2);
    s.lineTo(-x + r, y);
    s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-x, -y + r);
    s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };

  /* image posée sur le dessus : le rectangle (x0, z0, l, p) reçoit toute la toile */
  F.habille = (g, x0, z0, l, p, miroir = false) => {
    const q = g.attributes.position;
    const uv = new Float32Array(q.count * 2);
    for (let i = 0; i < q.count; i++) {
      const u = (q.getX(i) - x0) / l;
      uv[i * 2] = miroir ? 1 - u : u;
      uv[i * 2 + 1] = 1 - (q.getZ(i) - z0) / p;
    }
    g.setAttribute('uv', new T3.BufferAttribute(uv, 2));
    return g;
  };

  /* profil [rayon, hauteur] tourné ; les arêtes vives restent vives si l'on double le point */
  F.tour = (profil, nb = 96) => new T3.LatheGeometry(profil.map(([x, y]) => new T3.Vector2(Math.max(x, 1e-4), y)), nb);

  /* un quart de rond dans un profil */
  F.arrondi = (cx, cy, r, a0, a1, nb = 8) => Array.from({ length: nb + 1 }, (_, k) => {
    const a = G.lerp(a0, a1, k / nb) * Math.PI;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });

  F.maille = (g, m, { projette = true, recoit = true } = {}) => {
    const o = new T3.Mesh(g, m);
    o.castShadow = projette;
    o.receiveShadow = recoit;
    return o;
  };

  F.groupe = (...o) => {
    const g = new T3.Group();
    if (o.length) g.add(...o);
    return g;
  };

  F.tube = (points, r, nb = 80, ferme = false) => new T3.TubeGeometry(new T3.CatmullRomCurve3(points.map((p) => new T3.Vector3(...p)), ferme), nb, r, 12, ferme);

  /* debout : le tracé face à nous, l'épaisseur partagée de part et d'autre */
  F.debout = (forme, ep, arete = 0, finesse = 4, courbe = 14) => {
    const g = F.couche(forme, ep, arete, finesse, courbe);
    g.rotateX(Math.PI / 2);
    g.translate(0, 0, -ep / 2);
    return g;
  };

  /* pose une pièce sur la table : le point le plus bas à y = 0 */
  F.assied = (g) => {
    g.computeBoundingBox();
    g.translate(0, -g.boundingBox.min.y, 0);
    return g;
  };

  /* un morceau d'anneau, en plan */
  F.arc = (r0, r1, a0, a1, nb = 40) => {
    const p = [];
    for (let k = 0; k <= nb; k++) p.push([Math.cos(G.lerp(a0, a1, k / nb)) * r1, Math.sin(G.lerp(a0, a1, k / nb)) * r1]);
    for (let k = nb; k >= 0; k--) p.push([Math.cos(G.lerp(a0, a1, k / nb)) * r0, Math.sin(G.lerp(a0, a1, k / nb)) * r0]);
    return F.contour(p);
  };
  F.cercle = (r, nb = 90) => Array.from({ length: nb }, (_, k) => [Math.cos((k / nb) * G.TAU) * r, Math.sin((k / nb) * G.TAU) * r]);
  F.anneau = (r0, r1, nb = 90) => {
    const s = F.contour(F.cercle(r1, nb));
    s.holes.push(F.trou(F.cercle(r0, nb)));
    return s;
  };

  /* coupe les grands triangles en deux jusqu'à la taille voulue : la pièce peut alors se courber */
  F.affine = (geo, max) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const q = g.attributes.position.array;
    const n = g.attributes.normal.array;
    const p2 = [];
    const n2 = [];
    const milieu = (a, b) => a.map((v, i) => (v + b[i]) / 2);
    const pile = [];
    for (let k = 0; k < q.length; k += 9) pile.push([0, 3, 6].map((d) => [q[k + d], q[k + d + 1], q[k + d + 2], n[k + d], n[k + d + 1], n[k + d + 2]]));
    while (pile.length) {
      const t = pile.pop();
      const c = [0, 1, 2].map((i) => Math.hypot(t[i][0] - t[(i + 1) % 3][0], t[i][1] - t[(i + 1) % 3][1], t[i][2] - t[(i + 1) % 3][2]));
      const i = c.indexOf(Math.max(...c));
      if (c[i] <= max) {
        t.forEach((s) => {
          p2.push(s[0], s[1], s[2]);
          n2.push(s[3], s[4], s[5]);
        });
        continue;
      }
      const [a, b, d] = [t[i], t[(i + 1) % 3], t[(i + 2) % 3]];
      const m = milieu(a, b);
      pile.push([a, m, d], [m, b, d]);
    }
    const s = new T3.BufferGeometry();
    s.setAttribute('position', new T3.Float32BufferAttribute(p2, 3));
    s.setAttribute('normal', new T3.Float32BufferAttribute(n2, 3));
    return s;
  };

  /* enroule une pièce plate sur une boule : le centre du plan devient le sommet, k = angle par unité */
  F.surBoule = (g, r, k) => {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      const f = Math.atan2(z, x);
      const t = Math.hypot(x, z) * k;
      const [cf, sf, ct, st] = [Math.cos(f), Math.sin(f), Math.cos(t), Math.sin(t)];
      const l = r + y;
      p.setXYZ(i, st * cf * l, ct * l, st * sf * l);
      const [nx, ny, nz] = [n.getX(i), n.getY(i), n.getZ(i)];
      const nr = nx * cf + nz * sf;
      const nf = -nx * sf + nz * cf;
      n.setXYZ(i, ny * st * cf + nr * ct * cf - nf * sf, ny * ct - nr * st, ny * st * sf + nr * ct * sf + nf * cf);
    }
    return g;
  };

  /* un ruban : une suite de points (r, y) dans un plan debout, une largeur qui varie */
  F.ruban = (points, large, nb = points.length) => {
    const p = [];
    const id = [];
    points.forEach(([x, y, z = 0], k) => {
      const l = large(k / (nb - 1)) / 2;
      p.push(x, y, z - l, x, y, z + l);
      if (k < nb - 1) id.push(k * 2, k * 2 + 1, k * 2 + 3, k * 2, k * 2 + 3, k * 2 + 2);
    });
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(p, 3));
    g.setIndex(id);
    g.computeVertexNormals();
    return g;
  };

  /* du premier jeu de volumes (points, normales, triangles en mm) vers le studio (cm) */
  F.reprend = ({ p, n, i }) => {
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.BufferAttribute(Float32Array.from(p, (v) => v / 10), 3));
    g.setAttribute('normal', new T3.BufferAttribute(Float32Array.from(n), 3));
    /* chaque triangle tourne dans le sens de sa normale : la peau est dehors */
    const id = Array.from(i);
    for (let k = 0; k < id.length; k += 3) {
      const [a, b, c] = [id[k] * 3, id[k + 1] * 3, id[k + 2] * 3];
      const [ux, uy, uz] = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]];
      const [vx, vy, vz] = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]];
      const s = (uy * vz - uz * vy) * n[a] + (uz * vx - ux * vz) * n[a + 1] + (ux * vy - uy * vx) * n[a + 2];
      if (s < 0) [id[k + 1], id[k + 2]] = [id[k + 2], id[k + 1]];
    }
    g.setIndex(id);
    return g;
  };
}
