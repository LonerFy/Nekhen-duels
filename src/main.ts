import './style.css';
import { estMuet, jouer, setMuet } from './audio';
import { CARTES, DECK_JOUEUR, DEPART, DUELLISTES, PNJ, PROLOGUE, ZONES } from './data';
import { parler, dialogueActif, suite } from './dialogue';
import { $, el } from './dom';
import { DuelUI } from './duelUI';
import { charger, effacer, sauver } from './save';
import type { Dir, Mode, Pnj, Porte } from './types';
import type { PersoId } from './portraits';
import { bouger, dessiner, pnjEnFace, steleEnFace, type EtatMonde } from './world';

/* ══════════ ÉTAT ══════════ */
const S: EtatMonde & { mode: Mode; recompenses: string[] } = {
  zone: DEPART.zone, x: DEPART.x, y: DEPART.y, dir: 'n', battus: new Set(), mode: 'titre', recompenses: []
};
let duel: DuelUI | null = null;
let fermerVoile: (() => void) | null = null;
const ctx = $<HTMLCanvasElement>('cv').getContext('2d')!;

const deckJoueur = () => [...DECK_JOUEUR, ...S.recompenses];
const persister = () => sauver({ battus: [...S.battus], recompenses: S.recompenses, zone: S.zone, x: S.x, y: S.y, muet: estMuet() });
const nbVaincus = () => PNJ.filter(p => p.duel !== false && S.battus.has(p.id)).length;

function majHud() {
  $('hudWin').textContent = String(nbVaincus());
  $('hudWinMax').textContent = String(PNJ.filter(p => p.duel !== false).length);
  $('hudZone').textContent = ZONES[S.zone].nom;
  $('bSon').textContent = estMuet() ? '🔇' : '🔊';
  $('bSon').setAttribute('aria-label', estMuet() ? 'Activer le son' : 'Couper le son');
  const p = S.mode === 'monde' ? pnjEnFace(S) : undefined;
  $('actBtn').textContent = p ? 'Parler' : S.mode === 'monde' && steleEnFace(S) ? 'Lire' : 'Action';
}

/* ══════════ BOUCLE DE RENDU ══════════ */
function boucle(t: number) {
  if (S.mode === 'monde' || S.mode === 'dialogue' || S.mode === 'menu') dessiner(ctx, S, t);
  requestAnimationFrame(boucle);
}

/* ══════════ MONDE ══════════ */
let dernierPas = 0;
function marcher(d: Dir) {
  if (S.mode !== 'monde') return;
  const maintenant = performance.now();
  if (maintenant - dernierPas < 110) return;
  dernierPas = maintenant;
  const r = bouger(S, d);
  if (r.bouge) jouer('pas');
  if (r.porte) traverser(r.porte);
  persister();
  majHud();
}

function traverser(p: Porte) {
  const manque = (p.requis ?? []).filter(id => !S.battus.has(id));
  if (manque.length) {
    // recule d'un pas : le passage reste fermé
    const d = { n: [0, 1], s: [0, -1], e: [-1, 0], o: [1, 0] }[S.dir];
    S.x += d[0]; S.y += d[1];
    dire('Passage scellé', [...(p.refus ?? []), `Sceaux manquants : ${manque.length}.`]);
    return;
  }
  voileTransition(() => { S.zone = p.vers; S.x = p.ax; S.y = p.ay; majHud(); persister(); });
}

function voileTransition(milieu: () => void) {
  const v = $('fondu');
  v.classList.add('actif');
  setTimeout(() => { milieu(); v.classList.remove('actif'); }, 260);
}

