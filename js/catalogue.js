/* Tutty : le catalogue.
   Ce que chaque objet raconte, son geste, sa taille sur la page. */
{
  TT.catalogue = [
    {
      id: 'appareil',
      nom: 'L’appareil',
      dit: 'Nuit pour se faire oublier, ou en dégradé pour se montrer. Pervenche à gauche, corail à droite.',
      objets: [
        { id: 'paire', nom: 'La paire', dit: 'Le grave en bas, l’aigu en haut : le dégradé suit le son. Le logo tient sur la joue de l’appareil.', oui: 'Voir la face', non: 'Voir le dos', alt: 'Les deux appareils auditifs, debout, en dégradé' },
        { id: 'appli', nom: 'L’application', dit: 'Combien de voix autour de toi ? Le fond se réchauffe à chaque personne qui arrive. Touche l’écran, il marche.', coup: 'Une voix de plus', alt: 'L’application dans un téléphone : touche l’écran pour t’en servir' }
      ]
    },
    {
      id: 'poser',
      nom: 'Poser',
      dit: 'Des objets qu’on laisse dehors, sur la table ou au mur. On n’a rien à cacher.',
      objets: [
        { id: 'choeur', n: 1, plein: true, nom: 'Le chœur', dit: 'Un V et une tête, c’est quelqu’un. Sept chanteurs en bois, du plus calme au plus vif. La nuit, les appareils dorment au milieu, à ta place.', coup: 'Les faire chanter', son: 7, alt: 'Sept figurines en forme de V, bras levés, autour d’une coupelle où dorment les appareils' },
        { id: 'lever', n: 2, nom: 'Le lever', dit: 'La nuit, on enlève ses appareils. Alors ce réveil ne sonne pas : il se lève.', oui: 'Revenir à la nuit', non: 'Faire lever le jour', alt: 'Une lampe-réveil ronde dont les sept V s’allument' },
        { id: 'mobile', n: 3, nom: 'Le mobile', dit: 'Sept V en équilibre. Quelqu’un entre, l’air bouge, et tu le vois avant de l’entendre.', coup: 'Entrer dans la pièce', alt: 'Un mobile suspendu de sept V' },
        { id: 'etui', n: 4, plein: true, nom: 'L’étui', dit: 'Chaque V allumé vaut un septième de batterie. Un creux au centre guide le pouce, sans regarder.', oui: 'Refermer l’étui', non: 'Ouvrir l’étui', alt: 'L’étui de charge rond et les deux appareils' }
      ]
    },
    {
      id: 'ouvrir',
      nom: 'Ouvrir',
      dit: 'Fermés, ils sont couleur de nuit. C’est le geste qui fait sortir la couleur.',
      objets: [
        { id: 'boite', n: 5, plein: true, nom: 'La boîte des sept jours', dit: 'Le logo est le plan de coupe. On ouvre un volet par jour, et chaque volet est un peu plus chaud que la veille.', oui: 'Tout refermer', non: 'Tout ouvrir', alt: 'La boîte à sept volets, que l’on ouvre jour après jour' },
        { id: 'livret', n: 6, plein: true, haut: true, nom: 'Le livret', dit: 'La bande qui ferme la boîte se déplie en sept pages : un jour, un lieu, une couleur.', oui: 'Remettre autour de la boîte', non: 'Déplier le livret', alt: 'Le livret de sept pages, en couronne puis déplié' },
        { id: 'orange', n: 7, nom: 'L’orange', dit: 'Elle s’épluche en sept. Une orange, c’est fait pour être partagé : tutti, c’est pareil.', oui: 'Refermer l’orange', non: 'Éplucher', alt: 'Une boule qui s’ouvre en sept quartiers, les appareils au centre' },
        { id: 'crescendo', n: 8, nom: 'Le crescendo', dit: 'Une boîte plate. On tire au milieu et elle monte, marche après marche, comme une voix qui revient.', oui: 'Tout redescendre', non: 'Tirer vers le haut', alt: 'Une boîte à sept marches qui se déploie en hauteur' }
      ]
    },
    {
      id: 'jouer',
      nom: 'Jouer',
      dit: 'Une boîte vide finit à la poubelle. Celles-là, on les garde pour s’en servir.',
      objets: [
        { id: 'tambourin', n: 9, nom: 'Le tambourin', dit: 'Le couvercle est une peau, et le bord porte sept cymbalettes. Une fois vide, la boîte est un instrument.', coup: 'Secouer', son: 'secoue', alt: 'Une boîte ronde en forme de tambourin avec sept paires de cymbalettes' },
        { id: 'eventail', n: 10, nom: 'L’éventail', dit: 'Sept façons de bien me parler. Fermé, c’est un V dans la poche. Ouvert, c’est le logo.', oui: 'Replier', non: 'Ouvrir l’éventail', alt: 'Un éventail de sept lames en V qui forme le logo' },
        { id: 'disque', n: 11, plein: true, nom: 'Sept sons à réentendre', dit: 'L’édition avec Spotify. La pluie sur une vitre, une clé dans la serrure, un rire dans la pièce d’à côté, ton prénom. « Les petits bruits qui font nos grands liens. »', oui: 'Ranger le disque', non: 'Sortir le disque', son: 7, alt: 'Un 45 tours et sa pochette trouée' }
      ]
    },
    {
      id: 'offrir',
      nom: 'Offrir',
      dit: 'Quand il y en a beaucoup : un cadeau, un magasin, une place.',
      objets: [
        { id: 'colis', n: 12, nom: 'Le colis', dit: 'Le nœud a sept boucles, aux sept places du logo. La boucle citron, c’est toi qui offres.', oui: 'Refermer', non: 'Ouvrir le colis', alt: 'Un paquet cadeau dont le nœud a sept boucles' },
        { id: 'rayon', n: 13, nom: 'Le rayon', dit: 'La couleur chauffe de boîte en boîte. La première place est vide : c’est le silence.', coup: 'Passer la main', son: 4, alt: 'Une étagère de magasin avec sept boîtes et une place vide' },
        { id: 'bancs', n: 14, plein: true, nom: 'Les bancs', dit: 'Deux assises tournées l’une vers l’autre, pour voir le visage de qui parle. Vus du ciel, les sept bancs font le logo.', oui: 'Revenir au sol', non: 'Voir du ciel', alt: 'Sept bancs en V qui forment le logo, à côté d’une affiche' }
      ]
    }
  ];
}
