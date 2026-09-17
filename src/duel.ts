import { CARTES, PV_DEPART, ZONES_TERRAIN } from './data';
import type { Carte, Joueur, Magie, Monstre, Pnj, Position } from './types';

export type Effet =
  | { type: 'degats'; cible: Joueur; montant: number }
  | { type: 'soin'; cible: Joueur }
  | { type: 'invoque' } | { type: 'magie' } | { type: 'destruction' };

export interface DuelHooks {
  log(texte: string): void;
  effet(e: Effet): void;
  fin(gagne: boolean): void;
}

const DEGATS_DECK_VIDE = 500;
let compteurUid = 0;

export function melange<T>(tab: T[]): T[] {
  const a = [...tab];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function creerCarte(id: string): Carte {
  const def = CARTES[id];
  if (!def) throw new Error(`Carte inconnue : ${id}`);
  const uid = ++compteurUid;
  return def.kind === 'monstre'
    ? { ...def, id, uid, pos: 'atk', aAttaque: false, posChangee: false }
    : { ...def, id, uid };
}

export const tributs = (c: Monstre): number => (c.lvl >= 7 ? 2 : c.lvl >= 5 ? 1 : 0);

function creerJoueur(nom: string, pv: number, deck: string[], humain: boolean): Joueur {
  return { nom, pv, pvMax: pv, deck: melange(deck).map(creerCarte), main: [], terrain: [], invoque: false, humain };
}

export class Duel {
  readonly moi: Joueur;
  readonly adv: Joueur;
  tour: 'moi' | 'adv' = 'moi';
  premierTour = true;
  fin = false;

  constructor(readonly pnj: Pnj, deckJoueur: string[], private hooks: DuelHooks) {
    this.moi = creerJoueur('Toi', PV_DEPART, deckJoueur, true);
    this.adv = creerJoueur(pnj.nom, pnj.pv, pnj.deck, false);
    for (let i = 0; i < 5; i++) { this.piocher(this.moi, false); this.piocher(this.adv, false); }
    this.log('Le duel commence. À toi de jouer.');
  }

  adversaireDe(j: Joueur): Joueur { return j === this.moi ? this.adv : this.moi; }
  private log(t: string) { this.hooks.log(t); }
  private sujet(j: Joueur, toi: string, lui: string) { return j.humain ? toi : `${j.nom.split(',')[0]} ${lui}`; }

  piocher(j: Joueur, penalite = true): void {
    const c = j.deck.pop();
    if (c) { j.main.push(c); return; }
    if (!penalite) return;
    this.infliger(j, DEGATS_DECK_VIDE);
    this.log(`${this.sujet(j, 'Ton deck est vide : tu perds', 'n\'a plus de cartes : il perd')} ${DEGATS_DECK_VIDE} PV.`);
  }

  private infliger(j: Joueur, montant: number) {
    if (montant <= 0) return;
    j.pv = Math.max(0, j.pv - montant);
    this.hooks.effet({ type: 'degats', cible: j, montant });
    this.verifierFin();
  }

  debutTour(j: Joueur): void {
    j.invoque = false;
    j.terrain.forEach(c => { c.aAttaque = false; c.posChangee = false; });
    this.piocher(j);
  }

  /** Retourne un message d'erreur, ou null si l'invocation est possible. */
  erreurInvocation(j: Joueur, c: Monstre): string | null {
    if (j.invoque) return 'Une seule invocation par tour.';
    const t = tributs(c);
    if (j.terrain.length < t) return `${c.n} exige ${t} sacrifice(s).`;
    if (t === 0 && j.terrain.length >= ZONES_TERRAIN) return 'Tes trois zones sont pleines.';
    return null;
  }

  invoquer(j: Joueur, c: Monstre, pos: Position, sacrifices: Monstre[] = []): boolean {
    const err = this.erreurInvocation(j, c);
    if (err) { if (j.humain) this.log(err); return false; }
    if (sacrifices.length !== tributs(c)) return false;
    for (const s of sacrifices) {
      j.terrain = j.terrain.filter(x => x.uid !== s.uid);
      this.log(`${this.sujet(j, 'Tu sacrifies', 'sacrifie')} ${s.n}.`);
    }
    j.main = j.main.filter(x => x.uid !== c.uid);
    c.pos = pos; c.aAttaque = true; c.posChangee = true;
    j.terrain.push(c); j.invoque = true;
    this.log(`${this.sujet(j, 'Tu invoques', 'invoque')} ${c.n} en ${pos === 'atk' ? 'attaque' : 'défense'}.`);
    this.hooks.effet({ type: 'invoque' });
    return true;
  }

  peutChangerPosition(j: Joueur, c: Monstre): boolean {
    return !c.posChangee && !c.aAttaque && j.terrain.includes(c);
  }

  changerPosition(j: Joueur, c: Monstre): boolean {
    if (!this.peutChangerPosition(j, c)) return false;
    c.pos = c.pos === 'atk' ? 'def' : 'atk';
    c.posChangee = true;
    this.log(`${c.n} passe en ${c.pos === 'atk' ? 'attaque' : 'défense'}.`);
    return true;
  }

  activerMagie(j: Joueur, c: Magie, cibleBoost?: Monstre): boolean {
    const adv = this.adversaireDe(j);
    if (c.magie === 'boost') {
      const cible = cibleBoost ?? [...j.terrain].sort((a, b) => b.atk - a.atk)[0];
      if (!cible) { if (j.humain) this.log('Aucun monstre à renforcer.'); return false; }
      j.main = j.main.filter(x => x.uid !== c.uid);
      cible.atk += 700;
      this.log(`${c.n} : ${cible.n} gagne 700 ATK.`);
      this.hooks.effet({ type: 'magie' });
      return true;
    }
    j.main = j.main.filter(x => x.uid !== c.uid);
    this.hooks.effet({ type: 'magie' });
    switch (c.magie) {
      case 'detruire': {
        if (!adv.terrain.length) { this.log(`${c.n} se perd dans le vide.`); break; }
        const faible = adv.terrain.reduce((a, b) => (a.atk <= b.atk ? a : b));
        adv.terrain = adv.terrain.filter(x => x.uid !== faible.uid);
        this.log(`${c.n} balaie ${faible.n}.`);
        this.hooks.effet({ type: 'destruction' });
        break;
      }
      case 'soin': {
        const avant = j.pv;
        j.pv = Math.min(j.pvMax, j.pv + 1000);
        this.log(`${this.sujet(j, 'Tu regagnes', 'regagne')} ${j.pv - avant} PV.`);
        this.hooks.effet({ type: 'soin', cible: j });
        break;
      }
      case 'pioche':
        for (let i = 0; i < 2; i++) this.piocher(j, false);
        this.log(`${c.n} : deux cartes de plus en main.`);
        break;
      case 'brulure':
        this.log(`${c.n} inflige 800 dégâts.`);
        this.infliger(adv, 800);
        break;
    }
    return true;
  }

  peutAttaquer(j: Joueur, c: Monstre): boolean {
    return !(j.humain && this.premierTour) && c.pos === 'atk' && !c.aAttaque && j.terrain.includes(c);
  }

  attaquer(j: Joueur, att: Monstre, cible: Monstre | null): boolean {
    if (this.fin || !this.peutAttaquer(j, att)) return false;
    const adv = this.adversaireDe(j);
    if (!cible && adv.terrain.length) return false;
    att.aAttaque = true;

    if (!cible) {
      this.log(`${att.n} frappe directement : ${att.atk} dégâts.`);
      this.infliger(adv, att.atk);
    } else if (cible.pos === 'def') {
      if (att.atk > cible.def) {
        adv.terrain = adv.terrain.filter(x => x.uid !== cible.uid);
        this.log(`${att.n} brise ${cible.n} en défense.`);
        this.hooks.effet({ type: 'destruction' });
      } else if (att.atk < cible.def) {
        this.log(`${cible.n} tient bon : ${cible.def - att.atk} dégâts en retour.`);
        this.infliger(j, cible.def - att.atk);
      } else this.log(`${att.n} et ${cible.n} se neutralisent.`);
    } else {
      const d = att.atk - cible.atk;
      if (d > 0) {
        adv.terrain = adv.terrain.filter(x => x.uid !== cible.uid);
        this.log(`${att.n} détruit ${cible.n} : ${d} dégâts.`);
        this.infliger(adv, d);
      } else if (d < 0) {
        j.terrain = j.terrain.filter(x => x.uid !== att.uid);
        this.log(`${cible.n} contre ${att.n} : ${-d} dégâts.`);
        this.infliger(j, -d);
      } else {
        adv.terrain = adv.terrain.filter(x => x.uid !== cible.uid);
        j.terrain = j.terrain.filter(x => x.uid !== att.uid);
        this.log('Destruction mutuelle.');
        this.hooks.effet({ type: 'destruction' });
      }
    }
    return true;
  }

  private verifierFin() {
    if (this.fin) return;
    if (this.moi.pv <= 0 || this.adv.pv <= 0) {
      this.fin = true;
      this.hooks.fin(this.adv.pv <= 0 && this.moi.pv > 0);
    }
  }
}
