/* Tutty : le son.
   Autant de notes que de voix. Elles entrent l'une après l'autre et finissent sur un accord.
   Rien n'est enregistré, et rien ne sonne sans un clic. */
{
  const G = TT.geo;
  const V = { joue: false };
  TT.voix = V;

  let ctx = null;
  let sortie = null;
  let fin = 0;

  /* sept notes d'un même accord, du grave à l'aigu ; la première est la voix corail */
  const NOTES = [261.63, 392, 329.63, 196, 523.25, 440, 130.81];

  const prepare = async () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const limite = ctx.createDynamicsCompressor();
      sortie = ctx.createGain();
      sortie.gain.value = 0.32;
      sortie.connect(limite).connect(ctx.destination);
    }
    await ctx.resume();
  };

  /* une voix : une anche douce, un souffle de vibrato, une bouche qui s'ouvre */
  const chante = (f, debut, duree, cote) => {
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const vib = ctx.createOscillator();
    const prof = ctx.createGain();
    const bouche = ctx.createBiquadFilter();
    const g = ctx.createGain();
    const pan = ctx.createStereoPanner();
    o.type = 'sawtooth';
    o2.type = 'triangle';
    o.frequency.value = f;
    o2.frequency.value = f * 1.003;
    vib.frequency.value = 4.6 + cote;
    prof.gain.value = f * 0.006;
    vib.connect(prof);
    prof.connect(o.frequency);
    prof.connect(o2.frequency);
    bouche.type = 'lowpass';
    bouche.Q.value = 2.4;
    bouche.frequency.setValueAtTime(f * 1.2, debut);
    bouche.frequency.linearRampToValueAtTime(f * 3.4, debut + 0.5);
    bouche.frequency.linearRampToValueAtTime(f * 1.4, debut + duree);
    pan.pan.value = cote * 0.7;
    g.gain.setValueAtTime(0, debut);
    g.gain.linearRampToValueAtTime(0.16 / Math.sqrt(f / 260), debut + 0.18);
    g.gain.setValueAtTime(0.16 / Math.sqrt(f / 260), debut + duree - 0.7);
    g.gain.linearRampToValueAtTime(0, debut + duree);
    o.connect(bouche);
    o2.connect(bouche);
    bouche.connect(g).connect(pan).connect(sortie);
    [o, o2, vib].forEach((x) => {
      x.start(debut);
      x.stop(debut + duree + 0.05);
    });
  };

  /* le tambourin : sept cymbalettes, donc sept petits bruits de métal à chaque coup */
  V.secoue = async (coups = 5) => {
    try {
      await prepare();
    } catch (e) {
      return 0;
    }
    if (ctx.state !== 'running') return 0;
    const t0 = ctx.currentTime + 0.03;
    const long = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
    const d = long.getChannelData(0);
    for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.exp(-k / (ctx.sampleRate * 0.05));
    for (let n = 0; n < coups; n++) {
      for (let k = 0; k < 7; k++) {
        const s = ctx.createBufferSource();
        const f = ctx.createBiquadFilter();
        const g = ctx.createGain();
        const p = ctx.createStereoPanner();
        s.buffer = long;
        f.type = 'bandpass';
        f.frequency.value = 5200 + k * 640 + (n % 2) * 260;
        f.Q.value = 9;
        g.gain.value = 0.9 * (1 - (n / coups) * 0.6);
        p.pan.value = Math.cos(TT.eclat.angle(k)) * 0.8;
        s.connect(f).connect(g).connect(p).connect(sortie);
        s.start(t0 + n * 0.17 + k * 0.007);
      }
    }
    return coups * 0.17;
  };

  /* joue n voix ; rend la durée, ou 0 si le navigateur refuse le son */
  V.joueN = async (n) => {
    try {
      await prepare();
    } catch (e) {
      return 0;
    }
    if (ctx.state !== 'running') return 0;
    const t = Math.max(ctx.currentTime + 0.04, 0);
    /* les voix d'avant se taisent */
    sortie.gain.cancelScheduledValues(t);
    if (t < fin) {
      const vieille = sortie;
      vieille.gain.setTargetAtTime(0, t, 0.05);
      sortie = ctx.createGain();
      sortie.gain.value = 0.32;
      sortie.connect(ctx.destination);
    }
    const duree = 1.6 + n * 0.22;
    for (let k = 0; k < n; k++) {
      const a = TT.eclat.angle(TT.ensembles.ORDRE[k]);
      chante(NOTES[k], t + k * 0.16, duree - k * 0.16 + 0.6, G.borne(Math.cos(a), -1, 1));
    }
    fin = t + duree + 0.6;
    return duree + 0.6;
  };
}
