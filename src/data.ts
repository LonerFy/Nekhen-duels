import type { CarteDef, Pnj, PnjId, Zone } from './types';

export const PV_DEPART = 4000;
export const ZONES_TERRAIN = 3;
export const DEPART = { zone: 'cour' as const, x: 3, y: 12 };

export const CARTES: Record<string, CarteDef> = {
  gardien:   { kind: 'monstre', n: 'Gardien de Sable', atk: 1400, def: 1200, lvl: 4, art: '𓋹' },
  scarabee:  { kind: 'monstre', n: "Scarabée d'Obsidienne", atk: 1600, def: 1000, lvl: 4, art: '🪲' },
  pretresse: { kind: 'monstre', n: 'Prêtresse du Nil', atk: 1200, def: 1600, lvl: 4, art: '𓁐' },
  chacal:    { kind: 'monstre', n: 'Chacal Sentinelle', atk: 1800, def: 900, lvl: 4, art: '🐕' },
  colosse:   { kind: 'monstre', n: 'Colosse de Grès', atk: 1000, def: 2000, lvl: 4, art: '𓉔' },
  faucon:    { kind: 'monstre', n: 'Faucon de Lumière', atk: 1500, def: 1300, lvl: 4, art: '𓅃' },
  serpent:   { kind: 'monstre', n: "Serpent d'Ombre", atk: 1900, def: 600, lvl: 4, art: '🐍' },
  crocodile: { kind: 'monstre', n: 'Crocodile du Bassin', atk: 1700, def: 1500, lvl: 4, art: '🐊' },
  tisseuse:  { kind: 'monstre', n: "Tisseuse d'Ombres", atk: 1300, def: 1900, lvl: 4, art: '𓆗' },
  ibis:      { kind: 'monstre', n: 'Ibis Archiviste', atk: 1100, def: 1800, lvl: 4, art: '𓅞' },
  sphinx:    { kind: 'monstre', n: 'Sphinx Oublié', atk: 2400, def: 1800, lvl: 6, art: '𓀭' },
  sobek:     { kind: 'monstre', n: 'Avatar de Sobek', atk: 2500, def: 2100, lvl: 6, art: '𓆋' },
  dragon:    { kind: 'monstre', n: 'Dragon des Dunes', atk: 2600, def: 2000, lvl: 7, art: '🐉' },
  golem:     { kind: 'monstre', n: 'Golem des Tombes', atk: 2200, def: 2400, lvl: 7, art: '🗿' },
  vent:    { kind: 'magie', n: 'Vent du Désert', magie: 'detruire', txt: 'Détruit le monstre adverse le plus faible.', art: '🌪' },
  effacer: { kind: 'magie', n: 'Nom Effacé', magie: 'detruire', txt: 'Détruit le monstre adverse le plus faible.', art: '𓂻' },
  elixir:  { kind: 'magie', n: 'Élixir du Scribe', magie: 'soin', txt: 'Rends 1000 points de vie (max 4000).', art: '🏺' },
  crue:    { kind: 'magie', n: 'Crue Sacrée', magie: 'soin', txt: 'Rends 1000 points de vie (max 4000).', art: '𓈗' },
  lame:    { kind: 'magie', n: "Lame d'Ambre", magie: 'boost', txt: '+700 ATK à un de tes monstres en attaque.', art: '🗡' },
  appel:   { kind: 'magie', n: 'Appel des Sables', magie: 'pioche', txt: 'Pioche 2 cartes.', art: '📜' },
  eclipse: { kind: 'magie', n: 'Éclipse Rouge', magie: 'brulure', txt: '800 dégâts directs.', art: '🌑' }
};

export const DECK_JOUEUR = [
  'gardien', 'scarabee', 'pretresse', 'chacal', 'colosse', 'faucon', 'serpent', 'sphinx', 'dragon',
  'gardien', 'scarabee', 'chacal', 'vent', 'elixir', 'lame', 'appel', 'eclipse', 'faucon', 'colosse', 'serpent'
];

