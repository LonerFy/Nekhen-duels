import { CARTE_MONDE, PNJ } from './data';
import type { Dir, Pnj } from './types';
import { spriteImg } from './portraits';

export const TUILE = 20;
export const LARGEUR = 24;

export interface EtatMonde { x: number; y: number; dir: Dir; battus: Set<string> }

const DELTA: Record<Dir, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };

export function solide(x: number, y: number): boolean {
  const c = CARTE_MONDE[y]?.[x];
  return c === undefined || c === '#' || c === 'T' || c === '~';
}
export const pnjEn = (x: number, y: number): Pnj | undefined => PNJ.find(p => p.x === x && p.y === y);

export function bouger(s: EtatMonde, d: Dir): boolean {
  s.dir = d;
  const [dx, dy] = DELTA[d];
  const nx = s.x + dx, ny = s.y + dy;
  if (solide(nx, ny) || pnjEn(nx, ny)) return false;
  s.x = nx; s.y = ny;
  return true;
}
export function pnjEnFace(s: EtatMonde): Pnj | undefined {
  const [dx, dy] = DELTA[s.dir];
  return pnjEn(s.x + dx, s.y + dy);
}

export function dessiner(ctx: CanvasRenderingContext2D, s: EtatMonde, temps: number): void {
  const T = TUILE;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d1024';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  // Canvas en 2× : la logique reste en tuiles de 20, les sprites gagnent en finesse.
  ctx.setTransform(ctx.canvas.width / (LARGEUR * T), 0, 0, ctx.canvas.width / (LARGEUR * T), 0, 0);
  ctx.imageSmoothingQuality = 'high';
  const vague = Math.floor(temps / 400);

  for (let y = 0; y < CARTE_MONDE.length; y++) for (let x = 0; x < LARGEUR; x++) {
    const c = CARTE_MONDE[y][x], px = x * T, py = y * T;
    if (c === '#') {
      ctx.fillStyle = '#232a4f'; ctx.fillRect(px, py, T, T);
      ctx.strokeStyle = '#171d3b'; ctx.strokeRect(px + .5, py + .5, T - 1, T - 1);
    } else if (c === '~') {
      ctx.fillStyle = '#1b3f77'; ctx.fillRect(px, py, T, T);
      ctx.fillStyle = '#2a5da8'; ctx.fillRect(px + 2, py + 6 + ((x + y + vague) % 3), T - 4, 2);
    } else if (c === 'g') {
      ctx.fillStyle = '#1a2f26'; ctx.fillRect(px, py, T, T);
      ctx.fillStyle = '#2d5c42'; ctx.fillRect(px + 4, py + 5, 3, 9); ctx.fillRect(px + 12, py + 8, 3, 7);
    } else {
      ctx.fillStyle = (x + y) % 2 ? '#141830' : '#161c37'; ctx.fillRect(px, py, T, T);
    }
    if (c === 'T') {
      ctx.fillStyle = '#4a4368'; ctx.fillRect(px + 3, py + 1, T - 6, T - 2);
      ctx.fillStyle = '#d8c093'; ctx.fillRect(px + 2, py, T - 4, 4); ctx.fillRect(px + 2, py + T - 5, T - 4, 4);
    }
  }

  const face = pnjEnFace(s);
  const souffle = Math.floor(temps / 520) % 2;
  // Ordre de profondeur : ce qui est plus bas sur la carte passe devant.
  const acteurs: { y: number; dessin: () => void }[] = PNJ.map(p => ({ y: p.y, dessin: () => {
    const px = p.x * T, py = p.y * T;
    if (face === p) {
      ctx.strokeStyle = '#e2b04a'; ctx.lineWidth = 1;
      ctx.strokeRect(px + 1.5, py + 1.5, T - 3, T - 3);
    }
    ctx.drawImage(spriteImg(p.id, 's'), px, py - 11 + souffle * .5, T, 30);
    if (!s.battus.has(p.id)) {
      const saut = Math.floor(temps / 300) % 2;
      ctx.fillStyle = p.boss ? '#b8433c' : '#e2b04a';
      ctx.font = 'bold 11px serif'; ctx.textAlign = 'center';
      ctx.fillText('!', px + 10, py - 12 - saut);
    }
  } }));
  acteurs.push({ y: s.y + .1, dessin: () => {
    const px = s.x * T, py = s.y * T;
    ctx.drawImage(spriteImg('joueur', s.dir, (s.x + s.y) % 2), px, py - 11, T, 30);
  } });
  acteurs.sort((a, b) => a.y - b.y).forEach(a => a.dessin());
}
