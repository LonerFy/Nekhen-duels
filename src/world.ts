import { PNJ, ZONES } from './data';
import type { Dir, Pnj, Porte, Stele, ZoneId } from './types';
import { spriteImg } from './portraits';

export const TUILE = 20;
export const LARGEUR = 24;

export interface EtatMonde { zone: ZoneId; x: number; y: number; dir: Dir; battus: Set<string> }

const DELTA: Record<Dir, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };
const SOLIDES = new Set(['#', 'T', '~', 'm', 'S', 't', 'G']);

export const carte = (s: EtatMonde) => ZONES[s.zone].carte;

export function solide(s: EtatMonde, x: number, y: number): boolean {
  const c = carte(s)[y]?.[x];
  return c === undefined || SOLIDES.has(c);
}

/** Position actuelle d'un perso (la sentinelle s'écarte une fois battue). */
export const posPnj = (p: Pnj, battus: Set<string>) => (battus.has(p.id) && p.apresPos) || p;

export const pnjsZone = (s: EtatMonde) => PNJ.filter(p => p.zone === s.zone);
export const pnjEn = (s: EtatMonde, x: number, y: number): Pnj | undefined =>
  pnjsZone(s).find(p => { const q = posPnj(p, s.battus); return q.x === x && q.y === y; });

export function bouger(s: EtatMonde, d: Dir): { bouge: boolean; porte?: Porte } {
  s.dir = d;
  const [dx, dy] = DELTA[d];
  const nx = s.x + dx, ny = s.y + dy;
  if (solide(s, nx, ny) || pnjEn(s, nx, ny)) return { bouge: false };
  s.x = nx; s.y = ny;
  const porte = ZONES[s.zone].portes.find(p => p.x === nx && p.y === ny);
  return { bouge: true, porte };
}

function devant(s: EtatMonde): [number, number] {
  const [dx, dy] = DELTA[s.dir];
  return [s.x + dx, s.y + dy];
}
export const pnjEnFace = (s: EtatMonde) => pnjEn(s, ...devant(s));
export function steleEnFace(s: EtatMonde): Stele | undefined {
  const [x, y] = devant(s);
  return ZONES[s.zone].steles.find(t => t.x === x && t.y === y);
}

