/* Tutty : la page.
   Écrit les vues depuis le catalogue, monte les volumes à l'approche, donne la main, garde les préférés. */
{
  const G = TT.geo;
  const C = TT.couleurs;
  const D = TT.degrades;
  const E = TT.eclat;
  const N = TT.ensembles;
  const S = TT.studio;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heure = () => performance.now() / 1000;
  const scenes = {};
  let remue = -9;
  const touche = {};
  const etats = {};
  const objets = TT.catalogue.flatMap((c) => c.objets);
  const fiche = Object.fromEntries(objets.map((o) => [o.id, o]));

  /* le ciel de chaque vue : la même couleur sous le volume et derrière le texte */
  const CIEL = { seuil: 'veille', paire: 'maree', appli: 'seuil', choeur: 'joue', lever: 'veille', mobile: 'soir', etui: 'braise', boite: 'midi', livret: 'maree', orange: 'aube', crescendo: 'braise', tambourin: 'fete', eventail: 'seuil', disque: 'soir', colis: 'joue', rayon: 'veille', bancs: 'clairiere' };

  /* ---------- les vues ---------- */

  const vue = (o) => `
    <article class="vue${o.plein ? ' plein' : ''}${o.haut ? ' haut' : ''}" id="v-${o.id}" data-scene="${o.id}" style="background:${D.css(CIEL[o.id])}">
      <canvas aria-label="${o.alt}"></canvas>
      <div class="mots">
        <h3>${o.n ? `<span>${o.n}</span> ` : ''}${o.nom}</h3>
        <p>${o.dit}</p>
        ${o.id === 'boite' ? '<div id="jours" class="vif" role="group" aria-label="Ouvrir un jour"></div><p id="du-jour" class="vif" role="status">Choisis un jour.</p>' : ''}
        ${o.id === 'etui' ? '<div id="piles" class="vif" role="group" aria-label="Niveau de charge"></div>' : ''}
      </div>
      <div class="actions">
        <button type="button" class="geste vif"${o.coup ? '' : ' aria-pressed="false"'}>${o.coup || o.non}</button>
        ${o.n ? `<button type="button" class="garde" aria-pressed="false">Garder</button>` : ''}
        <button type="button" class="loupe vif">Agrandir</button>
        <button type="button" class="avant" aria-label="Objet précédent">Précédent</button>
        <button type="button" class="apres" aria-label="Objet suivant">Suivant</button>
      </div>
    </article>`;
  $('#catalogue').innerHTML = TT.catalogue.map((c) => {
    const deg = CIEL[c.objets[0].id];
    const haut = D.hex(deg, 0);
    return `<section id="${c.id}" class="famille"><header style="background:${haut};color:${D.encre(deg, 0)}"><h2>${c.nom}</h2><p>${c.dit}</p></header>${c.objets.map(vue).join('')}</section>`;
  }).join('');
  $('#menu').innerHTML = TT.catalogue.map((c) => `<a href="#${c.id}">${c.nom}</a>`).join('');

  /* ---------- l'encre : nuit ou blanc, selon le dégradé qui passe derrière chaque texte ---------- */

  const encre = (boite) => {
    const z = scenes[boite.dataset.scene];
    const deg = z && !boite.classList.contains('fixe') ? z.s.degrade : CIEL[boite.dataset.scene];
    const vif = z && z.s.fondu && !boite.classList.contains('fixe');
    const b = boite.getBoundingClientRect();
    if (!b.height) return;
    $$('h1, h3, p, button, nav a', boite).forEach((x) => {
      const r = x.getBoundingClientRect();
      const [t0, t1] = [G.borne((r.top - b.top) / b.height), G.borne((r.bottom - b.top) / b.height)];
      const c = vif ? D.encreDuCiel(z.s.teintes, t0, t1) : D.encre(deg, t0, t1);
      x.style.setProperty('--encre', c);
      x.style.setProperty('--sur', c === C.nuit ? C.blanc : C.nuit);
    });
    boite.dataset.ciel = deg;
    if (z) z.fondu = z.s.fondu;
  };
  $('#haut').style.background = D.css(CIEL.seuil);
  const encres = () => $$('[data-scene]').forEach(encre);

  /* ---------- la gamme : huit états, huit ciels ---------- */

  $('#gamme').innerHTML = N.liste.map((f, k) => `<button type="button" data-n="${k}" style="background:${D.css(f.deg)};color:${D.encre(f.deg, 0.02, 0.12)}"><b>${f.nom}</b><svg viewBox="-108 -108 216 216" aria-hidden="true">${N.svg(k, f.a, f.b)}</svg><small style="color:${D.encre(f.deg, 0.86, 0.96)}">${f.lieu}</small></button>`).join('');
  const parle = {};
  $('#gamme').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const n = +b.dataset.n;
    if (!n) return;
    TT.voix.joueN(n);
    parle[n] = heure();
  });
  const dessine = (t) => {
    for (const n in parle) {
      const age = t - parle[n];
      const vit = calme ? 0 : G.borne(2.4 - age);
      const g = E.parle(0.7, 0.4, t);
      const chemins = $$(`#gamme [data-n="${n}"] path`);
      N.formes(N.presences(+n), { geste: (i) => ({ long: g(i).long * vit, loin: g(i).loin * vit }) }).forEach((d, i) => chemins[i].setAttribute('d', d));
      if (!vit) delete parle[n];
    }
  };

  /* ---------- les gestes ---------- */

  const fait = (id, demande) => {
    const z = scenes[id];
    const o = fiche[id];
    if (!z || !o) return;
    if (o.coup) {
      z.geste(true, heure());
      return;
    }
    etats[id] = demande ?? !etats[id];
    z.geste(etats[id], heure());
    const b = $(`#v-${id} .geste`);
    b.setAttribute('aria-pressed', etats[id]);
    b.textContent = etats[id] ? o.oui : o.non;
    if (id === 'boite') ditJour(etats[id] ? 'tout' : 0);
  };
  const sonne = (id) => {
    const o = fiche[id];
    if (!o.son || (!o.coup && !etats[id])) return;
    if (o.son === 'secoue') TT.voix.secoue(10);
    else TT.voix.joueN(o.son);
  };
  const main = (id) => {
    touche[id] = true;
    fait(id);
    sonne(id);
  };

  /* la boîte, jour par jour */
  const jours = $('#jours');
  jours.innerHTML = N.liste.slice(1).map((f, k) => `<button type="button" id="jour-${k + 1}" data-jour="${k + 1}" aria-pressed="false" aria-label="Jour ${k + 1}, ${f.nom}">${k + 1}</button>`).join('');
  const ditJour = (n) => {
    $$('button', jours).forEach((b) => b.setAttribute('aria-pressed', b.dataset.jour === String(n)));
    const f = N.liste[n];
    $('#du-jour').textContent = n === 'tout' ? 'Sept jours, sept objets. L’étui est au milieu.' : n ? `Jour ${n}, ${f.nom.toLowerCase()}. ${f.lieu}. Dans la case : ${f.objet.toLowerCase()}.` : 'Choisis un jour.';
  };
  jours.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !scenes.boite) return;
    touche.boite = true;
    etats.boite = true;
    scenes.boite.montre(+b.dataset.jour);
    $('#v-boite .geste').textContent = fiche.boite.oui;
    $('#v-boite .geste').setAttribute('aria-pressed', true);
    ditJour(+b.dataset.jour);
  });

  /* l'étui, septième par septième */
  const piles = $('#piles');
  piles.innerHTML = Array.from({ length: 7 }, (_, k) => `<button type="button" id="pile-${k + 1}" data-n="${k + 1}" aria-pressed="${k === 6}" aria-label="${k + 1} sur 7">${k + 1}</button>`).join('');
  piles.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !scenes.etui) return;
    touche.etui = true;
    fait('etui', false);
    scenes.etui.charge(+b.dataset.n);
    $$('button', piles).forEach((x) => x.setAttribute('aria-pressed', x === b));
  });

  /* ---------- garder ses préférés ---------- */

  let gardes = new Set();
  try {
    gardes = new Set(JSON.parse(localStorage.getItem('tutty-eclat') || '[]').filter((id) => fiche[id]));
  } catch (e) { /* le navigateur refuse : la liste vit le temps de la visite */ }
  const bilan = () => {
    objets.filter((o) => o.n).forEach((o) => {
      const b = $(`#v-${o.id} .garde`);
      const g = gardes.has(o.id);
      b.setAttribute('aria-pressed', g);
      b.textContent = g ? 'Gardé' : 'Garder';
      $(`#v-${o.id}`).classList.toggle('garde-oui', g);
    });
    $('#nb').textContent = gardes.size;
    $('#mes').hidden = !gardes.size && !document.body.classList.contains('choix');
  };
  const choix = (o) => {
    document.body.classList.toggle('choix', o);
    $('#mes').setAttribute('aria-pressed', o);
    $('#mes-mot').textContent = o ? 'Tout revoir' : 'Mes préférés';
    $('#liste').hidden = !o;
    $('#dit').textContent = o && !gardes.size ? 'Rien de gardé pour l’instant.' : '';
    if (o) $('#catalogue').scrollIntoView();
    bilan();
    requestAnimationFrame(encres);
  };
  $('#mes').addEventListener('click', () => choix(!document.body.classList.contains('choix')));
  $('#liste').addEventListener('click', async () => {
    const texte = objets.filter((o) => gardes.has(o.id)).map((o) => `${o.n}. ${o.nom}`).join('\n');
    try {
      await navigator.clipboard.writeText(texte);
      $('#dit').textContent = 'La liste est copiée.';
    } catch (e) {
      $('#dit').textContent = texte.replaceAll('\n', ', ');
    }
  });

  /* ---------- en grand ---------- */

  let grand = null;
  const suite = () => $$('.vue').filter((v) => getComputedStyle(v).display !== 'none' || v === grand);
  const montreGrand = (v) => {
    if (grand) {
      grand.classList.remove('grand');
      $('.loupe', grand).textContent = 'Agrandir';
    }
    const avant = grand;
    grand = v;
    document.documentElement.classList.toggle('fige', !!v);
    if (v) {
      v.classList.add('grand');
      monte(v);
      $('.loupe', v).textContent = 'Fermer';
      $('.loupe', v).focus({ preventScroll: true });
      encre(v);
    } else if (avant) {
      avant.scrollIntoView({ block: 'center' });
      $('.loupe', avant).focus({ preventScroll: true });
      encre(avant);
    }
  };
  const pas = (d) => {
    const l = suite();
    montreGrand(l[(l.indexOf(grand) + d + l.length) % l.length]);
  };
  addEventListener('keydown', (e) => {
    if (!grand) return;
    if (e.key === 'Escape') montreGrand(null);
    if (e.key === 'ArrowRight') pas(1);
    if (e.key === 'ArrowLeft') pas(-1);
  });

  $('#catalogue').addEventListener('click', (e) => {
    const b = e.target.closest('.actions button');
    if (!b) return;
    const v = b.closest('.vue');
    const id = v.dataset.scene;
    if (b.classList.contains('geste')) main(id);
    if (b.classList.contains('garde')) {
      if (!gardes.delete(id)) gardes.add(id);
      try {
        localStorage.setItem('tutty-eclat', JSON.stringify([...gardes]));
      } catch (x) { /* rien à faire */ }
      bilan();
    }
    if (b.classList.contains('loupe')) montreGrand(grand === v ? null : v);
    if (b.classList.contains('avant')) pas(-1);
    if (b.classList.contains('apres')) pas(1);
  });

  /* ---------- la main sur les volumes ---------- */

  const prise = (toile, nom) => {
    let tient = null;
    toile.addEventListener('pointerdown', (e) => {
      tient = { x: e.clientX, y: e.clientY, bouge: 0 };
      toile.setPointerCapture(e.pointerId);
    });
    toile.addEventListener('pointermove', (e) => {
      if (nom === 'seuil' && e.pointerType === 'mouse' && !tient) {
        const b = toile.getBoundingClientRect();
        touche.seuil = true;
        scenes.seuil.vers(((e.clientX - b.left) / b.width) * 8.4 - 0.7);
      }
      if (!tient) return;
      const [dx, dy] = [e.clientX - tient.x, e.clientY - tient.y];
      tient.bouge += Math.abs(dx) + Math.abs(dy);
      scenes[nom].m.pousse(dx, e.pointerType === 'touch' ? 0 : dy);
      [tient.x, tient.y] = [e.clientX, e.clientY];
    });
    toile.addEventListener('pointerup', (e) => {
      const tape = tient && tient.bouge < 6;
      tient = null;
      if (!tape || nom === 'seuil') return;
      const b = toile.getBoundingClientRect();
      if (nom === 'appli') {
        touche.appli = true;
        scenes.appli.touche((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, heure());
      } else main(nom);
    });
    toile.addEventListener('pointercancel', () => { tient = null; });
  };

  const curseur = $('#voix');
  curseur.addEventListener('input', () => {
    touche.seuil = true;
    if (scenes.seuil) scenes.seuil.vers(+curseur.value);
  });

  /* ---------- monter les scènes ---------- */

  const vus = new Set();
  const oeil = new IntersectionObserver((l) => l.forEach((e) => {
    const z = scenes[e.target.closest('[data-scene]').dataset.scene];
    if (e.isIntersecting) vus.add(e.target);
    else {
      vus.delete(e.target);
      if (z) z.s.jette();
    }
  }), { rootMargin: '-7% 0px' });

  /* pas de volume possible : on montre la photo */
  const secours = (boite, nom) => {
    const toile = $('canvas', boite);
    const i = new Image();
    i.src = `img/${nom}.jpg`;
    i.alt = toile.getAttribute('aria-label') || '';
    toile.replaceWith(i);
    /* la photo montre la fin du geste : le ciel suit */
    CIEL[nom] = { seuil: 'braise', lever: 'fete' }[nom] || CIEL[nom];
    boite.style.background = D.css(CIEL[nom]);
    boite.classList.add('fixe');
    encre(boite);
  };

  const monte = (boite) => {
    const nom = boite.dataset.scene;
    if (scenes[nom] || boite.classList.contains('fixe')) return;
    const toile = $('canvas', boite);
    let z = null;
    const depart = performance.now();
    try {
      z = TT.scenes[nom](toile);
    } catch (e) {
      console.warn(nom, e);
    }
    if (!z) {
      secours(boite, nom);
      return;
    }
    scenes[nom] = z;
    /* la carte graphique prépare ses programmes à côté, sans figer la page */
    const pret = () => { z.pret = true; };
    if (S.R.compileAsync) {
      S.R.compileAsync(z.s.scene, z.s.cam).then(pret, pret);
      setTimeout(pret, 5000);
    } else pret();
    z.montage = Math.round(performance.now() - depart);
    prise(toile, nom);
    oeil.observe(toile);
    encre(boite);
    /* la première fois, l'objet montre son geste tout seul, sans bruit */
    const arrive = new IntersectionObserver((l) => {
      if (!l[0].isIntersecting) return;
      arrive.disconnect();
      let essais = 0;
      const demo = () => {
        if (touche[nom]) return;
        /* chacun son tour : on attend que le voisin ait fini son geste */
        if (heure() - remue < 0.4 && essais < 14) {
          essais += 1;
          setTimeout(demo, 450);
          return;
        }
        remue = heure();
        if (nom === 'seuil') {
          z.vers(7);
          curseur.value = 7;
        } else if (nom !== 'paire') fait(nom, true);
      };
      setTimeout(demo, calme ? 0 : { bancs: 2900, seuil: 900 }[nom] || 750);
    }, { threshold: 0.5 });
    arrive.observe(toile);
  };

  const repos = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  const avance = () => {
    const b = $$('[data-scene]').find((x) => !scenes[x.dataset.scene] && !x.classList.contains('fixe'));
    if (!b) return;
    monte(b);
    setTimeout(() => repos(avance), 700);
  };

  /* ---------- la boucle ---------- */

  let avant = 0;
  let lents = 0;
  let tour = 0;
  const boucle = (ms) => {
    requestAnimationFrame(boucle);
    const t = ms / 1000;
    const dt = Math.min(0.05, t - avant || 0.016);
    const reel = t - avant;
    avant = t;
    dessine(t);
    const poses = [];
    const vifs = [];
    for (const nom in scenes) {
      const z = scenes[nom];
      const boite = z.s.toile.parentNode;
      if (!z.pret) continue;
      if (grand ? boite !== grand : !vus.has(z.s.toile)) continue;
      if (z.anime(t, dt, calme)) {
        z.s.sale = true;
        vifs.push(z);
      } else poses.push(z);
      if (boite.dataset.ciel !== z.s.degrade || z.fondu !== z.s.fondu) encre(boite);
      /* le volume apparaît une fois sa première image faite */
      if (z.s.n && !boite.classList.contains('prete')) boite.classList.add('prete');
    }
    /* ce qui bouge passe d'abord ; si la machine peine, un seul objet par image. Les photos se développent ensuite */
    const anime = vifs.length > 0;
    const peine = reel > 0.024;
    if (anime) remue = t;
    vifs.forEach((z, k) => { if (!peine || k === tour % vifs.length) z.s.photo(true); });
    if (anime && !poses.length) tour += 1;
    if (poses.length && !(anime && peine && tour++ % 3)) {
      const nb = anime || peine ? 1 : 2;
      for (let k = 0, f = 0; k < poses.length && f < nb; k++) {
        if (poses[(tour + k) % poses.length].s.photo()) f += 1;
      }
      tour += 1;
    }
    if (anime && reel > 0.045 && reel < 0.4) lents += 1;
    else if (lents > 0) lents -= 0.25;
    if (lents > 24 && S.fluide > 0.6) {
      S.fluide *= 0.8;
      lents = 0;
    }
  };

  bilan();
  encres();
  let large = 0;
  new ResizeObserver(() => {
    if (Math.abs(large - innerWidth) < 2) return;
    large = innerWidth;
    encres();
  }).observe(document.body);

  /* les textures se servent de la police : on l'attend, mais pas trop */
  const police = Promise.all(['600', '700'].map((g) => document.fonts.load(`${g} 40px "Inter Tight"`)));
  Promise.race([police, new Promise((r) => setTimeout(r, 2500))]).catch(() => {}).then(() => {
    encres();
    setTimeout(() => repos(avance), 6000);
    const approche = new IntersectionObserver((l) => l.forEach((e) => {
      if (!e.isIntersecting) return;
      approche.unobserve(e.target);
      monte(e.target);
    }), { rootMargin: '60% 0px' });
    $$('[data-scene]').forEach((b) => approche.observe(b));
    requestAnimationFrame(boucle);
  });
  TT.page = { scenes, etats, fait, main, montreGrand, gardes, CIEL };
}
