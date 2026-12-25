/* Tutty : le studio photo.
   Une seule carte graphique pour toute la page. Quand un objet bouge, on le filme ;
   quand il se pose, la lumière se balade autour de lui et les images s'additionnent :
   ombres douces, creux sombres, flou de profondeur. La photo se développe sous les yeux. */
{
  const G = TT.geo;
  const C = TT.couleurs;
  const S = { scenes: [], POSES: 72 };
  TT.studio = S;
  const T3 = THREE;

  let R = null;
  let plan = null;
  let vue = null;
  const pmrem = {};

  /* ---------- les passes plein écran ---------- */

  const SOMMET = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

  const ajoute = new T3.ShaderMaterial({
    uniforms: { image: { value: null } },
    vertexShader: SOMMET,
    fragmentShader: 'uniform sampler2D image; varying vec2 vUv; void main(){ gl_FragColor = min(texture2D(image, vUv), vec4(24.)); }',
    depthTest: false,
    depthWrite: false,
    transparent: true,
    blending: T3.CustomBlending,
    blendEquation: T3.AddEquation,
    blendSrc: T3.ConstantAlphaFactor,
    blendDst: T3.OneMinusConstantAlphaFactor,
    blendSrcAlpha: T3.ConstantAlphaFactor,
    blendDstAlpha: T3.OneMinusConstantAlphaFactor
  });

  /* le tirage : les couleurs de la marque sortent justes, seuls les éclats de lumière sont retenus */
  const tire = new T3.ShaderMaterial({
    uniforms: { image: { value: null }, ciel: { value: new Float32Array(TT.degrades.NB * 3) }, pose: { value: 1 } },
    vertexShader: SOMMET,
    fragmentShader: `
      uniform sampler2D image; uniform vec3 ciel[17]; uniform float pose; varying vec2 vUv;
      vec3 retient(vec3 c){
        float haut = max(c.r, max(c.g, c.b));
        const float seuil = .8;
        if (haut < seuil) return c;
        float d = 1. - seuil;
        float n = 1. - d * d / (haut + d - seuil);
        c *= n / haut;
        float g = 1. - 1. / (.15 * (haut - n) + 1.);
        return mix(c, vec3(n), g);
      }
      vec3 ecran(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      vec3 lampe(vec3 c){ return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
      /* le ciel se mélange comme dans Figma, à l'écran, puis repasse en lumière pour porter les ombres */
      vec3 fond(float y){ float x = clamp(y, 0., 1.) * 16.; int k = min(15, int(x)); return lampe(mix(ciel[k], ciel[k + 1], x - float(k))); }
      float grain(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec4 t = texture2D(image, vUv);
        vec3 objet = retient(t.rgb / max(t.a, 1e-4) * pose);
        vec3 c = mix(fond(1. - vUv.y), objet, clamp(t.a, 0., 1.));
        gl_FragColor = vec4(ecran(c) + (grain(gl_FragCoord.xy) - .5) / 90., 1.);
      }`,
    depthTest: false,
    depthWrite: false
  });

  const passe = (matiere, cible) => {
    plan.material = matiere;
    R.setRenderTarget(cible);
    R.render(vue, vue.cam);
  };

  /* ---------- l'ouverture du studio ---------- */

  S.ouvre = () => {
    if (R) return true;
    try {
      R = new T3.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
    } catch (e) {
      return false;
    }
    if (!R.extensions.get('EXT_color_buffer_float') && !R.extensions.get('EXT_color_buffer_half_float')) return false;
    R.autoClear = false;
    R.setPixelRatio(1);
    R.toneMapping = T3.NoToneMapping;
    R.outputColorSpace = T3.LinearSRGBColorSpace;
    R.shadowMap.enabled = true;
    R.shadowMap.type = T3.PCFSoftShadowMap;
    S.R = R;
    vue = new T3.Scene();
    vue.cam = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    plan = new T3.Mesh(new T3.PlaneGeometry(2, 2), ajoute);
    plan.frustumCulled = false;
    vue.add(plan);
    return true;
  };

  /* le décor invisible qui se reflète dans les objets : de grandes boîtes à lumière, un sol de la couleur du fond */
  const reflets = (fond, genre) => {
    const cle = fond + genre;
    if (pmrem[cle]) return pmrem[cle];
    const s = new T3.Scene();
    const lampe = (couleur, force, l, h, x, y, z) => {
      const m = new T3.Mesh(new T3.PlaneGeometry(l, h), new T3.MeshBasicMaterial({ color: new T3.Color(couleur).multiplyScalar(force), side: T3.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    const piece = new T3.Mesh(new T3.SphereGeometry(50, 32, 16), new T3.ShaderMaterial({
      side: T3.BackSide,
      uniforms: { sol: { value: new T3.Color(fond) } },
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 sol; varying vec3 p; void main(){ vec3 haut = mix(vec3(.22), vec3(.16), smoothstep(0., 1., p.y)); vec3 bas = sol * .62 + .03; gl_FragColor = vec4(mix(bas, haut, smoothstep(-.12, .22, p.y)), 1.); }'
    }));
    s.add(piece);
    if (genre === 'dehors') {
      lampe('#FFFFFF', 3.4, 40, 40, 0, 40, 0);
    } else {
      lampe('#FFFFFF', 6, 15, 15, -20, 17, -10);
      lampe('#FFFFFF', 5, 5, 28, 27, 10, 6);
      lampe('#FFFFFF', 4, 30, 5, 0, 9, -28);
      lampe('#FFFFFF', 2.6, 4, 22, -29, 6, -8);
    }
    const g = new T3.PMREMGenerator(R);
    const etat = R.autoClear;
    R.autoClear = true;
    pmrem[cle] = g.fromScene(s, 0.015, 0.1, 100).texture;
    R.autoClear = etat;
    g.dispose();
    return pmrem[cle];
  };

  /* ---------- une prise de vue ---------- */

  const tampons = new Map();
  const film = (l, h) => {
    const cle = `${l}x${h}`;
    if (!tampons.has(cle)) {
      if (tampons.size > 2) {
        const [vieux, t] = tampons.entries().next().value;
        t.dispose();
        tampons.delete(vieux);
      }
      tampons.set(cle, new T3.WebGLRenderTarget(l, h, { type: T3.HalfFloatType, samples: 4 }));
    }
    return tampons.get(cle);
  };

  /* suite qui remplit bien le carré : les tirages ne se répètent pas */
  const suite = (n, a, b) => [(0.5 + n * a) % 1, (0.5 + n * b) % 1];

  S.fluide = 1;

  S.prise = (toile, {
    degrade, fond = TT.degrades.hex(degrade, 0.8), ombre = null, angle = 24, oeil = [0, 14, 30], but = [0, 0, 0], portee = 16, genre = 'studio',
    cle = { d: [-11, 15, 6], force: 1.98, large: 3 }, ciel = 1.32, reflet = 0.72, ouverture = 0, pose = 0.96, plancher = 0
  }) => {
    if (!S.ouvre()) return null;
    const s = { toile, ctx: toile.getContext('2d', { alpha: false }), n: 0, sale: true, but: new T3.Vector3(...but), oeil: new T3.Vector3(...oeil), ouverture, pose, dx: 0, dy: 0, degrade, teintes: TT.degrades.ciel(degrade) };
    s.scene = new T3.Scene();
    s.cam = new T3.PerspectiveCamera(angle, 1, 1, 600);
    s.scene.environment = reflets(fond, genre);
    s.scene.environmentIntensity = reflet;

    const lampe = (force, carte) => {
      const l = new T3.DirectionalLight('#FFFFFF', force);
      l.castShadow = true;
      l.shadow.mapSize.set(carte, carte);
      Object.assign(l.shadow.camera, { left: -portee, right: portee, top: portee, bottom: -portee, near: 1, far: portee * 6 });
      l.shadow.bias = -0.0004;
      l.shadow.normalBias = portee * 0.0016;
      s.scene.add(l, l.target);
      return l;
    };
    const soleil = lampe(cle.force, 2048);
    const voute = lampe(ciel, 1024);
    const axe = new T3.Vector3(...cle.d).normalize();
    const cote = new T3.Vector3(0, 1, 0).cross(axe).normalize();
    const haut = axe.clone().cross(cote);
    s.centre = new T3.Vector3(...but);

    const sol = new T3.Mesh(new T3.PlaneGeometry(900, 900), new T3.ShadowMaterial({ color: ombre || TT.matieres.fonce(fond, 0.3), opacity: 0.74 }));
    sol.rotation.x = -Math.PI / 2;
    sol.position.y = plancher;
    sol.receiveShadow = true;
    s.scene.add(sol);
    s.sol = sol;

    const eclaire = (n) => {
      const loin = portee * 3;
      const [a, b] = suite(n, 0.7548777, 0.5698403);
      const r = n ? Math.sqrt(a) * cle.large : 0;
      const t = b * G.TAU;
      soleil.position.copy(axe).multiplyScalar(17).addScaledVector(cote, Math.cos(t) * r).addScaledVector(haut, Math.sin(t) * r).normalize().multiplyScalar(loin).add(s.centre);
      soleil.target.position.copy(s.centre);
      /* la voûte : un point du ciel au hasard, plus souvent vers le haut */
      const [c, d] = suite(n, 0.8191725, 0.6710436);
      const y = n ? Math.sqrt(1 - c * 0.94) : 0.96;
      const h = Math.sqrt(1 - y * y);
      const p = d * G.TAU;
      voute.position.set(Math.cos(p) * h, y, Math.sin(p) * h).multiplyScalar(loin).add(s.centre);
      voute.target.position.copy(s.centre);
    };

    /* en mouvement, une machine lente peut réduire l'image ; à l'arrêt, la photo est toujours entière */
    const taille = (vif) => {
      const r = Math.min(window.devicePixelRatio || 1, 1.5) * (vif ? S.fluide : 1);
      const l = Math.max(2, Math.round(toile.clientWidth * r));
      const h = Math.max(2, Math.round(toile.clientHeight * r));
      if (s.l === l && s.h === h) return;
      s.l = l;
      s.h = h;
      toile.width = l;
      toile.height = h;
      s.cam.aspect = l / h;
      if (s.somme) s.somme.dispose();
      s.somme = new T3.WebGLRenderTarget(l, h, { type: T3.HalfFloatType, depthBuffer: false });
      s.sale = true;
      if (s.cadre) s.cadre(l / h);
    };
    s.taille = taille;

    const droite = new T3.Vector3();
    const dessus = new T3.Vector3();
    const place = (n) => {
      s.cam.position.copy(s.oeil);
      s.cam.up.set(0, 1, 0);
      s.cam.lookAt(s.but);
      if (n && s.ouverture) {
        const [a, b] = suite(n, 0.7548777, 0.5698403);
        const r = Math.sqrt(b) * s.ouverture;
        droite.setFromMatrixColumn(s.cam.matrix, 0);
        dessus.setFromMatrixColumn(s.cam.matrix, 1);
        s.cam.position.addScaledVector(droite, Math.cos(a * G.TAU) * r).addScaledVector(dessus, Math.sin(a * G.TAU) * r);
        s.cam.lookAt(s.but);
      }
      const [x, y] = suite(n, 0.7548777, 0.5698403);
      s.cam.setViewOffset(s.l, s.h, (n ? x - 0.5 : 0) - s.dx * s.l, (n ? y - 0.5 : 0) - s.dy * s.h, s.l, s.h);
      s.cam.updateProjectionMatrix();
    };

    /* une pose de plus ; rend vrai tant que la photo n'est pas finie */
    s.photo = (vif = false) => {
      taille(vif);
      if (s.sale) s.n = 0;
      s.sale = false;
      if (s.n >= S.POSES) return false;
      eclaire(s.n);
      place(s.n);
      const f = film(s.l, s.h);
      R.setRenderTarget(f);
      R.setClearColor(0x000000, 0);
      R.clear();
      R.render(s.scene, s.cam);
      ajoute.uniforms.image.value = f.texture;
      ajoute.blendAlpha = 1 / (s.n + 1);
      passe(ajoute, s.somme);
      s.n += 1;
      if (R.domElement.width !== s.l || R.domElement.height !== s.h) R.setSize(s.l, s.h, false);
      tire.uniforms.image.value = s.somme.texture;
      tire.uniforms.ciel.value = s.teintes;
      tire.uniforms.pose.value = s.pose;
      passe(tire, null);
      s.ctx.drawImage(R.domElement, 0, 0);
      return true;
    };

    /* passer d'un ciel à l'autre */
    const de = new Float32Array(TT.degrades.NB * 3);
    const vers = new Float32Array(TT.degrades.NB * 3);
    s.passe = (a, b, q) => {
      TT.degrades.ciel(a, de);
      TT.degrades.ciel(b, vers);
      for (let k = 0; k < de.length; k++) s.teintes[k] = de[k] + (vers[k] - de[k]) * q;
      s.degrade = q < 0.5 ? a : b;
      s.fondu = a + b + Math.round(q * 12);
    };

    /* loin de l'écran, la scène rend sa mémoire ; la dernière photo reste affichée */
    s.jette = () => {
      if (!s.somme) return;
      s.somme.dispose();
      s.somme = null;
      s.l = 0;
      for (const l of [soleil, voute]) {
        if (l.shadow.map) l.shadow.map.dispose();
        l.shadow.map = null;
      }
    };
    S.scenes.push(s);
    return s;
  };

  /* où se trouve le doigt sur les objets */
  const rayon = new T3.Raycaster();
  S.touche = (s, x, y, objets) => {
    s.cam.updateMatrixWorld();
    rayon.setFromCamera(new T3.Vector2(x * 2 - 1, 1 - y * 2), s.cam);
    return rayon.intersectObjects(objets, true)[0] || null;
  };
}
