import { tourIA } from './ai';
import { jouer } from './audio';
import { PV_DEPART, ZONES_TERRAIN } from './data';
import { $, el } from './dom';
import { Duel, tributs, type Effet } from './duel';
import type { Carte, Joueur, Monstre, Pnj } from './types';
import { portrait } from './portraits';

type Selection =
  | { type: 'main'; carte: Carte }
  | { type: 'terrain'; carte: Monstre }
  | { type: 'sacrifice'; carte: Monstre; pos: 'atk' | 'def'; choisis: Monstre[] }
  | { type: 'boost'; carte: Carte & { kind: 'magie' } }
  | null;

export class DuelUI {
  private duel: Duel;
  private sel: Selection = null;
  private logs: string[] = [];
  private occupe = false;

  constructor(pnj: Pnj, deck: string[], private onFin: (gagne: boolean) => void) {
    this.duel = new Duel(pnj, deck, {
      log: t => this.log(t),
      effet: e => this.effet(e),
      fin: gagne => {
        jouer(gagne ? 'victoire' : 'defaite');
        this.log(gagne ? 'Victoire.' : 'Défaite.');
        this.rendre();
        setTimeout(() => this.onFin(gagne), 1100);
      }
    });
    $('advNom').textContent = pnj.nom;
    $('advAvatar').innerHTML = portrait(pnj.id, 'tete');
    $('moiAvatar').innerHTML = portrait('joueur', 'tete');
    $('duel').hidden = false;
    this.rendre();
  }

  /* ───── entrées ───── */
  touche(k: string): void {
    if (k === 'Escape') { this.sel = null; this.rendre(); }
    else if (k === 'f' || k === 'F') this.finTour();
  }

  private monTour() { return this.duel.tour === 'moi' && !this.occupe && !this.duel.fin; }

  private clicMain(c: Carte) {
    if (!this.monTour()) return;
    jouer('clic');
    this.sel = this.sel?.type === 'main' && this.sel.carte.uid === c.uid ? null : { type: 'main', carte: c };
    this.rendre();
  }

  private clicMonTerrain(c: Monstre) {
    if (!this.monTour()) return;
    const s = this.sel;
    if (s?.type === 'sacrifice') {
      const i = s.choisis.indexOf(c);
      if (i >= 0) s.choisis.splice(i, 1);
      else if (s.choisis.length < tributs(s.carte)) s.choisis.push(c);
      this.rendre(); return;
    }
    if (s?.type === 'boost') {
      this.duel.activerMagie(this.duel.moi, s.carte, c);
      this.sel = null; this.rendre(); return;
    }
    jouer('clic');
    this.sel = s?.type === 'terrain' && s.carte.uid === c.uid ? null : { type: 'terrain', carte: c };
    this.rendre();
  }

  private clicTerrainAdverse(cible: Monstre | null) {
    const s = this.sel;
    if (!this.monTour() || s?.type !== 'terrain') return;
    if (this.duel.attaquer(this.duel.moi, s.carte, cible)) { this.sel = null; this.rendre(); }
  }

  private invoquer(pos: 'atk' | 'def') {
    const s = this.sel;
    if (s?.type !== 'main' || s.carte.kind !== 'monstre') return;
    const err = this.duel.erreurInvocation(this.duel.moi, s.carte);
    if (err) { this.log(err); return; }
    if (tributs(s.carte) > 0) {
      this.sel = { type: 'sacrifice', carte: s.carte, pos, choisis: [] };
      this.log(`Choisis ${tributs(s.carte)} monstre(s) à sacrifier.`);
    } else {
      this.duel.invoquer(this.duel.moi, s.carte, pos);
      this.sel = null;
    }
    this.rendre();
  }

  private activer() {
    const s = this.sel;
    if (s?.type !== 'main' || s.carte.kind !== 'magie') return;
    if (s.carte.magie === 'boost') {
      if (!this.duel.moi.terrain.length) { this.log('Aucun monstre à renforcer.'); return; }
      this.sel = { type: 'boost', carte: s.carte };
      this.log('Choisis le monstre à renforcer.');
    } else {
      this.duel.activerMagie(this.duel.moi, s.carte);
      this.sel = null;
    }
    this.rendre();
  }