/* ══════════════ L'HISTOIRE ══════════════
   Il y a mille ans, un duelliste a défié la Porte des Millénaires et perdu :
   la Porte a gardé son nom et l'a fait gardien — Néferhor. Rekhet, son apprenti,
   a vendu la clé pour rouvrir Nekhen. Isâ inscrit chaque nom ; Meret, son ancienne
   amie, les efface. Anhur protège sa sœur Isâ. Sobekhet garde l'eau qui se souvient.
   Toi, tu as reçu une carte vierge gravée de ton nom : celui de Néferhor, écrit à l'envers. */

export const PROLOGUE = [
  "Une carte est arrivée sous ta porte. Vierge, sauf un nom gravé en hiéroglyphes : le tien.",
  "Chaque nuit, elle chauffait un peu plus. Elle t'a guidé jusqu'au désert, puis jusqu'aux marches d'une cité que le sable venait de recracher.",
  "Nekhen. La cité engloutie. Ceux qui l'habitent encore ne se battent qu'avec des cartes."
];

export const DUELLISTES: PnjId[] = ['isa', 'anhur', 'rekhet', 'sobekhet', 'meret'];

export const PNJ: Pnj[] = [
  /* ── COUR DES OFFRANDES ── */
  { id: 'khai', zone: 'cour', x: 4, y: 7, nom: 'Khaï, enfant des quais', art: '𓀔', pv: 0, niveau: 1, deck: [], duel: false,
    avant: [], apres: [],
    etapes: [
      [0, ["Toi aussi tu as une carte qui brûle ? Montre… Ah. Elle porte ton nom.",
        "Ici, personne ne se tape dessus. On se duelle. Celle qui écrit, là-bas, c'est Isâ. Commence par elle : sans son registre, son frère ne te laissera jamais passer le pont."]],
      [1, ["Isâ t'a inscrit ! Le pont est à l'est. Anhur, son frère, le garde.",
        "Il est gentil, en vrai. Mais il le cache très bien."]],
      [2, ["Tu as senti ? Chaque fois qu'un gardien perd, la cité respire. Le sable recule.",
        "De l'autre côté du fleuve, il y a le Bassin et la Nécropole. Moi je n'y vais pas. Les noms y disparaissent."]],
      [4, ["Les gens chuchotent. Ils disent que ta carte ressemble à celle du gardien de la Porte.",
        "Tu crois que c'est vrai ?"]],
      [5, ["La Porte t'attend au fond de la Nécropole. Reviens, d'accord ? Promis ?"]],
      [6, ["Tu es revenu. Le sable ne bouge plus. Je crois que la cité dort, maintenant."]]
    ] },
  { id: 'isa', zone: 'cour', x: 6, y: 9, nom: 'Isâ, la scribe', art: '𓁐', pv: 4000, niveau: 1, recompense: 'elixir',
    deck: ['pretresse', 'colosse', 'faucon', 'gardien', 'elixir', 'appel', 'pretresse', 'ibis', 'gardien', 'colosse', 'lame', 'scarabee', 'faucon', 'ibis', 'pretresse', 'chacal'],
    avant: ["Tu marches sur des dalles que personne n'a foulées depuis mille ans.",
      "Je note tout ce qui entre ici. Nom, peur, et carte préférée.",
      "Ton nom… il est déjà dans mon registre. Page une. Écrit de ma main, avec une encre qui a mille ans.",
      "Je n'aime pas ce que je ne comprends pas. Duel."],
    apres: ["Ton jeu est sale mais rapide. Je l'écris comme ça.",
      "Je t'inscris comme vivant. Montre ce sceau à mon frère, Anhur, sur le pont à l'est. Sinon il ne bougera pas.",
      "Et si tu croises Meret dans la Nécropole… ne lui donne pas ton nom. Elle les efface. Elle était mon amie."] },

  /* ── MARCHÉ DES OMBRES & PONT ── */
  { id: 'anhur', zone: 'marche', x: 11, y: 7, apresPos: { x: 17, y: 6 }, nom: 'Anhur, la sentinelle', art: '𓅃', pv: 4000, niveau: 1, recompense: 'sphinx',
    deck: ['chacal', 'serpent', 'scarabee', 'sphinx', 'vent', 'gardien', 'pretresse', 'gardien', 'eclipse', 'scarabee', 'lame', 'faucon', 'chacal', 'colosse', 'faucon', 'appel'],
    verrou: { requis: ['isa'], lignes: ["Pas de sceau, pas de pont.", "Va voir ma sœur. Elle décide qui existe ici."] },
    reactions: { rekhet: ["Le marchand a perdu contre toi ? Bien. Il le méritait depuis mille ans."] },
    avant: ["Isâ t'a inscrit. Ça veut dire que tu existes. Ça ne veut pas dire que tu passes.",
      "Le pont est à moi.", "Attaque, ou recule. Choisis."],
    apres: ["Passe. Le pont ne te doit plus rien.",
      "Écoute. Le marchand, Rekhet, ment sur tout sauf sur une chose : c'est lui qui a ouvert la cité.",
      "Et protège ma sœur, si un jour la Porte se rouvre. C'est tout ce que je demande."] },
  { id: 'rekhet', zone: 'marche', x: 3, y: 2, nom: 'Rekhet, le marchand', art: '🏺', pv: 4000, niveau: 2, recompense: 'golem',
    deck: ['scarabee', 'golem', 'colosse', 'elixir', 'appel', 'sphinx', 'gardien', 'vent', 'pretresse', 'serpent', 'eclipse', 'chacal', 'colosse', 'gardien', 'faucon', 'scarabee'],
    reactions: {
      anhur: ["Le faucon est tombé ? Le prix de ma marchandise vient de doubler."],
      meret: ["Tu as battu Meret et tu as encore ton nom ? Je suis presque impressionné."]
    },
    avant: ["Tout se vend ici. Les cartes, les silences, les ombres.",
      "Ta carte vierge… je pourrais t'en donner un bon prix. Non ? Dommage.",
      "Alors tu paieras en points de vie."],
    apres: ["Beau vol. Je retiens ton visage. … Il me rappelle quelqu'un, d'ailleurs.",
      "D'accord. Vérité gratuite, pour une fois : j'étais l'apprenti du gardien de la Porte. Néferhor.",
      "C'est moi qui ai vendu la clé qui a rouvert Nekhen. À un acheteur sans visage, qui a payé avec une carte vierge.",
      "Tu as la même. Fais-en ce que tu veux."] },

  /* ── BASSIN DE SOBEK ── */
  { id: 'sobekhet', zone: 'bassin', x: 11, y: 5, nom: 'Sobekhet, prêtresse du Bassin', art: '𓆋', pv: 4500, niveau: 2, recompense: 'sobek',
    deck: ['crocodile', 'crocodile', 'sobek', 'serpent', 'crue', 'colosse', 'chacal', 'crue', 'scarabee', 'crocodile', 'lame', 'gardien', 'vent', 'pretresse', 'faucon', 'appel', 'sobek'],
    reactions: { rekhet: ["Rekhet t'a parlé de la clé ? Alors tu sais déjà la moitié. L'eau connaît l'autre."] },
    avant: ["Ne touche pas l'eau. Elle se souvient de tous ceux qui s'y sont penchés.",
      "Il y a mille ans, un duelliste s'est penché ici avant d'aller défier la Porte. L'eau a gardé son reflet.",
      "Je ne montre ce reflet qu'à ceux qui me battent."],
    apres: ["Regarde, alors.",
      "… Tu vois ? Le duelliste d'il y a mille ans. Ses yeux. Sa carte, vierge, avec un nom gravé.",
      "Il a perdu contre la Porte. Elle l'a gardé. On l'appelle Néferhor, maintenant.",
      "Dans l'eau, son visage et le tien se superposent. Je ne sais pas ce que ça veut dire. Toi, peut-être."] },

  /* ── NÉCROPOLE DES SCRIBES ── */
  { id: 'meret', zone: 'necropole', x: 20, y: 9, nom: "Meret, la tisseuse d'ombres", art: '𓆗', pv: 4500, niveau: 3, recompense: 'tisseuse',
    deck: ['tisseuse', 'serpent', 'effacer', 'tisseuse', 'golem', 'scarabee', 'eclipse', 'serpent', 'effacer', 'chacal', 'ibis', 'sphinx', 'eclipse', 'tisseuse', 'lame', 'scarabee', 'appel'],
    reactions: {
      isa: ["Tu as un nom dans le registre d'Isâ. Elle t'a dit de ne pas me le donner, j'imagine.", "Elle a toujours eu peur de moi. On était deux à écrire. Puis j'ai compris qu'effacer, c'était aussi libérer."],
      sobekhet: ["Sobekhet t'a montré l'eau. Alors tu sais qui tu es. Ou qui tu étais."]
    },
    avant: ["Chaque tombe, ici, porte un nom que j'ai effacé. Ils dorment mieux sans.",
      "Le tien est gravé sur ta carte. Je peux l'enlever. Tu redeviendrais personne. Libre.",
      "Refuse, et prouve-le."],
    apres: ["Tu tiens à ton nom. Même s'il appartient déjà à quelqu'un d'autre.",
      "Alors écoute : Néferhor, à l'envers, en hiéroglyphes… c'est ton nom. La Porte n'a pas gardé un étranger. Elle a gardé ce que tu aurais été.",
      "Dis à Isâ que je ne l'ai pas oubliée. Moi, je n'efface pas tout."] },

  /* ── PARVIS DE LA PORTE ── */
  { id: 'neferhor', zone: 'parvis', x: 11, y: 3, nom: 'Néferhor, gardien de la Porte', art: '𓂀', pv: 5000, niveau: 3, boss: true,
    deck: ['dragon', 'golem', 'sphinx', 'serpent', 'chacal', 'vent', 'eclipse', 'lame', 'dragon', 'sphinx', 'golem', 'elixir', 'scarabee', 'chacal', 'serpent', 'faucon', 'vent', 'scarabee', 'sobek'],
    reactions: { meret: ["Meret t'a dit mon nom. Le tien, à l'envers. Elle a toujours aimé les miroirs."] },
    avant: ["Cinq gardiens t'ont laissé passer. C'était le piège.",
      "Il y a mille ans, j'ai reçu une carte vierge. Je suis venu ici. J'ai perdu. La Porte m'a gardé.",
      "Elle t'a envoyé la même carte. Elle a besoin d'un gardien. Moi, ou toi.",
      "Dernier duel, duelliste."],
    apres: ["… Enfin.",
      "La Porte est à toi. Prends ma place et Nekhen vivra encore mille ans. Ou referme-la, et la cité retournera au sable — avec moi.",
      "Choisis. Moi, je n'ai jamais pu."] }
];