function interagir() {
  if (S.mode === 'dialogue') { suite(); return; }
  if (S.mode !== 'monde') return;
  const p = pnjEnFace(S);
  if (!p) {
    const st = steleEnFace(S);
    if (st) { dire(st.titre, st.lignes); return; }
    const z = $('hudZone'); z.textContent = 'rien par ici';
    setTimeout(() => (z.textContent = ZONES[S.zone].nom), 900);
    return;
  }
  const titre = p.nom;
  if (p.duel === false) {
    const n = nbVaincus();
    const etape = [...(p.etapes ?? [])].reverse().find(([min]) => n >= min);
    dire(titre, etape?.[1] ?? ['…'], null, p.id);
    return;
  }
  if (S.battus.has(p.id)) { dire(titre, p.apres, null, p.id); return; }
  const manque = (p.verrou?.requis ?? []).filter(id => !S.battus.has(id));
  if (manque.length) { dire(titre, p.verrou!.lignes, null, p.id); return; }
  const reactions = Object.entries(p.reactions ?? {})
    .filter(([id]) => S.battus.has(id)).flatMap(([, l]) => l ?? []);
  dire(titre, [...reactions, ...p.avant], () => lancerDuel(p), p.id);
}

function dire(titre: string, lignes: string[], fin: (() => void) | null = null, qui?: PersoId) {
  S.mode = 'dialogue';
  parler(titre, lignes, () => { S.mode = 'monde'; majHud(); fin?.(); }, qui);
}

/* ══════════ DUEL ══════════ */
function lancerDuel(p: Pnj) {
  S.mode = 'duel';
  $('monde').hidden = true;
  duel = new DuelUI(p, deckJoueur(), gagne => finDuel(p, gagne));
}

function finDuel(p: Pnj, gagne: boolean) {
  duel?.fermer(); duel = null;
  $('monde').hidden = false;
  S.mode = 'monde';
  const titre = p.nom;
  if (gagne) {
    const premiere = !S.battus.has(p.id);
    S.battus.add(p.id);
    const lignes = [...p.apres];
    if (premiere && p.recompense) {
      S.recompenses.push(p.recompense);
      lignes.push(`Tu obtiens « ${CARTES[p.recompense].n} ». Elle rejoint ton deck.`);
    }
    persister(); majHud();
    if (p.boss) dire(titre, lignes, ecranFin, p.id);
    else if (DUELLISTES.every(id => S.battus.has(id)) && premiere)
      dire(titre, [...lignes, 'Au loin, au fond de la Nécropole, cinq sceaux se brisent en même temps.'], null, p.id);
    else dire(titre, lignes, null, p.id);
  } else {
    S.zone = DEPART.zone; S.x = DEPART.x; S.y = DEPART.y; S.dir = 'n';
    persister(); majHud();
    dire(titre, ["Tes points de vie sont tombés. La cité te renvoie à l'entrée.",
      "Reviens quand ton deck aura appris quelque chose."], null, p.id);
  }
}

/* ══════════ ÉCRANS ══════════ */
function voile(contenu: HTMLElement[], id = ''): HTMLElement {
  const v = el('div', 'voile');
  if (id) v.id = id;
  v.setAttribute('role', 'dialog');
  v.append(...contenu);
  $('app').appendChild(v);
  v.querySelector<HTMLButtonElement>('button')?.focus();
  return v;
}
function bouton(texte: string, action: () => void, sec = false) {
  const b = el('button', 'btn' + (sec ? ' sec' : ''), texte);
  b.type = 'button'; b.onclick = action;
  return b;
}

function ecranFin() {
  S.mode = 'menu';
  const fin = (titre: string, texte: string) => {
    v.remove();
    const w = voile([
      el('div', 'oeil', '𓂀'), el('h1', '', titre), el('p', '', texte),
      bouton('Continuer à explorer', () => { w.remove(); S.mode = 'monde'; }),
      bouton('Nouvelle partie', () => { effacer(); location.reload(); }, true)
    ]);
  };
  const v = voile([
    el('div', 'oeil', '𓂀'),
    el('h1', '', 'La Porte des Millénaires'),
    el('p', '', "Néferhor s'efface lentement, comme un nom sous le pouce de Meret. La Porte attend ta réponse."),
    bouton('Prendre sa place', () => fin('Le nouveau gardien',
      "Ta carte vierge se remplit enfin : ton nom, à l'endroit. Nekhen respire. Isâ l'écrit en page une, sous l'ancien. Dans mille ans, une carte arrivera sous une autre porte.")),
    bouton('Refermer la Porte', () => fin('Le sable', 
      "Tu fermes la Porte. La cité se replie sur elle-même, et Néferhor sourit pour la première fois. Khaï te tient la main jusqu'au désert. Derrière vous, Nekhen n'est plus qu'une dune."), true)
  ]);
}

