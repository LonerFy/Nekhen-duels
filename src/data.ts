import type { CarteDef, Pnj } from './types';

export const PV_DEPART = 4000;
export const ZONES_TERRAIN = 3;
export const DEPART = { x: 3, y: 12 };

export const CARTES: Record<string, CarteDef> = {
  gardien:   { kind: 'monstre', n: 'Gardien de Sable', atk: 1400, def: 1200, lvl: 4, art: '𓋹' },
  scarabee:  { kind: 'monstre', n: "Scarabée d'Obsidienne", atk: 1600, def: 1000, lvl: 4, art: '🪲' },
  pretresse: { kind: 'monstre', n: 'Prêtresse du Nil', atk: 1200, def: 1600, lvl: 4, art: '𓁐' },
  chacal:    { kind: 'monstre', n: 'Chacal Sentinelle', atk: 1800, def: 900, lvl: 4, art: '🐕' },
  colosse:   { kind: 'monstre', n: 'Colosse de Grès', atk: 1000, def: 2000, lvl: 4, art: '𓉔' },
  faucon:    { kind: 'monstre', n: 'Faucon de Lumière', atk: 1500, def: 1300, lvl: 4, art: '𓅃' },
  serpent:   { kind: 'monstre', n: "Serpent d'Ombre", atk: 1900, def: 600, lvl: 4, art: '🐍' },
  sphinx:    { kind: 'monstre', n: 'Sphinx Oublié', atk: 2400, def: 1800, lvl: 6, art: '𓀭' },
  dragon:    { kind: 'monstre', n: 'Dragon des Dunes', atk: 2600, def: 2000, lvl: 7, art: '🐉' },
  golem:     { kind: 'monstre', n: 'Golem des Tombes', atk: 2200, def: 2400, lvl: 7, art: '🗿' },
  vent:    { kind: 'magie', n: 'Vent du Désert', magie: 'detruire', txt: 'Détruit le monstre adverse le plus faible.', art: '🌪' },
  elixir:  { kind: 'magie', n: 'Élixir du Scribe', magie: 'soin', txt: 'Rends 1000 points de vie (max 4000).', art: '🏺' },
  lame:    { kind: 'magie', n: "Lame d'Ambre", magie: 'boost', txt: '+700 ATK à un de tes monstres en attaque.', art: '🗡' },
  appel:   { kind: 'magie', n: 'Appel des Sables', magie: 'pioche', txt: 'Pioche 2 cartes.', art: '📜' },
  eclipse: { kind: 'magie', n: 'Éclipse Rouge', magie: 'brulure', txt: '800 dégâts directs.', art: '🌑' }
};

export const DECK_JOUEUR = [
  'gardien', 'scarabee', 'pretresse', 'chacal', 'colosse', 'faucon', 'serpent', 'sphinx', 'dragon',
  'gardien', 'scarabee', 'chacal', 'vent', 'elixir', 'lame', 'appel', 'eclipse', 'faucon', 'colosse', 'serpent'
];

export const PNJ: Pnj[] = [
  { id: 'isa', x: 6, y: 9, nom: 'Isâ, la scribe', art: '𓁐', couleur: '#d7a6c8', pv: 4000, niveau: 1, recompense: 'elixir',
    deck: ['pretresse', 'colosse', 'faucon', 'gardien', 'elixir', 'appel', 'pretresse', 'faucon', 'gardien', 'colosse', 'lame', 'scarabee', 'faucon', 'gardien', 'pretresse', 'chacal'],
    avant: ["Tu marches sur des dalles que personne n'a foulées depuis mille ans.",
      'Je note tout ce qui entre ici. Nom, peur, et carte préférée.', 'Montre-moi la tienne. Duel.'],
    apres: ["Ton jeu est sale mais rapide. Je l'écris comme ça.",
      'La sentinelle garde le pont, à l\'est. Elle ne parle presque pas.'] },
  { id: 'anhur', x: 17, y: 6, nom: 'Anhur, la sentinelle', art: '𓅃', couleur: '#9fc3e8', pv: 4000, niveau: 1, recompense: 'sphinx',
    deck: ['chacal', 'serpent', 'scarabee', 'sphinx', 'vent', 'gardien', 'pretresse', 'gardien', 'eclipse', 'scarabee', 'lame', 'faucon', 'chacal', 'colosse', 'faucon', 'appel'],
    avant: ['Le pont est à moi.', 'Deux mots : attaque, ou recule.', 'Choisis.'],
    apres: ['Passe. Le pont ne te doit plus rien.', 'En haut, le marchand vend des mensonges bien rangés.'] },
  { id: 'rekhet', x: 9, y: 3, nom: 'Rekhet, le marchand', art: '🏺', couleur: '#e0c27a', pv: 4000, niveau: 2, recompense: 'golem',
    deck: ['scarabee', 'golem', 'colosse', 'elixir', 'appel', 'sphinx', 'gardien', 'vent', 'pretresse', 'serpent', 'eclipse', 'chacal', 'colosse', 'gardien', 'faucon', 'scarabee'],
    avant: ['Tout se vend ici. Les cartes, les silences, les ombres.',
      "Toi, tu n'as rien à vendre. Alors tu paieras en points de vie."],
    apres: ['Beau vol. Je retiens ton visage.',
      "La Porte s'est ouverte au sud du sanctuaire. Ce qui l'attend n'est pas humain."] },
  { id: 'neferhor', x: 14, y: 12, nom: 'Néferhor, gardien de la Porte', art: '𓂀', couleur: '#e2b04a', pv: 5000, niveau: 3, boss: true,
    deck: ['dragon', 'golem', 'sphinx', 'serpent', 'chacal', 'vent', 'eclipse', 'lame', 'dragon', 'sphinx', 'golem', 'elixir', 'scarabee', 'chacal', 'serpent', 'faucon', 'vent', 'scarabee'],
    avant: ["Trois gardiens t'ont laissé passer. C'était le piège.",
      "Derrière moi il n'y a pas un trésor. Il y a ce que tu as laissé dehors.", 'Dernier duel, duelliste.'],
    apres: ["La Porte est à toi. Elle ne mène nulle part — c'est le chemin qui comptait."] }
];

export const CARTE_MONDE: string[] = [
  '########################',
  '#......ggg.....#########',
  '#..TT..ggg..T..#...~~~.#',
  '#......................#',
  '#..TT.......TT.#...~~~.#',
  '#.........#....#.......#',
  '#....#####.........TT..#',
  '#....#...#.............#',
  '#....#...#####.####....#',
  '#......................#',
  '#..TT....#.....#..TT...#',
  '#........#.....#.......#',
  '#....gg..#.....#.......#',
  '#....gg..............#.#',
  '########################'
];