/* ══════════════ LES ZONES ══════════════ */
export const ZONES: Record<string, Zone> = {
  cour: {
    id: 'cour', nom: 'Cour des Offrandes', teinte: '#161c37',
    carte: [
      '########################',
      '#......ggg.....#########',
      '#..TT..ggg..T..#.S.~~~.#',
      '#......................#',
      '#..TT.......TT.#...~~~.#',
      '#.........#....#.......#',
      '#....#####.........TT..#',
      '#....#.S.#.............#',
      '#....#...#####.####....#',
      '#......................P',
      '#..TT....#.....#..TT...#',
      '#........#.....#.......#',
      '#....gg..#.....#.......#',
      '#....gg..............#.#',
      '########################'
    ],
    portes: [{ x: 23, y: 9, vers: 'marche', ax: 1, ay: 7 }],
    steles: [
      { x: 17, y: 2, titre: 'Stèle des Offrandes', lignes: ["« Ici l'on offrait des cartes aux dieux. Une carte offerte ne revient jamais. »", "Quelqu'un a gravé dessous, plus récemment : « Sauf une. »"] },
      { x: 7, y: 7, titre: 'Stèle du Registre', lignes: ["« Ce qui est écrit existe. Ce qui est effacé dort. Ce qui est gravé à l'envers attend. »"] }
    ]
  },
  marche: {
    id: 'marche', nom: 'Marché des Ombres', teinte: '#1a1830',
    carte: [
      '########################',
      '#m.m.m.#~~~~~~~~#......#',
      '#......#~~~~~~~~#..S...#',
      '#m.m.m.#~~~~~~~~#......#',
      '#......#~~~~~~~~#......P',
      '#.......~~~~~~~~.......#',
      '#.......~~~~~~~~.......#',
      'P.......========.......#',
      '#.......~~~~~~~~.......#',
      '#.......~~~~~~~~.......#',
      '#.TT...#~~~~~~~~#...TT.#',
      '#......#~~~~~~~~#......#',
      '#......#~~~~~~~~#......#',
      '#......#~~~~~~~~#..P...#',
      '########################'
    ],
    portes: [
      { x: 0, y: 7, vers: 'cour', ax: 22, ay: 9 },
      { x: 23, y: 4, vers: 'bassin', ax: 1, ay: 7 },
      { x: 19, y: 13, vers: 'necropole', ax: 11, ay: 1 }
    ],
    steles: [{ x: 19, y: 2, titre: 'Enseigne du Marché', lignes: ["« Tout se vend, sauf ce qui a été écrit. »", "En dessous, à la craie : « Tout se vend. — R. »"] }]
  },
  bassin: {
    id: 'bassin', nom: 'Bassin de Sobek', teinte: '#122430',
    carte: [
      '########################',
      '#TT....~~~~~~~~~~....TT#',
      '#......~~~~~~~~~~......#',
      '#....~~~~~~~~~~~~~~....#',
      '#...~~~~~~====~~~~~~...#',
      '#...~~~~~~=..=~~~~~~...#',
      '#...~~~~~~=..=~~~~~~...#',
      'P.....................S#',
      '#...~~~~~~=..=~~~~~~...#',
      '#...~~~~~~====~~~~~~...#',
      '#....~~~~~~~~~~~~~~....#',
      '#......~~~~~~~~~~......#',
      '#TT....~~~~~~~~~~....TT#',
      '#......................#',
      '########################'
    ],
    portes: [{ x: 0, y: 7, vers: 'marche', ax: 22, ay: 4 }],
    steles: [{ x: 22, y: 7, titre: 'Stèle de Sobek', lignes: ["« L'eau garde ce que le sable oublie. Penche-toi, et tu seras vu. »"] }]
  },
  necropole: {
    id: 'necropole', nom: 'Nécropole des Scribes', teinte: '#17131f',
    carte: [
      '###########P############',
      '#......................#',
      '#.t.t.t.t...t.t.t.t.t..#',
      '#......................#',
      '#.t.t.t.t...t.t.t.t.t..#',
      '#......................#',
      '#########....###########',
      '#.....S.........#......#',
      '#..TT......TT...#..t...#',
      '#...............#......#',
      '#.......t.......#......#',
      '#...............#......#',
      '#..TT......TT..........#',
      '#..............#...P...#',
      '########################'
    ],
    portes: [
      { x: 11, y: 0, vers: 'marche', ax: 19, ay: 12 },
      { x: 19, y: 13, vers: 'parvis', ax: 11, ay: 12, requis: ['isa', 'anhur', 'rekhet', 'sobekhet', 'meret'],
        refus: ["Le passage vers la Porte est scellé par cinq sceaux.", "Il te manque des victoires."] }
    ],
    steles: [{ x: 6, y: 7, titre: 'Tombe sans nom', lignes: ["La pierre est lisse. Un nom y a été gratté avec soin.", "Au toucher, ta carte chauffe."] }]
  },
  parvis: {
    id: 'parvis', nom: 'Parvis de la Porte', teinte: '#20101a',
    carte: [
      '########################',
      '#########GGGGGG#########',
      '#........T....T........#',
      '#......................#',
      '#..T..............T....#',
      '#......................#',
      '#..T..............T....#',
      '#......................#',
      '#..T..............T....#',
      '#......................#',
      '#..T..............T....#',
      '#......................#',
      '#......................#',
      '#..........P...........#',
      '########################'
    ],
    portes: [{ x: 11, y: 13, vers: 'necropole', ax: 19, ay: 12 }],
    steles: []
  }
};
