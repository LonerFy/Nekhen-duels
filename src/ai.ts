import { tributs, type Duel } from './duel';
import type { Carte, Magie, Monstre, NiveauIA } from './types';

const pause = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const estMonstre = (c: Carte): c is Monstre => c.kind === 'monstre';
const estMagie = (c: Carte): c is Magie => c.kind === 'magie';

/** Joue le tour complet de l'adversaire. `maj` redessine l'interface. */
export async function tourIA(d: Duel, niveau: NiveauIA, maj: () => void): Promise<void> {
  const a = d.adv, m = d.moi;
  const etape = async (ms: number) => { maj(); await pause(ms); return d.fin; };

  d.debutTour(a);
  if (await etape(500)) return;

  // 1. Magies
  for (const c of a.main.filter(estMagie)) {
    const menaceMax = Math.max(0, ...m.terrain.filter(x => x.pos === 'atk').map(x => x.atk));
    let utile = false;
    switch (c.magie) {
      case 'detruire': utile = m.terrain.length > 0; break;
      case 'soin': utile = niveau === 1 ? a.pv < 2200 : a.pv <= a.pvMax - 1000 || a.pv <= menaceMax; break;
      case 'brulure': utile = niveau === 1 ? m.pv <= 800 : true; break;
      case 'pioche': utile = a.main.length < 4; break;
      case 'boost': utile = false; break; // après l'invocation
    }
    if (utile && d.activerMagie(a, c) && await etape(650)) return;
  }

  // 2. Invocation
  const menace = Math.max(0, ...m.terrain.filter(x => x.pos === 'atk').map(x => x.atk));
  const candidats = a.main.filter(estMonstre)
    .filter(c => d.erreurInvocation(a, c) === null)
    .filter(c => {
      if (tributs(c) === 0) return true;
      const sacrifices = [...a.terrain].sort((x, y) => x.atk - y.atk).slice(0, tributs(c));
      return c.atk > Math.max(...sacrifices.map(s => s.atk)); // ne sacrifie pas pour moins bien
    })
    .sort((x, y) => niveau === 1
      ? Math.max(y.atk, y.def) - Math.max(x.atk, x.def)
      : y.atk - x.atk);

  const choix = candidats[0];
  if (choix) {
    const sacrifices = [...a.terrain].sort((x, y) => x.atk - y.atk).slice(0, tributs(choix));
    const pos = choix.atk >= menace || choix.atk >= choix.def ? 'atk'
      : 'def';
    d.invoquer(a, choix, pos, sacrifices);
    if (await etape(650)) return;
  }

  // 3. Ajustement des positions (niveaux 2+)
  if (niveau >= 2) {
    for (const c of a.terrain) {
      if (!d.peutChangerPosition(a, c)) continue;
      if (c.pos === 'def' && c.atk > menace) d.changerPosition(a, c);
      else if (c.pos === 'atk' && c.atk < menace && c.def > menace) d.changerPosition(a, c);
    }
    maj();
  }

  // 4. Renforcement
  const lame = a.main.filter(estMagie).find(c => c.magie === 'boost');
  const cibleBoost = a.terrain.filter(c => c.pos === 'atk' && !c.aAttaque).sort((x, y) => y.atk - x.atk)[0];
  if (lame && cibleBoost && d.activerMagie(a, lame, cibleBoost) && await etape(600)) return;

  // 5. Attaques
  const attaquants = a.terrain.filter(c => c.pos === 'atk' && !c.aAttaque).sort((x, y) => y.atk - x.atk);
  for (const att of attaquants) {
    if (!a.terrain.includes(att)) continue;
    let cible: Monstre | null = null;
    if (m.terrain.length) {
      const gagnables = m.terrain.filter(c => att.atk > (c.pos === 'atk' ? c.atk : c.def));
      if (!gagnables.length) continue;
      cible = niveau === 3
        // le boss vise ce qui fait le plus mal : les attaquants d'abord, puis les plus gros
        ? gagnables.sort((x, y) => (y.pos === 'atk' ? 1 : 0) - (x.pos === 'atk' ? 1 : 0) || y.atk - x.atk)[0]
        : gagnables.sort((x, y) => y.atk - x.atk)[0];
    }
    d.attaquer(a, att, cible);
    if (await etape(750)) return;
  }
}