  private async finTour() {
    if (!this.monTour()) return;
    const d = this.duel;
    this.sel = null; this.occupe = true;
    d.tour = 'adv'; d.premierTour = false;
    this.log(`${d.adv.nom.split(',')[0]} prend son tour.`);
    this.rendre();
    await new Promise(r => setTimeout(r, 600));
    await tourIA(d, d.pnj.niveau, () => this.rendre());
    this.occupe = false;
    if (d.fin) return;
    d.tour = 'moi';
    d.debutTour(d.moi);
    if (!d.fin) this.log('À toi.');
    this.rendre();
  }

  /* ───── retours visuels ───── */
  private log(t: string) {
    this.logs.push(t);
    if (this.logs.length > 3) this.logs.shift();
    const j = $('journal'); j.replaceChildren(...this.logs.map(l => el('span', '', l)));
  }

  private effet(e: Effet) {
    switch (e.type) {
      case 'degats': {
        jouer('coup');
        const qui = e.cible === this.duel.moi ? 'moi' : 'adv';
        const bandeau = $(qui + 'Bandeau');
        bandeau.classList.remove('touche'); void bandeau.offsetWidth; bandeau.classList.add('touche');
        const n = el('span', 'flottant', `−${e.montant}`);
        bandeau.appendChild(n); setTimeout(() => n.remove(), 1000);
        break;
      }
      case 'soin': jouer('magie'); break;
      case 'invoque': jouer('invoque'); break;
      case 'magie': jouer('magie'); break;
      case 'destruction': jouer('coup'); break;
    }
  }

  /* ───── rendu ───── */
  private carte(c: Carte | null, terrain = false): HTMLElement {
    if (!c) return el('div', 'carte dos');
    const d = el('button', 'carte');
    d.type = 'button';
    if (c.kind === 'magie') d.classList.add('magie');
    if (c.kind === 'monstre' && terrain) {
      if (c.pos === 'def') d.classList.add('defense');
      if (c.aAttaque) d.classList.add('epuise');
    }
    d.append(el('span', 'nom', c.n), el('span', 'art', c.art));
    if (c.kind === 'magie') d.append(el('span', 'stat magieLbl', 'Magie'));
    else {
      const st = el('span', 'stat');
      st.append(el('span', '', String(c.atk)), el('span', '', String(c.def)));
      d.append(el('span', 'niv', '★'.repeat(Math.min(c.lvl, 7))), st);
    }
    d.setAttribute('aria-label', this.description(c));
    return d;
  }

  private description(c: Carte): string {
    if (c.kind === 'magie') return `${c.n} — ${c.txt}`;
    const t = tributs(c);
    return `${c.n} — niv. ${c.lvl}, ATK ${c.atk} / DEF ${c.def}${t ? `, ${t} sacrifice(s)` : ''}${c.pos === 'def' ? ' (défense)' : ''}`;
  }

  private rangee(conteneur: HTMLElement, j: Joueur, surClic: (c: Monstre) => void, deco: (e: HTMLElement, c: Monstre) => void) {
    conteneur.replaceChildren();
    for (let i = 0; i < ZONES_TERRAIN; i++) {
      const c = j.terrain[i];
      if (!c) { conteneur.appendChild(el('div', 'zone')); continue; }
      const e = this.carte(c, true);
      deco(e, c);
      e.onclick = () => surClic(c);
      conteneur.appendChild(e);
    }
  }

