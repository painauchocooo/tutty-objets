/* Tutty : la régie.
   La caméra sur son manège, les valeurs qui glissent, les choses qui se balancent. */
{
  const G = TT.geo;
  const Q = {};
  TT.regie = Q;
  TT.scenes = {};

  /* la caméra glisse vers sa consigne, et s'arrête vraiment : la photo peut alors se développer */
  Q.manege = (s, { tour = 0, haut = 0.6, loin = 40, bornes = [0.12, 1.45], etroit = 1.32, cadre = [0.18, 0.02], serre = [0, 0.15] }) => {
    const vise = { tour, haut, loin, but: s.but.clone() };
    const vrai = { tour, haut, loin };
    let facteur = 1;
    s.cadre = (a) => {
      facteur = Math.max(1, etroit / a);
      [s.dx, s.dy] = a > 1.05 ? cadre : serre;
      s.neuf = true;
    };
    return {
      vise,
      vrai,
      pousse(dx, dy) {
        vise.tour -= dx * 0.0065;
        vise.haut = G.borne(vise.haut + dy * 0.005, ...bornes);
      },
      avance(dt, calme) {
        const k = calme ? 1 : 1 - Math.exp(-dt * 4.2);
        const ecart = Math.abs(vise.tour - vrai.tour) + Math.abs(vise.haut - vrai.haut) + Math.abs(vise.loin - vrai.loin) / 40 + s.but.distanceTo(vise.but) / 40;
        const bouge = ecart > 0.0006 || s.neuf;
        s.neuf = false;
        if (bouge) {
          vrai.tour += (vise.tour - vrai.tour) * k;
          vrai.haut += (vise.haut - vrai.haut) * k;
          vrai.loin += (vise.loin - vrai.loin) * k;
          s.but.lerp(vise.but, k);
        }
        const l = vrai.loin * facteur;
        s.oeil.set(Math.sin(vrai.tour) * Math.cos(vrai.haut) * l, Math.sin(vrai.haut) * l, Math.cos(vrai.tour) * Math.cos(vrai.haut) * l).add(s.but);
        return bouge;
      }
    };
  };

  /* une valeur qui rejoint sa cible en un temps donné */
  Q.glisse = (x, duree = 1) => ({
    x,
    cible: x,
    avance(dt, calme) {
      if (this.x === this.cible) return false;
      const pas = calme ? 9 : dt / duree;
      this.x = this.x < this.cible ? Math.min(this.cible, this.x + pas) : Math.max(this.cible, this.x - pas);
      return true;
    }
  });

  /* un fil de torsion : on le pousse, il va, il revient, il se calme */
  Q.balance = (repos = 0, raideur = 3, frein = 0.55) => ({
    x: repos,
    v: 0,
    pousse(v) { this.v += v; },
    avance(dt) {
      if (!this.v && this.x === repos) return false;
      this.v += (-(this.x - repos) * raideur - this.v * frein) * dt;
      this.x += this.v * dt;
      if (Math.abs(this.v) < 0.012 && Math.abs(this.x - repos) < 0.006) {
        this.v = 0;
        this.x = repos;
      }
      return true;
    }
  });

  /* un geste qui se joue une fois : rend le temps écoulé, ou -1 au repos */
  Q.coup = (duree) => ({
    t: -1,
    part() { this.t = 0; },
    avance(dt, calme) {
      if (this.t < 0) return false;
      this.t += dt;
      if (calme || this.t > duree) this.t = -1;
      return true;
    }
  });
}
