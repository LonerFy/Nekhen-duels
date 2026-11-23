import { $ } from './dom';
import { portrait, type PersoId } from './portraits';

let file: string[] = [];
let apres: (() => void) | null = null;
let texteCourant = '';
let minuteur = 0;
let actif = false;

export const dialogueActif = () => actif;

export function parler(titre: string, lignes: string[], fin: (() => void) | null = null, qui?: PersoId): void {
  actif = true; file = [...lignes]; apres = fin;
  $('dlg').hidden = false;
  const cadre = $('dlgPortrait');
  cadre.hidden = !qui;
  if (qui && cadre.dataset.qui !== qui) { cadre.innerHTML = portrait(qui); cadre.dataset.qui = qui; }
  $('dlgNom').textContent = titre;
  suite();
}

/** Avance : termine la ligne en cours si elle s'écrit encore, sinon passe à la suivante. */
export function suite(): void {
  const zone = $('dlgTxt');
  if (minuteur) { clearInterval(minuteur); minuteur = 0; zone.textContent = texteCourant; return; }
  const ligne = file.shift();
  if (ligne === undefined) {
    $('dlg').hidden = true; actif = false;
    const f = apres; apres = null; f?.();
    return;
  }
  texteCourant = ligne; zone.textContent = '';
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduit) { zone.textContent = ligne; return; }
  let i = 0;
  minuteur = window.setInterval(() => {
    zone.textContent = ligne.slice(0, ++i);
    if (i >= ligne.length) { clearInterval(minuteur); minuteur = 0; }
  }, 18);
}
