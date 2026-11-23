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

export type ZoneId = 'cour' | 'marche' | 'bassin' | 'necropole' | 'parvis';
export type PnjId = 'isa' | 'anhur' | 'rekhet' | 'sobekhet' | 'meret' | 'neferhor' | 'khai';

export interface Pnj {
  id: PnjId; zone: ZoneId; x: number; y: number; nom: string; art: string;
  pv: number; deck: string[]; niveau: NiveauIA; recompense?: string;
  avant: string[]; apres: string[]; boss?: boolean;
  /** false = personnage qui parle mais ne se bat pas. */
  duel?: boolean;
  /** Répliques ajoutées en tête de « avant » si ces autres persos ont déjà été battus. */
  reactions?: Partial<Record<PnjId, string[]>>;
  /** Refuse le duel tant que ces persos ne sont pas battus. */
  verrou?: { requis: PnjId[]; lignes: string[] };
  /** Position après sa défaite (ex. la sentinelle libère le pont). */
  apresPos?: { x: number; y: number };
  /** Pour les non-duellistes : répliques selon le nombre de gardiens vaincus. */
  etapes?: [number, string[]][];
}

export interface Porte { x: number; y: number; vers: ZoneId; ax: number; ay: number; requis?: PnjId[]; refus?: string[] }
export interface Stele { x: number; y: number; titre: string; lignes: string[] }
export interface Zone { id: ZoneId; nom: string; carte: string[]; portes: Porte[]; steles: Stele[]; teinte: string }

export type Mode = 'titre' | 'monde' | 'dialogue' | 'duel' | 'menu';