export function dessiner(ctx: CanvasRenderingContext2D, s: EtatMonde, temps: number): void {
  const T = TUILE;
  const zone = ZONES[s.zone];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d1024';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  // Canvas en 2× : la logique reste en tuiles de 20, les sprites gagnent en finesse.
  ctx.setTransform(ctx.canvas.width / (LARGEUR * T), 0, 0, ctx.canvas.width / (LARGEUR * T), 0, 0);
  ctx.imageSmoothingQuality = 'high';
  const vague = Math.floor(temps / 400);
  const pouls = (Math.sin(temps / 380) + 1) / 2;

  zone.carte.forEach((ligne, y) => [...ligne].forEach((c, x) => {
    const px = x * T, py = y * T;
    ctx.fillStyle = (x + y) % 2 ? zone.teinte : '#141830';
    ctx.fillRect(px, py, T, T);
    switch (c) {
      case '#':
        ctx.fillStyle = '#232a4f'; ctx.fillRect(px, py, T, T);
        ctx.strokeStyle = '#171d3b'; ctx.strokeRect(px + .5, py + .5, T - 1, T - 1);
        break;
      case '~':
        ctx.fillStyle = s.zone === 'bassin' ? '#16485a' : '#1b3f77'; ctx.fillRect(px, py, T, T);
        ctx.fillStyle = s.zone === 'bassin' ? '#2f8a8a' : '#2a5da8'; ctx.fillRect(px + 2, py + 6 + ((x + y + vague) % 3), T - 4, 2);
        break;
      case '=':
        ctx.fillStyle = '#5a4630'; ctx.fillRect(px, py + 2, T, T - 4);
        ctx.fillStyle = '#3d2f20'; for (let i = 3; i < T; i += 5) ctx.fillRect(px + i, py + 2, 1, T - 4);
        break;
      case 'g':
        ctx.fillStyle = '#1a2f26'; ctx.fillRect(px, py, T, T);
        ctx.fillStyle = '#2d5c42'; ctx.fillRect(px + 4, py + 5, 3, 9); ctx.fillRect(px + 12, py + 8, 3, 7);
        break;
      case 'T':
        ctx.fillStyle = '#4a4368'; ctx.fillRect(px + 3, py + 1, T - 6, T - 2);
        ctx.fillStyle = '#d8c093'; ctx.fillRect(px + 2, py, T - 4, 4); ctx.fillRect(px + 2, py + T - 5, T - 4, 4);
        break;
      case 'm': // étal du marché
        ctx.fillStyle = '#4a2a22'; ctx.fillRect(px + 1, py + 6, T - 2, T - 7);
        ctx.fillStyle = x % 2 ? '#b8433c' : '#e2b04a'; ctx.fillRect(px, py + 2, T, 5);
        ctx.fillStyle = '#e0c27a'; ctx.fillRect(px + 4, py + 9, 4, 4); ctx.fillRect(px + 11, py + 10, 3, 3);
        break;
      case 'S': // stèle
        ctx.fillStyle = '#3d3a55'; ctx.beginPath(); ctx.moveTo(px + 4, py + T - 1); ctx.lineTo(px + 4, py + 6);
        ctx.quadraticCurveTo(px + 10, py - 1, px + 16, py + 6); ctx.lineTo(px + 16, py + T - 1); ctx.fill();
        ctx.fillStyle = '#e2b04a'; ctx.fillRect(px + 7, py + 8, 6, 1); ctx.fillRect(px + 7, py + 11, 6, 1); ctx.fillRect(px + 7, py + 14, 4, 1);
        break;
      case 't': // tombe
        ctx.fillStyle = '#2b2838'; ctx.fillRect(px + 3, py + 4, T - 6, T - 5);
        ctx.fillStyle = '#4a4560'; ctx.fillRect(px + 3, py + 4, T - 6, 3);
        ctx.fillStyle = '#7d7898'; ctx.fillRect(px + 9, py + 9, 2, 6); ctx.fillRect(px + 7, py + 11, 6, 2);
        break;
      case 'G': // la Porte des Millénaires
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(px, py, T, T);
        ctx.fillStyle = `rgba(226,176,74,${.35 + pouls * .5})`; ctx.fillRect(px + 2, py + 2, T - 4, T - 2);
        ctx.fillStyle = '#e2b04a'; ctx.fillRect(px, py, T, 3);
        break;
      case 'P': // passage vers une autre zone
        ctx.fillStyle = '#05060f'; ctx.fillRect(px + 2, py + 2, T - 4, T - 4);
        ctx.strokeStyle = `rgba(226,176,74,${.4 + pouls * .6})`; ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 2.5, py + 2.5, T - 5, T - 5);
        break;
    }
  }));

  const face = pnjEnFace(s);
  const souffle = Math.floor(temps / 520) % 2;
  // Ordre de profondeur : ce qui est plus bas sur la carte passe devant.
  const acteurs: { y: number; dessin: () => void }[] = pnjsZone(s).map(p => {
    const q = posPnj(p, s.battus);
    return { y: q.y, dessin: () => {
      const px = q.x * T, py = q.y * T;
      if (face === p) {
        ctx.strokeStyle = '#e2b04a'; ctx.lineWidth = 1;
        ctx.strokeRect(px + 1.5, py + 1.5, T - 3, T - 3);
      }
      ctx.drawImage(spriteImg(p.id, 's'), px, py - 11 + souffle * .5, T, 30);
      if (p.duel !== false && !s.battus.has(p.id)) {
        const saut = Math.floor(temps / 300) % 2;
        ctx.fillStyle = p.boss ? '#b8433c' : '#e2b04a';
        ctx.font = 'bold 11px serif'; ctx.textAlign = 'center';
        ctx.fillText('!', px + 10, py - 12 - saut);
      }
    } };
  });
  acteurs.push({ y: s.y + .1, dessin: () => {
    ctx.drawImage(spriteImg('joueur', s.dir, (s.x + s.y) % 2), s.x * T, s.y * T - 11, T, 30);
  } });
  acteurs.sort((a, b) => a.y - b.y).forEach(a => a.dessin());
}