  rendre(): void {
    const d = this.duel, s = this.sel, moi = d.moi, adv = d.adv;
    const attaquant = s?.type === 'terrain' && d.peutAttaquer(moi, s.carte) && this.monTour() ? s.carte : null;

    // mains
    const mm = $('moiMain'); mm.replaceChildren();
    for (const c of moi.main) {
      const e = this.carte(c);
      if ((s?.type === 'main' || s?.type === 'sacrifice' || s?.type === 'boost') && s.carte.uid === c.uid) e.classList.add('choisi');
      e.onclick = () => this.clicMain(c);
      mm.appendChild(e);
    }
    $('advMain').replaceChildren(...adv.main.map(() => this.carte(null)));
    $('advDeck').textContent = String(adv.deck.length);
    $('moiDeck').textContent = String(moi.deck.length);

    // terrains
    this.rangee($('moiTerrain'), moi, c => this.clicMonTerrain(c), (e, c) => {
      if (s?.type === 'terrain' && s.carte.uid === c.uid) e.classList.add('choisi');
      if (s?.type === 'sacrifice') e.classList.add(s.choisis.includes(c) ? 'cible' : 'selectionnable');
      if (s?.type === 'boost') e.classList.add('selectionnable');
    });
    this.rangee($('advTerrain'), adv, c => this.clicTerrainAdverse(c), e => {
      if (attaquant) e.classList.add('cible');
    });
    if (attaquant && !adv.terrain.length) {
      const z = el('button', 'zone cible direct', 'Attaque directe');
      z.type = 'button';
      z.onclick = () => this.clicTerrainAdverse(null);
      $('advTerrain').replaceChildren(z);
    }

    // PV
    for (const [qui, j] of [['moi', moi], ['adv', adv]] as const) {
      $(qui + 'PV').textContent = String(j.pv);
      const barre = $(qui + 'Bar');
      barre.classList.toggle('bas', j.pv < j.pvMax * 0.375);
      (barre.firstElementChild as HTMLElement).style.width = `${(j.pv / Math.max(j.pvMax, PV_DEPART)) * 100}%`;
    }

    // info + actions
    $('info').textContent = s && s.type !== 'sacrifice' && s.type !== 'boost' ? this.description(s.carte)
      : d.tour === 'adv' ? 'Tour adverse…'
      : d.premierTour ? 'Premier tour : pas d\'attaque.' : '';
    this.actions();
  }

  private actions() {
    const d = this.duel, s = this.sel, barre = $('barre');
    barre.replaceChildren();
    const btn = (texte: string, action: () => void, opts: { sec?: boolean; off?: boolean } = {}) => {
      const b = el('button', 'btn' + (opts.sec ? ' sec' : ''), texte);
      b.type = 'button'; b.disabled = !!opts.off || !this.monTour(); b.onclick = action;
      barre.appendChild(b);
    };
    const annuler = () => btn('Annuler', () => { this.sel = null; this.rendre(); }, { sec: true });

    if (s?.type === 'main' && s.carte.kind === 'monstre') {
      const bloque = d.erreurInvocation(d.moi, s.carte) !== null;
      btn('Invoquer en attaque', () => this.invoquer('atk'), { off: bloque });
      btn('En défense', () => this.invoquer('def'), { sec: true, off: bloque });
      annuler();
    } else if (s?.type === 'main') {
      btn('Activer', () => this.activer());
      annuler();
    } else if (s?.type === 'terrain') {
      btn(s.carte.pos === 'atk' ? 'Passer en défense' : 'Passer en attaque',
        () => { d.changerPosition(d.moi, s.carte); this.sel = null; this.rendre(); },
        { sec: true, off: !d.peutChangerPosition(d.moi, s.carte) });
      annuler();
    } else if (s?.type === 'sacrifice') {
      const n = tributs(s.carte);
      btn(`Sacrifier (${s.choisis.length}/${n})`, () => {
        d.invoquer(d.moi, s.carte, s.pos, s.choisis); this.sel = null; this.rendre();
      }, { off: s.choisis.length !== n });
      annuler();
      return;
    } else if (s?.type === 'boost') {
      annuler();
      return;
    }
    btn('Fin du tour', () => this.finTour());
  }

  fermer(): void { $('duel').hidden = true; }
}
