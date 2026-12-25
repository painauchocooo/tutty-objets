/* Tutty : les matières.
   Carton, soft-touch, silicone, métal, verre, vinyle. Les grains sont dessinés ici. */
{
  const G = TT.geo;
  const T3 = THREE;
  const M = {};
  TT.matieres = M;

  /* la même couleur, dans l'ombre : on garde la teinte au lieu d'ajouter du noir */
  M.fonce = (h, k = 0.4) => {
    const c = new T3.Color(h);
    const o = {};
    c.getHSL(o);
    return c.setHSL(o.h, Math.min(1, o.s * 1.05), o.l * k);
  };

  let graine = 7;
  const hasard = () => {
    graine = (graine * 16807) % 2147483647;
    return graine / 2147483647;
  };
  M.hasard = hasard;

  M.toile = (l, h, peint) => {
    const t = document.createElement('canvas');
    t.width = Math.round(l);
    t.height = Math.round(h);
    if (peint) peint(t.getContext('2d'), l, h);
    return t;
  };

  M.image = (toile, { couleur = true, repete = null } = {}) => {
    const t = new T3.CanvasTexture(toile);
    t.colorSpace = couleur ? T3.SRGBColorSpace : T3.NoColorSpace;
    t.anisotropy = 8;
    if (repete) {
      t.wrapS = T3.RepeatWrapping;
      t.wrapT = T3.RepeatWrapping;
      t.repeat.set(repete, repete);
    }
    return t;
  };

  /* un grain qui se répète sans couture ; fibres : le papier, sinon une poudre fine */
  const grains = {};
  const grain = (genre) => {
    if (grains[genre]) return grains[genre];
    const N = 256;
    const t = M.toile(N, N, (c) => {
      const im = c.createImageData(N, N);
      for (let i = 0; i < N * N; i++) {
        const v = 128 + (hasard() - 0.5) * (genre === 'poudre' ? 70 : 46);
        im.data.set([v, v, v, 255], i * 4);
      }
      c.putImageData(im, 0, 0);
      if (genre === 'papier') {
        for (let k = 0; k < 900; k++) {
          const [x, y, a] = [hasard() * N, hasard() * N, hasard() * G.TAU];
          c.strokeStyle = hasard() > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.16)';
          c.lineWidth = 0.6 + hasard() * 1.2;
          for (const [dx, dy] of [[0, 0], [N, 0], [0, N], [-N, 0], [0, -N]]) {
            c.beginPath();
            c.moveTo(x + dx, y + dy);
            c.quadraticCurveTo(x + dx + Math.cos(a) * 9, y + dy + Math.sin(a) * 9, x + dx + Math.cos(a + 0.6) * 17, y + dy + Math.sin(a + 0.6) * 17);
            c.stroke();
          }
        }
      }
    });
    grains[genre] = t;
    return t;
  };

  const base = (o) => new T3.MeshPhysicalMaterial(o);

  /* le relief suit la place dans l'espace, pas le dépliage : il a la même finesse partout */
  const relief = (m, genre, echelle, force) => {
    const image = M.image(grain(genre), { couleur: false, repete: 1 });
    m.onBeforeCompile = (p) => {
      p.uniforms.uGrain = { value: image };
      p.vertexShader = p.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLieu; varying vec3 vSens;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLieu = position; vSens = normal;');
      p.fragmentShader = p.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uGrain; varying vec3 vLieu; varying vec3 vSens;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec3 poids = abs(normalize(vSens)); vec3 lieu = vLieu * ${echelle.toFixed(3)};
          vec2 ou = poids.y > poids.x && poids.y > poids.z ? lieu.xz : (poids.x > poids.z ? lieu.zy : lieu.xy);
          float g0 = texture2D(uGrain, ou).r;
          vec2 pente = vec2(texture2D(uGrain, ou + vec2(.004, 0.)).r - g0, texture2D(uGrain, ou + vec2(0., .004)).r - g0);
          normal = normalize(normal + vec3(pente * ${force.toFixed(3)}, 0.));`);
    };
    m.customProgramCacheKey = () => `${genre}${echelle}${force}`;
    return m;
  };

  /* carton couché mat, avec sa fibre */
  M.carton = (couleur, o = {}) => relief(base({ color: couleur, roughness: 0.78, specularIntensity: 0.55, ...o }), 'papier', 0.42, 0.34);
  /* le chant du carton : la tranche claire qu'on voit quand on ouvre */
  M.chant = () => relief(base({ color: '#F3F1EA', roughness: 0.95 }), 'papier', 0.6, 0.7);
  /* vernis sélectif : brillant sur mat */
  M.vernis = (couleur) => base({ color: couleur, roughness: 0.4, specularIntensity: 0.6, clearcoat: 0.7, clearcoatRoughness: 0.14 });
  /* plastique gainé, doux au toucher */
  M.doux = (couleur, o = {}) => relief(base({ color: couleur, roughness: 0.54, specularIntensity: 0.6, clearcoat: 0.22, clearcoatRoughness: 0.42, ...o }), 'poudre', 0.8, 0.12);
  M.brillant = (couleur, o = {}) => base({ color: couleur, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, ...o });
  M.silicone = (couleur, opacite = 0.55) => base({ color: couleur, roughness: 0.3, transparent: true, opacity: opacite, side: T3.DoubleSide, depthWrite: false, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  M.metal = (couleur = '#C9CCD6', rugueux = 0.28) => base({ color: couleur, metalness: 1, roughness: rugueux });
  M.verre = (o = {}) => base({ color: '#FFFFFF', roughness: 0.02, transparent: true, opacity: 0.12, depthWrite: false, clearcoat: 1, ...o });
  M.beton = (couleur) => relief(base({ color: couleur, roughness: 0.86, specularIntensity: 0.4 }), 'poudre', 0.9, 0.55);
  /* une lampe derrière une surface : force de 0 à 1 */
  M.lueur = (eteint, allume) => {
    const m = base({ color: eteint, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, emissive: allume, emissiveIntensity: 0 });
    m.allume = (q) => {
      m.emissiveIntensity = q * 1.05;
      m.color.set(eteint).lerp(new T3.Color(allume), q * 0.9);
    };
    return m;
  };
  /* un dégradé dans la matière : il suit un axe de la pièce (en cm), ou s'étend en rond depuis le centre */
  M.teinte = (m, nom, { axe = [0, 1, 0], de = 0, a = 1, rond = false } = {}) => {
    const avant = m.onBeforeCompile;
    const cle = m.customProgramCacheKey();
    const e = 1 / (a - de);
    const regle = rond ? new T3.Vector4(e, 0, 0, -de * e) : new T3.Vector4(axe[0] * e, axe[1] * e, axe[2] * e, -de * e);
    m.color.set('#FFFFFF');
    m.onBeforeCompile = (p, r) => {
      avant.call(m, p, r);
      p.uniforms.uTeinte = { value: TT.degrades.texture(nom) };
      p.uniforms.uRegle = { value: regle };
      p.vertexShader = p.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uRegle; varying float vTeinte;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvTeinte = ${rond ? 'length(position.xz) * uRegle.x' : 'dot(position, uRegle.xyz)'} + uRegle.w;`);
      p.fragmentShader = p.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uTeinte; varying float vTeinte;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= texture2D(uTeinte, vec2(clamp(vTeinte, .002, .998), .5)).rgb;');
    };
    m.customProgramCacheKey = () => `${cle}teinte${rond}`;
    return m;
  };
  M.imprime = (toile, o = {}) => relief(base({ map: M.image(toile), roughness: 0.7, specularIntensity: 0.5, ...o }), 'papier', 0.42, 0.26);
  M.ecran = (toile) => {
    const image = M.image(toile);
    const m = base({ color: '#000000', roughness: 0.06, emissive: '#FFFFFF', emissiveMap: image, emissiveIntensity: 0.94, clearcoat: 1, clearcoatRoughness: 0.03 });
    m.image = image;
    return m;
  };
}