function ouvrirMenu() {
  if (S.mode !== 'monde') return;
  S.mode = 'menu';
  const fermer = () => { v.remove(); S.mode = 'monde'; fermerVoile = null; };
  const v = voile([
    el('h2', '', 'Pause'),
    bouton('Reprendre', fermer),
    bouton('Voir mon deck', () => { v.remove(); ouvrirDeck(); }, true),
    bouton('Recommencer la partie', () => {
      if (confirm('Effacer ta progression ?')) { effacer(); location.reload(); }
    }, true)
  ], 'menu');
  fermerVoile = fermer;
}

function ouvrirDeck() {
  S.mode = 'menu';
  const compte = new Map<string, number>();
  for (const id of deckJoueur()) compte.set(id, (compte.get(id) ?? 0) + 1);
  const grille = el('div', 'grilleDeck');
  for (const [id, n] of compte) {
    const c = CARTES[id];
    const ligne = el('div', 'ligneDeck' + (c.kind === 'magie' ? ' magie' : ''));
    ligne.append(el('span', 'art', c.art), el('span', 'nomDeck', `${c.n}${n > 1 ? ` ×${n}` : ''}`),
      el('span', 'detail', c.kind === 'magie' ? c.txt : `Niv. ${c.lvl} · ${c.atk} / ${c.def}`));
    grille.appendChild(ligne);
  }
  const fermer = () => { v.remove(); S.mode = 'monde'; fermerVoile = null; };
  const v = voile([
    el('h2', '', `Ton deck — ${deckJoueur().length} cartes`), grille,
    bouton('Fermer', fermer)
  ], 'deck');
  fermerVoile = fermer;
}

function demarrer(continuer: boolean) {
  if (!continuer) effacer();
  const save = continuer ? charger() : null;
  if (save) {
    S.battus = new Set(save.battus); S.recompenses = save.recompenses;
    S.zone = save.zone; S.x = save.x; S.y = save.y;
  }
  $('ecranTitre').remove();
  S.mode = 'monde';
  majHud();
  if (!save) dire('Prologue', PROLOGUE);
}

/* ══════════ ENTRÉES ══════════ */
const TOUCHES: Record<string, Dir> = {
  ArrowUp: 'n', ArrowDown: 's', ArrowLeft: 'o', ArrowRight: 'e',
  w: 'n', z: 'n', s: 's', a: 'o', q: 'o', d: 'e'
};

addEventListener('keydown', e => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (S.mode === 'duel') { duel?.touche(e.key); return; }
  if (S.mode === 'menu') { if (k === 'Escape') fermerVoile?.(); return; }
  if (S.mode === 'titre') return;
  if (TOUCHES[k]) { e.preventDefault(); marcher(TOUCHES[k]); }
  else if (k === 'e' || k === ' ' || k === 'Enter') { e.preventDefault(); interagir(); }
  else if (k === 'Escape' || k === 'm') ouvrirMenu();
});

// pad tactile : maintenir pour marcher
document.querySelectorAll<HTMLButtonElement>('#pad button').forEach(b => {
  let rep = 0;
  const stop = () => { clearInterval(rep); rep = 0; };
  b.addEventListener('pointerdown', ev => {
    ev.preventDefault(); stop();
    const d = b.dataset.d as Dir;
    dernierPas = 0; marcher(d);
    rep = window.setInterval(() => marcher(d), 130);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, stop));
});

$('actBtn').onclick = interagir;
$('dlg').onclick = () => { if (dialogueActif()) suite(); };
$('bSon').onclick = () => { setMuet(!estMuet()); persister(); majHud(); };
$('bMenu').onclick = ouvrirMenu;
$('bDeck').onclick = () => { if (S.mode === 'monde') ouvrirDeck(); };

const sauvegarde = charger();
if (sauvegarde) {
  setMuet(sauvegarde.muet);
  $('bContinuer').hidden = false;
  $('bStart').textContent = 'Nouvelle partie';
  $('bStart').classList.add('sec');
}
$('bContinuer').onclick = () => demarrer(true);
$('bStart').onclick = () => demarrer(false);

majHud();
requestAnimationFrame(boucle);
