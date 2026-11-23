export type Dir = 'n' | 's' | 'e' | 'o';
export type Position = 'atk' | 'def';
export type MagieType = 'detruire' | 'soin' | 'boost' | 'pioche' | 'brulure';

export interface MonstreDef { kind: 'monstre'; n: string; atk: number; def: number; lvl: number; art: string }
export interface MagieDef { kind: 'magie'; n: string; magie: MagieType; txt: string; art: string }
export type CarteDef = MonstreDef | MagieDef;

export interface Monstre extends MonstreDef {
  id: string; uid: number; pos: Position;
  aAttaque: boolean;     // a déjà attaqué (ou vient d'être invoqué)
  posChangee: boolean;   // position déjà changée ce tour
}
export interface Magie extends MagieDef { id: string; uid: number }
export type Carte = Monstre | Magie;

export interface Joueur {
  nom: string; pv: number; pvMax: number;
  deck: Carte[]; main: Carte[]; terrain: Monstre[];
  invoque: boolean; humain: boolean;
}

export type NiveauIA = 1 | 2 | 3;

export interface Pnj {
  id: 'isa' | 'anhur' | 'rekhet' | 'neferhor'; x: number; y: number; nom: string; art: string; couleur: string;
  pv: number; deck: string[]; niveau: NiveauIA; recompense?: string;
  avant: string[]; apres: string[]; boss?: boolean;
}

export type Mode = 'titre' | 'monde' | 'dialogue' | 'duel' | 'menu';
