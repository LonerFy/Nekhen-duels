/* ══════════════════════════════════════════════════════════════
   PORTRAITS & SPRITES — Les Duellistes de Nekhen
   Direction artistique : anime duel-monsters années 2000
   (traits anguleux, cheveux en pointes structurées, cel-shading
   2 tons, contour épais) croisé avec l'Égypte ancienne
   (khôl, usekh, or / lapis / turquoise).
   Tout est vectoriel (SVG généré), aucune image externe.
   ══════════════════════════════════════════════════════════════ */

import type { PnjId } from './types';

export type PersoId = 'joueur' | PnjId;

const TRAIT = '#140c0a';
const OR = '#e2b04a', OR_C = '#f6d98a', OR_F = '#9c6f1e';
const LAPIS = '#2f5bb8', TURQ = '#3fb3a3', SANG = '#b8433c';

/* ───────────── outils géométriques ───────────── */
const r1 = (n: number) => Math.round(n * 10) / 10;
const rad = (d: number) => (d * Math.PI) / 180;
const pt = (cx: number, cy: number, rx: number, ry: number, a: number): [number, number] =>
  [r1(cx + Math.cos(rad(a)) * rx), r1(cy + Math.sin(rad(a)) * ry)];

/** Pointe = [angle°, longueur, demi-largeur°, courbure] (0° = droite, -90° = haut). */
type Pointe = [number, number, number, number?];

/** Masse de cheveux en pointes autour d'une ellipse — la silhouette « flamme » du genre. */
function masse(cx: number, cy: number, rx: number, ry: number, pointes: Pointe[]): string {
  const p = [...pointes].sort((a, b) => a[0] - b[0]);
  let d = '';
  p.forEach(([a, L, w, k = 0], i) => {
    const [bx1, by1] = pt(cx, cy, rx, ry, a - w);
    const [bx2, by2] = pt(cx, cy, rx, ry, a + w);
    const [tx, ty] = pt(cx, cy, rx + L, ry + L, a + k);
    const [c1x, c1y] = pt(cx, cy, rx + L * .55, ry + L * .55, a - w * .35 + k * .6);
    const [c2x, c2y] = pt(cx, cy, rx + L * .45, ry + L * .45, a + w * .45 + k * .3);
    d += (i === 0 ? `M${bx1} ${by1}` : `L${bx1} ${by1}`) + ` Q${c1x} ${c1y} ${tx} ${ty} Q${c2x} ${c2y} ${bx2} ${by2}`;
  });
  return d + ` L${cx} ${cy + ry * .4} Z`;
}

/** Reflets : une lame claire au cœur de chaque pointe. */
function reflets(cx: number, cy: number, rx: number, ry: number, pointes: Pointe[]): string {
  return pointes.map(([a, L, w, k = 0]) => {
    const [bx, by] = pt(cx, cy, rx + 4, ry + 4, a - w * .2);
    const [mx, my] = pt(cx, cy, rx + L * .45, ry + L * .45, a + k * .4 - w * .15);
    const [tx, ty] = pt(cx, cy, rx + L * .8, ry + L * .8, a + k * .8);
    return `M${bx} ${by} Q${mx} ${my} ${tx} ${ty} Q${r1(mx + 2)} ${r1(my + 2)} ${r1(bx + 3)} ${r1(by + 2)} Z`;
  }).join(' ');
}

/** Mèche frontale : [x base gauche, x base droite, x pointe, y pointe, y base]. */
type Meche = [number, number, number, number, number?];
function meches(m: Meche[]): string {
  return m.map(([x1, x2, tx, ty, by = 62]) => {
    const mx = (x1 + x2) / 2;
    return `M${x1} ${by} Q${r1(mx - (tx < mx ? 6 : -2))} ${r1((by + ty) / 2)} ${tx} ${ty} Q${r1(mx + (tx < mx ? 2 : 6))} ${r1((by + ty) / 2 - 2)} ${x2} ${by} Z`;
  }).join(' ');
}

/* ───────────── visage commun ───────────── */
interface Peau { base: string; ombre: string; levre: string }

const VISAGE = 'M70 80 C70 58 83 47 100 47 C117 47 130 58 130 80 L129 99 C128 112 121 123 111 132 L104 139 Q100 142 96 139 L89 132 C79 123 72 112 71 99 Z';

function cou(p: Peau): string {
  return `<path d="M88 122 L87 162 L113 162 L112 122 Z" fill="${p.base}" stroke="${TRAIT}" stroke-width="2"/>
  <path d="M88 126 L112 126 L112 146 Q100 152 88 146 Z" fill="${p.ombre}"/>`;
}

function tete(p: Peau): string {
  return `
  <path d="M71 88 Q63 86 64 96 Q65 108 73 110 Z" fill="${p.base}" stroke="${TRAIT}" stroke-width="2"/>
  <path d="M129 88 Q137 86 136 96 Q135 108 127 110 Z" fill="${p.base}" stroke="${TRAIT}" stroke-width="2"/>
  <path d="M68 94 Q66 99 70 104" stroke="${p.ombre}" stroke-width="2" fill="none"/>
  <path d="M132 94 Q134 99 130 104" stroke="${p.ombre}" stroke-width="2" fill="none"/>
  <path d="${VISAGE}" fill="${p.base}" stroke="${TRAIT}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M130 80 L129 99 C128 112 121 123 111 132 L104 139 Q101 141 100 141 Q110 128 117 114 Q122 103 121 92 Q124 84 130 80 Z" fill="${p.ombre}" opacity=".75"/>
  <path d="M101 103 L97.5 115 Q100 117 103 115.5" fill="none" stroke="${TRAIT}" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M101 104 L103 115 L98 115 Z" fill="${p.ombre}" opacity=".6"/>`;
}

type ModeOeil = 'ouvert' | 'mi' | 'plisse';
interface OptOeil { iris: string; irisF: string; mode: ModeOeil; colere: number; khol?: number; lueur?: boolean }

/** Œil gauche (à l'écran) ; l'œil droit est son miroir. */
function oeil(o: OptOeil, uid: string): string {
  const cx = 86, cy = 97;
  const haut = o.mode === 'plisse' ? 4 : o.mode === 'mi' ? 6 : 8.5;
  const blanc = `M${cx - 12} ${cy + 1} Q${cx - 2} ${cy - haut} ${cx + 10} ${cy - 2} Q${cx} ${cy + 7} ${cx - 12} ${cy + 1} Z`;
  const kh = o.khol ?? 1;
  const paupiere = o.mode === 'mi'
    ? `<path d="M${cx - 13} ${cy} Q${cx - 2} ${cy - 9} ${cx + 11} ${cy - 3} L${cx + 11} ${cy - 1} Q${cx - 1} ${cy - 3.5} ${cx - 13} ${cy + 1.5} Z" fill="url(#${uid}pp)"/>` : '';
  const lueur = o.lueur ? `<ellipse cx="${cx}" cy="${cy}" rx="9" ry="7" fill="${o.iris}" opacity=".35" filter="url(#${uid}glow)"/>` : '';
  return `
  ${lueur}
  <path d="${blanc}" fill="#fbf4e8"/>
  <g clip-path="url(#${uid}oc)">
    <ellipse cx="${cx}" cy="${cy}" rx="5.6" ry="7" fill="url(#${uid}ir)"/>
    <ellipse cx="${cx}" cy="${cy + .5}" rx="2.2" ry="4" fill="${TRAIT}"/>
    <path d="M${cx - 12} ${cy - 3} Q${cx - 2} ${cy - 9} ${cx + 10} ${cy - 4} L${cx + 10} ${cy - 1} Q${cx} ${cy - 5} ${cx - 12} ${cy} Z" fill="${TRAIT}" opacity=".35"/>
    <circle cx="${cx + 2}" cy="${cy - 2.5}" r="1.7" fill="#fff"/>
    <circle cx="${cx - 2.2}" cy="${cy + 3}" r=".8" fill="#fff" opacity=".8"/>
  </g>
  ${paupiere}
  <path d="M${cx - 14} ${cy + 2} Q${cx - 2} ${cy - haut - 1.5} ${cx + 11} ${cy - 3}" fill="none" stroke="${TRAIT}" stroke-width="${2.6 + kh}" stroke-linecap="round"/>
  <path d="M${cx - 13} ${cy + 1.5} L${cx - 22 - kh * 3} ${cy - 3 - kh} L${cx - 12} ${cy + 4} Z" fill="${TRAIT}"/>
  <path d="M${cx - 12} ${cy + 3} Q${cx} ${cy + 8.5} ${cx + 9} ${cy + 1}" fill="none" stroke="${TRAIT}" stroke-width="${.8 + kh * .7}"/>
  <path d="M${cx - 14} ${cy - 10 - o.colere * .5} L${cx + 11} ${cy - 13 + o.colere * 5} L${cx + 11} ${cy - 10 + o.colere * 5} L${cx - 13} ${cy - 7.5} Z" fill="${TRAIT}"/>`;
}

function yeux(o: OptOeil, uid: string): string {
  const g = oeil(o, uid);
  return `${g}<g transform="translate(200 0) scale(-1 1)">${g}</g>`;
}

/** Défs partagées : iris en dégradé, découpe d'œil, lueur. */
function defs(uid: string, o: OptOeil, p: Peau, extra = ''): string {
  const cx = 86, cy = 97;
  const haut = o.mode === 'plisse' ? 4 : o.mode === 'mi' ? 6 : 8.5;
  return `<defs>
  <linearGradient id="${uid}ir" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${o.irisF}"/><stop offset=".55" stop-color="${o.iris}"/><stop offset="1" stop-color="${o.iris}" stop-opacity=".75"/>
  </linearGradient>
  <linearGradient id="${uid}pp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.ombre}"/><stop offset="1" stop-color="${p.base}"/></linearGradient>
  <clipPath id="${uid}oc"><path d="M${cx - 12} ${cy + 1} Q${cx - 2} ${cy - haut} ${cx + 10} ${cy - 2} Q${cx} ${cy + 7} ${cx - 12} ${cy + 1} Z"/></clipPath>
  <filter id="${uid}glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3.2"/></filter>
  <radialGradient id="${uid}fond" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#2b3263"/><stop offset="1" stop-color="#0b0d20"/></radialGradient>
  ${extra}
  </defs>`;
}

/** Usekh : large collier égyptien en bandes concentriques. */
function usekh(couleurs: string[], cy = 150, r0 = 20, pas = 7, ech = .78): string {
  let s = '';
  couleurs.forEach((c, i) => {
    const r = r0 + i * pas;
    s += `<path d="M${100 - r} ${cy} A${r} ${r * ech} 0 0 0 ${100 + r} ${cy}" fill="none" stroke="${c}" stroke-width="${pas - .6}"/>`;
    if (i % 2 === 1) {
      for (let a = 15; a < 170; a += 12) {
        const [x, y] = pt(100, cy, r, r * ech, a);
        s += `<circle cx="${x}" cy="${y}" r="1.1" fill="${OR_C}" opacity=".9"/>`;
      }
    }
  });
  const R = r0 + (couleurs.length - .5) * pas;
  s += `<path d="M${100 - R} ${cy} A${R} ${R * ech} 0 0 0 ${100 + R} ${cy}" fill="none" stroke="${TRAIT}" stroke-width="1.6"/>`;
  for (let a = 18; a < 170; a += 9) {
    const [x, y] = pt(100, cy, R + 1, (R + 1) * ech, a);
    const [x2, y2] = pt(100, cy, R + 6, (R + 6) * ech, a);
    s += `<path d="M${x} ${y} L${x2} ${y2}" stroke="${OR}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  return s;
}

function buste(uid: string, d: string, corps: string, fondTete: string, visage: string, devant: string, nom: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" role="img" aria-label="${nom}">
  ${d}
  <rect width="200" height="220" fill="url(#${uid}fond)"/>
  <g stroke-linejoin="round">
  ${fondTete}
  ${corps}
  ${visage}
  ${devant}
  </g></svg>`;
}

/* ══════════════ LES PERSONNAGES ══════════════ */

/* ── TOI — le duelliste venu d'ailleurs ──
   Cheveux bleu nuit balayés vers l'arrière en grandes pointes,
   deux mèches d'or, bandeau rouge, veste de duel à col haut. */
function joueur(uid: string): string {
  const p: Peau = { base: '#b27a52', ombre: '#83543a', levre: '#8e4f3a' };
  const o: OptOeil = { iris: '#c9342e', irisF: '#5a0f12', mode: 'ouvert', colere: .45, khol: .4 };
  const P: Pointe[] = [
    [178, 14, 16, -16], [-158, 34, 18, -12], [-130, 54, 18, -8], [-102, 64, 18, -3],
    [-74, 60, 18, 4], [-46, 46, 18, 10], [-18, 28, 18, 14], [6, 14, 16, 16]
  ];
  const cheveux = '#1f2b63', ombreC = '#111838', refl = '#4763c2';
  const fond = `<path d="${masse(100, 78, 34, 34, P)}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="${reflets(100, 78, 34, 34, P)}" fill="${refl}" opacity=".9"/>
    <path d="${reflets(100, 78, 34, 34, [[-130, 54, 18, -8], [-74, 60, 18, 4]])}" fill="${OR}" />`;
  const corps = `${cou(p)}
    <path d="M14 220 C18 184 46 170 78 160 L100 176 L122 160 C154 170 182 184 186 220 Z" fill="#1c2142" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="M100 176 L122 160 C154 170 182 184 186 220 L150 220 Q140 190 100 176 Z" fill="#11152e"/>
    <path d="M78 160 L66 140 L74 136 L100 176 Z M122 160 L134 140 L126 136 L100 176 Z" fill="#262c58" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M66 140 L74 136 M134 140 L126 136" stroke="${OR}" stroke-width="2"/>
    <path d="M86 160 L100 176 L114 160 L113 220 L87 220 Z" fill="#0c0e1c"/>
    <path d="M78 160 L100 176 L122 160" fill="none" stroke="${OR}" stroke-width="2.4"/>
    <path d="M88 152 Q100 158 112 152" fill="none" stroke="${OR}" stroke-width="3"/>
    <g transform="translate(100 190)">
      <circle cx="0" cy="-8" r="5" fill="none" stroke="${OR}" stroke-width="2.6"/>
      <path d="M0 -3 L0 14 M-7 3 L7 3" stroke="${OR}" stroke-width="3" stroke-linecap="round"/>
      <path d="M0 -3 L0 14" stroke="${OR_C}" stroke-width="1"/>
    </g>
    <path d="M24 200 Q40 196 52 204" stroke="${OR}" stroke-width="2" fill="none"/>
    <path d="M176 200 Q160 196 148 204" stroke="${OR}" stroke-width="2" fill="none"/>`;
  const visage = `${tete(p)}${yeux(o, uid)}
    <path d="M93 126 Q100 128.5 107 125.5" fill="none" stroke="${TRAIT}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M95 129.5 Q100 131 105 129.5" fill="none" stroke="${p.ombre}" stroke-width="1.4"/>`;
  const devant = `
    <path d="M67 74 C64 52 82 38 100 38 C118 38 136 52 133 74 C126 64 114 60 100 60 C86 60 74 64 67 74 Z" fill="${cheveux}"/>
    <path d="M68 70 Q100 56 132 70 L132 77 Q100 63 68 77 Z" fill="${SANG}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M70 72 Q100 60 130 72" stroke="#e46a5e" stroke-width="1.2" fill="none"/>
    <path d="M132 72 L146 82 L140 86 L150 98 L136 88 L131 77 Z" fill="${SANG}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="${meches([[72, 88, 70, 100, 74], [86, 98, 84, 96, 72], [104, 116, 120, 92, 72], [114, 128, 134, 96, 74]])}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="${meches([[90, 102, 92, 118, 70]])}" fill="${OR}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M95 74 Q94 96 92 114" stroke="${OR_C}" stroke-width="1.6" fill="none"/>
    <path d="M88 80 Q85 88 84 94 M118 80 Q121 86 120 90" stroke="${ombreC}" stroke-width="2" fill="none"/>`;
  return buste(uid, defs(uid, o, p), corps, fond, visage, devant, 'Toi, le duelliste');
}

/* ── ISÂ, LA SCRIBE ──
   Longue chevelure prune aux pointes nettes, frange coupée au
   rasoir, tubes d'or, diadème à goutte de lapis, regard mi-clos. */
function isa(uid: string): string {
  const p: Peau = { base: '#96613f', ombre: '#6c4229', levre: '#7a3f4a' };
  const o: OptOeil = { iris: '#9a5ad0', irisF: '#2e124d', mode: 'mi', colere: -.1, khol: 1.6 };
  const cheveux = '#2b1733', ombreC = '#180c1d', refl = '#b07fc0';
  const longs = `M62 84 C58 46 80 34 100 34 C120 34 142 46 138 84 L146 150 L150 206 L138 196 L132 214 L120 198 L114 220 L86 220 L80 198 L68 214 L62 196 L50 206 L54 150 Z`;
  const fond = `<path d="${longs}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="M64 96 L58 196 L62 196 L70 110 Z M136 96 L142 196 L138 196 L130 110 Z" fill="${refl}" opacity=".55"/>
    <path d="M80 120 L78 200 M120 120 L122 200" stroke="${ombreC}" stroke-width="3"/>`;
  const corps = `${cou(p)}
    <path d="M22 220 C26 186 52 170 84 162 L116 162 C148 170 174 186 178 220 Z" fill="#ece5d3" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="M116 162 C148 170 174 186 178 220 L146 220 Q140 186 116 162 Z" fill="#c9c0a8"/>
    <path d="M60 190 Q80 200 84 220 M140 190 Q120 200 116 220" stroke="#c9c0a8" stroke-width="2" fill="none"/>
    ${usekh([OR, '#7a3f9a', OR, TURQ, '#b07fc0'], 150, 18, 6.5)}`;
  const visage = `${tete(p)}${yeux(o, uid)}
    <path d="M93 126 Q100 124.5 107 126" fill="none" stroke="${TRAIT}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M94.5 127.5 Q100 131 105.5 127.5 Q100 129 94.5 127.5 Z" fill="${p.levre}"/>
    <path d="M80 108 Q86 111 92 108" stroke="${p.ombre}" stroke-width="1" fill="none" opacity=".7"/>`;
  const devant = `
    <path d="M66 82 C62 50 82 38 100 38 C118 38 138 50 134 82 L128 82 L124 74 L118 84 L112 76 L106 84 L100 76 L94 84 L88 76 L82 84 L76 74 L72 82 Z" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2.2"/>
    <path d="M78 48 Q100 40 122 48 L120 52 Q100 45 80 52 Z" fill="${refl}" opacity=".8"/>
    <path d="M68 62 Q100 50 132 62" stroke="${OR}" stroke-width="3" fill="none"/>
    <path d="M68 62 Q100 50 132 62" stroke="${OR_C}" stroke-width="1" fill="none"/>
    <path d="M100 54 L95 62 L100 72 L105 62 Z" fill="${LAPIS}" stroke="${OR}" stroke-width="1.8"/>
    <circle cx="100" cy="63" r="1.6" fill="#b7d0ff"/>
    <path d="M64 84 L58 150 L66 172 L72 150 L72 96 Z" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M136 84 L142 150 L134 172 L128 150 L128 96 Z" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2"/>
    <rect x="59" y="132" width="11" height="9" rx="1.5" fill="${OR}" stroke="${TRAIT}" stroke-width="1.6"/>
    <rect x="130" y="132" width="11" height="9" rx="1.5" fill="${OR}" stroke="${TRAIT}" stroke-width="1.6"/>
    <path d="M60 135 L69 135 M131 135 L140 135" stroke="${OR_F}" stroke-width="1"/>
    <path d="M66 100 L65 146 M134 100 L135 146" stroke="${refl}" stroke-width="1.4" opacity=".8"/>
    <path d="M136 70 L152 40" stroke="#c9a97a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M152 40 L155 34" stroke="${TRAIT}" stroke-width="2.6" stroke-linecap="round"/>`;
  return buste(uid, defs(uid, o, p), corps, fond, visage, devant, 'Isâ, la scribe');
}

/* ── ANHUR, LA SENTINELLE ──
   Cheveux acier courts en plumes dressées, casque-bandeau aux
   ailes de faucon, cicatrice sur l'œil, regard plissé. */
function anhur(uid: string): string {
  const p: Peau = { base: '#62402b', ombre: '#43291b', levre: '#4d2d22' };
  const o: OptOeil = { iris: '#5cc0f0', irisF: '#0f3c5c', mode: 'plisse', colere: .9, khol: 1 };
  const P: Pointe[] = [
    [-165, 16, 13, -12], [-145, 30, 13, -10], [-125, 40, 13, -8], [-105, 46, 13, -4], [-85, 48, 13, 2],
    [-65, 44, 13, 6], [-45, 36, 13, 8], [-25, 24, 13, 12]
  ];
  const cheveux = '#34567c', refl = '#a9cdf0';
  const fond = `<path d="${masse(100, 74, 32, 30, P)}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="${reflets(100, 74, 32, 30, P)}" fill="${refl}" opacity=".85"/>`;
  const aile = `<path d="M70 70 C52 62 34 58 18 62 L30 68 L16 74 L32 78 L20 86 L40 86 L32 96 L56 88 L68 84 Z" fill="${OR}" stroke="${TRAIT}" stroke-width="2.2"/>
    <path d="M30 68 L60 74 M32 78 L60 80 M40 86 L62 84" stroke="${OR_F}" stroke-width="1.6"/>
    <path d="M22 64 Q46 60 68 70" stroke="${OR_C}" stroke-width="1.4" fill="none"/>`;
  const corps = `${cou(p)}
    <path d="M16 220 C20 184 48 170 82 162 L118 162 C152 170 180 184 184 220 Z" fill="#253a5c" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="M118 162 C152 170 180 184 184 220 L150 220 Q144 186 118 162 Z" fill="#17263f"/>
    <path d="M14 196 C18 170 40 160 64 162 C60 176 50 190 34 200 Z" fill="${OR}" stroke="${TRAIT}" stroke-width="2.2"/>
    <path d="M186 196 C182 170 160 160 136 162 C140 176 150 190 166 200 Z" fill="${OR_F}" stroke="${TRAIT}" stroke-width="2.2"/>
    <path d="M22 186 C28 172 42 166 58 166" stroke="${OR_C}" stroke-width="1.4" fill="none"/>
    ${usekh([LAPIS, OR, LAPIS, OR], 150, 20, 7)}`;
  const visage = `${tete(p)}${yeux(o, uid)}
    <path d="M92 127 L108 127" stroke="${TRAIT}" stroke-width="2" stroke-linecap="round"/>
    <path d="M95 131 Q100 132 105 131" stroke="${p.ombre}" stroke-width="1.4" fill="none"/>
    <path d="M76 80 L96 116" stroke="#d99a86" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M78 84 L82 82 M84 94 L88 92 M90 104 L94 102" stroke="#a8604f" stroke-width="1.3"/>
    <path d="M78 116 L84 122 M122 116 L116 122" stroke="${p.ombre}" stroke-width="1.4"/>`;
  const devant = `
    <path d="M67 76 C64 54 82 42 100 42 C118 42 136 54 133 76 C124 66 112 62 100 62 C88 62 76 66 67 76 Z" fill="${cheveux}"/>
    <path d="${meches([[80, 92, 84, 84, 66], [96, 108, 104, 86, 64], [110, 122, 120, 84, 66]])}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M66 70 Q100 58 134 70 L134 78 Q100 66 66 78 Z" fill="${OR}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M100 60 L93 70 L100 80 L107 70 Z" fill="${LAPIS}" stroke="${TRAIT}" stroke-width="1.8"/>
    <path d="M100 64 L96 70 L100 76 L104 70 Z" fill="#9fc3e8"/>
    ${aile}<g transform="translate(200 0) scale(-1 1)">${aile}</g>`;
  return buste(uid, defs(uid, o, p), corps, fond, visage, devant, 'Anhur, la sentinelle');
}

/* ── REKHET, LE MARCHAND ──
   Crinière sable-or en mèches folles, grande mèche sur l'œil,
   capuche pourpre, anneaux et chaînes, sourire en coin. */
function rekhet(uid: string): string {
  const p: Peau = { base: '#c08a5e', ombre: '#92603e', levre: '#8a4e3c' };
  const o: OptOeil = { iris: '#e6a92e', irisF: '#5c3608', mode: 'mi', colere: -.3, khol: 1.2 };
  const P: Pointe[] = [
    [148, 42, 16, 10], [170, 30, 16, 6], [-165, 18, 16, -4], [-15, 18, 16, 4], [10, 30, 16, -6], [32, 42, 16, -10]
  ];
  const cheveux = '#c9a24e', ombreC = '#8f6d2a', refl = '#f3dc96';
  const capuche = `<path d="M40 220 C34 150 44 70 70 44 C86 28 114 28 130 44 C156 70 166 150 160 220 Z" fill="#5a2430" stroke="${TRAIT}" stroke-width="2.6"/>
    <path d="M52 220 C48 156 56 82 78 56 C90 42 110 42 122 56 C144 82 152 156 148 220 Z" fill="#2c0f17"/>
    <path d="M44 150 C44 100 54 70 72 50" stroke="#7d3644" stroke-width="3" fill="none"/>`;
  const fond = `${capuche}<path d="${masse(100, 86, 32, 34, P)}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="${reflets(100, 86, 32, 34, P)}" fill="${refl}" opacity=".85"/>`;
  const corps = `${cou(p)}
    <path d="M30 220 C34 188 56 172 84 164 L116 164 C144 172 166 188 170 220 Z" fill="#7a2e38" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="M100 168 L84 164 C66 180 62 200 64 220 L100 220 Z" fill="#9a4048"/>
    <path d="M86 164 C76 182 72 200 72 220 M114 164 C124 182 128 200 128 220" stroke="${OR}" stroke-width="2.4" fill="none"/>
    <path d="M78 170 Q100 196 122 170" stroke="${OR}" stroke-width="2" fill="none" stroke-dasharray="3 2"/>
    <path d="M74 176 Q100 212 126 176" stroke="${OR}" stroke-width="2" fill="none" stroke-dasharray="3 2"/>
    <circle cx="100" cy="194" r="5" fill="${TURQ}" stroke="${OR}" stroke-width="2"/>
    <path d="M96 210 L104 210 L100 216 Z" fill="${OR}"/>`;
  const visage = `${tete(p)}${yeux(o, uid)}
    <path d="M91 127 Q99 129 104 126 Q108 124 110 120" fill="none" stroke="${TRAIT}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M110 120 L112 118" stroke="${TRAIT}" stroke-width="1.2"/>
    <circle cx="68" cy="114" r="5" fill="none" stroke="${OR}" stroke-width="2.4"/>
    <circle cx="132" cy="114" r="5" fill="none" stroke="${OR}" stroke-width="2.4"/>
    <circle cx="68" cy="119" r="1.6" fill="${TURQ}"/>`;
  const devant = `
    <path d="M66 82 C62 52 82 40 100 40 C118 40 138 52 134 82 C126 68 114 62 100 62 C86 62 74 68 66 82 Z" fill="${cheveux}"/>
    <path d="${meches([[70, 84, 66, 104, 70], [84, 96, 86, 92, 66]])}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M98 64 C112 62 130 70 134 84 C138 100 132 118 124 128 C126 116 124 106 118 98 L120 110 C114 100 108 92 104 88 L104 100 C100 88 98 76 98 64 Z" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2.2"/>
    <path d="M106 68 C120 70 128 82 128 98" stroke="${refl}" stroke-width="2.2" fill="none"/>
    <path d="M104 88 L104 100 M118 98 L120 110" stroke="${ombreC}" stroke-width="1.4"/>
    <path d="M70 60 Q84 50 100 50" stroke="${refl}" stroke-width="2" fill="none"/>
    <path d="M58 84 C54 70 58 52 72 44" stroke="#7d3644" stroke-width="2" fill="none"/>`;
  return buste(uid, defs(uid, o, p), corps, fond, visage, devant, 'Rekhet, le marchand');
}

/* ── NÉFERHOR, GARDIEN DE LA PORTE ──
   Crinière noire en flammes aux pointes d'or, Oudjat lumineux
   au front, larmes de khôl, regard écarlate, manteau à col haut. */
function neferhor(uid: string): string {
  const p: Peau = { base: '#5a3826', ombre: '#3a2216', levre: '#3a1f18' };
  const o: OptOeil = { iris: '#ff4a2a', irisF: '#5c0a04', mode: 'plisse', colere: 1.1, khol: 1.8, lueur: true };
  const P: Pointe[] = [
    [-192, 34, 18, -18], [-165, 62, 18, -12], [-137, 84, 18, -8], [-108, 96, 18, -4],
    [-80, 96, 18, 3], [-51, 84, 18, 8], [-23, 62, 18, 12], [4, 34, 18, 18]
  ];
  const extra = `<linearGradient id="${uid}fl" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#120d14"/><stop offset=".55" stop-color="#1c1222"/><stop offset=".8" stop-color="${OR_F}"/><stop offset="1" stop-color="${OR_C}"/></linearGradient>
    <radialGradient id="${uid}aura" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#7a1a10" stop-opacity=".55"/><stop offset="1" stop-color="#7a1a10" stop-opacity="0"/></radialGradient>`;
  const fond = `<rect width="200" height="220" fill="url(#${uid}aura)"/>
    <path d="${masse(100, 74, 34, 32, P)}" fill="url(#${uid}fl)" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="${reflets(100, 74, 34, 32, P)}" fill="#3a2a44" opacity=".9"/>`;
  const corps = `${cou(p)}
    <path d="M8 220 C12 182 42 166 80 160 L120 160 C158 166 188 182 192 220 Z" fill="#0e0a12" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="M70 168 L50 118 L80 150 Z M130 168 L150 118 L120 150 Z" fill="#1a1020" stroke="${OR}" stroke-width="2"/>
    <path d="M8 220 C12 182 42 166 80 160" stroke="${OR}" stroke-width="2.4" fill="none"/>
    <path d="M192 220 C188 182 158 166 120 160" stroke="${OR}" stroke-width="2.4" fill="none"/>
    ${usekh([OR, SANG, '#120d14', OR, SANG], 150, 20, 6.5)}`;
  const oudjat = `<g transform="translate(100 66)">
      <circle r="9" fill="${OR}" opacity=".5" filter="url(#${uid}glow)"/>
      <path d="M-8 0 Q0 -6 8 0 Q0 5 -8 0 Z" fill="#fff4cf" stroke="${TRAIT}" stroke-width="1.4"/>
      <circle r="2.4" fill="${TRAIT}"/>
      <path d="M-9 -3 Q0 -9 9 -3" stroke="${TRAIT}" stroke-width="1.6" fill="none"/>
      <path d="M-2 4 L-3 10 M3 3 Q6 9 10 8" stroke="${TRAIT}" stroke-width="1.4" fill="none"/>
    </g>`;
  const visage = `${tete(p)}${yeux(o, uid)}
    <path d="M78 103 L76 116 L80 112 M122 103 L124 116 L120 112" stroke="${TRAIT}" stroke-width="2" fill="none" stroke-linejoin="miter"/>
    <path d="M90 125 Q100 131 112 123 L109 126 Q100 130 92 127 Z" fill="${TRAIT}"/>
    <path d="M95 126.5 L96 128.5 L97 126.8 M103 126.6 L104 128.4 L105 126.4" stroke="#f4ead8" stroke-width="1.1" fill="none"/>`;
  const devant = `
    <path d="M66 74 C62 50 82 38 100 38 C118 38 138 50 134 74 C126 64 114 58 100 58 C86 58 74 64 66 74 Z" fill="#140e18"/>
    <path d="M66 62 Q100 48 134 62 L134 72 Q100 58 66 72 Z" fill="${OR}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M70 64 Q100 52 130 64" stroke="${OR_C}" stroke-width="1.2" fill="none"/>
    ${oudjat}
    <path d="${meches([[68, 80, 64, 100, 70], [80, 90, 82, 92, 72], [110, 120, 118, 92, 72], [120, 132, 136, 100, 70]])}" fill="#140e18" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M66 96 L64 100 M134 96 L136 100" stroke="${OR}" stroke-width="2.2" stroke-linecap="round"/>`;
  return buste(uid, defs(uid, o, p, extra), corps, fond, visage, devant, 'Néferhor, gardien de la Porte');
}


/* ── KHAÏ, ENFANT DES QUAIS ──
   Gamin des docks : tignasse brune en petites pointes, bandeau
   turquoise noué, grands yeux ouverts, sourire en coin, tunique rapiécée. */
function khai(uid: string): string {
  const p: Peau = { base: '#a46a44', ombre: '#7a4a2e', levre: '#7d4434' };
  const o: OptOeil = { iris: '#3fb3a3', irisF: '#0d3d38', mode: 'ouvert', colere: -.4, khol: .1 };
  const P: Pointe[] = [
    [175, 14, 16, -10], [-150, 24, 16, -8], [-120, 30, 16, -4], [-90, 32, 16, 0], [-60, 30, 16, 4], [-30, 24, 16, 8], [5, 14, 16, 10]
  ];
  const cheveux = '#3a2418', refl = '#7a5236';
  const fond = `<path d="${masse(100, 80, 34, 32, P)}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="${reflets(100, 80, 34, 32, P)}" fill="${refl}" opacity=".9"/>`;
  const corps = `${cou(p)}
    <path d="M28 220 C32 190 56 174 84 166 L116 166 C144 174 168 190 172 220 Z" fill="#c9b48a" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="M116 166 C144 174 168 190 172 220 L144 220 Q138 190 116 166 Z" fill="#a38e66"/>
    <path d="M84 166 Q100 178 116 166" fill="none" stroke="${TRAIT}" stroke-width="2"/>
    <rect x="52" y="196" width="18" height="14" fill="#8a7550" stroke="${TRAIT}" stroke-width="1.6" transform="rotate(-8 61 203)"/>
    <path d="M56 200 L66 198 M57 205 L67 203" stroke="${TRAIT}" stroke-width="1" stroke-dasharray="2 2"/>
    <path d="M96 168 L100 180 L104 168" stroke="${TURQ}" stroke-width="2.4" fill="none"/>`;
  const visage = `${tete(p)}${yeux(o, uid)}
    <path d="M92 125 Q100 130 108 124" fill="none" stroke="${TRAIT}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M104 126 L107 129" stroke="${TRAIT}" stroke-width="1.2"/>
    <path d="M110 104 l1.5 1 M114 106 l1.5 1 M86 104 l-1.5 1 M90 106 l-1.5 1" stroke="${p.ombre}" stroke-width="1.4"/>
    <path d="M118 116 L126 114" stroke="#d99a86" stroke-width="2" stroke-linecap="round"/>`;
  const devant = `
    <path d="M67 76 C64 54 82 42 100 42 C118 42 136 54 133 76 C124 66 112 62 100 62 C88 62 76 66 67 76 Z" fill="${cheveux}"/>
    <path d="M67 72 Q100 60 133 72 L133 79 Q100 67 67 79 Z" fill="${TURQ}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M132 74 L148 66 L146 74 L152 84 L138 80 Z" fill="${TURQ}" stroke="${TRAIT}" stroke-width="2"/>
    <path d="${meches([[74, 86, 76, 92, 76], [88, 100, 92, 90, 74], [102, 114, 108, 90, 74], [114, 126, 126, 92, 76]])}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2"/>`;
  return buste(uid, defs(uid, o, p), corps, fond, visage, devant, 'Khaï, enfant des quais');
}

/* ── SOBEKHET, PRÊTRESSE DU BASSIN ──
   Coiffe-crocodile en écailles de jade (mâchoire ouverte au-dessus
   du front), longs cheveux vert d'eau, yeux or-vert, collier d'eau. */
function sobekhet(uid: string): string {
  const p: Peau = { base: '#7e5034', ombre: '#5a3622', levre: '#5e2e2a' };
  const o: OptOeil = { iris: '#b8d04a', irisF: '#2e4a0e', mode: 'mi', colere: .2, khol: 1.8 };
  const cheveux = '#1e4a46', refl = '#5fb3a3';
  const longs = `M62 84 C58 50 80 40 100 40 C120 40 142 50 138 84 L150 160 L156 214 L140 200 L130 220 L70 220 L60 200 L44 214 L50 160 Z`;
  const fond = `<path d="${longs}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="M64 100 Q56 160 52 206 M136 100 Q144 160 148 206" stroke="${refl}" stroke-width="2.4" fill="none" opacity=".8"/>
    <path d="M74 120 Q70 170 72 214 M126 120 Q130 170 128 214" stroke="#0f2a28" stroke-width="3" fill="none"/>`;
  const corps = `${cou(p)}
    <path d="M24 220 C28 186 54 170 84 162 L116 162 C146 170 172 186 176 220 Z" fill="#14363a" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="M116 162 C146 170 172 186 176 220 L146 220 Q140 188 116 162 Z" fill="#0c2427"/>
    ${usekh([OR, TURQ, '#1e6a5a', OR, TURQ], 150, 18, 6.5)}
    <path d="M64 206 Q100 196 136 206" stroke="${TURQ}" stroke-width="1.6" fill="none" stroke-dasharray="4 3"/>`;
  const visage = `${tete(p)}${yeux(o, uid)}
    <path d="M93 126 Q100 127 107 126" fill="none" stroke="${TRAIT}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M94.5 127.5 Q100 130.5 105.5 127.5 Q100 128.8 94.5 127.5 Z" fill="${p.levre}"/>
    <path d="M100 112 L100 122" stroke="${OR}" stroke-width="0"/>
    <path d="M84 116 L82 126 M116 116 L118 126" stroke="${TURQ}" stroke-width="1.6" stroke-linecap="round"/>`;
  const ecailles = Array.from({ length: 6 }, (_, i) => `<path d="M${72 + i * 10} ${58 - Math.sin(i / 5 * Math.PI) * 8} q5 -6 10 0" fill="none" stroke="#9fd6a0" stroke-width="1.4"/>`).join('');
  const devant = `
    <path d="M64 80 C60 46 82 30 100 30 C118 30 140 46 136 80 C128 66 116 62 100 62 C84 62 72 66 64 80 Z" fill="#2f6e4a" stroke="${TRAIT}" stroke-width="2.4"/>
    ${ecailles}
    <path d="M70 66 L66 40 Q100 4 134 40 L130 66 Q100 52 70 66 Z" fill="#3c8a5c" stroke="${TRAIT}" stroke-width="2.2"/>
    <path d="M76 42 L82 50 L86 42 L92 50 L96 42 L100 50 L104 42 L108 50 L114 42 L118 50 L124 42" fill="none" stroke="#f4ead8" stroke-width="2"/>
    <circle cx="80" cy="28" r="4.5" fill="#3c8a5c" stroke="${TRAIT}" stroke-width="2"/><circle cx="120" cy="28" r="4.5" fill="#3c8a5c" stroke="${TRAIT}" stroke-width="2"/>
    <ellipse cx="80" cy="28" rx="1.6" ry="2.6" fill="${OR}"/><ellipse cx="120" cy="28" rx="1.6" ry="2.6" fill="${OR}"/>
    <path d="M70 66 Q100 54 130 66" stroke="${OR}" stroke-width="3" fill="none"/>
    <path d="M100 60 L96 66 L100 72 L104 66 Z" fill="${TURQ}" stroke="${OR}" stroke-width="1.6"/>
    <path d="${meches([[70, 82, 66, 96, 70], [118, 130, 134, 96, 70]])}" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2"/>`;
  return buste(uid, defs(uid, o, p), corps, fond, visage, devant, 'Sobekhet, prêtresse du Bassin');
}

/* ── MERET, LA TISSEUSE D'OMBRES ──
   Cheveux blanc d'os en longues lames, voile noir effiloché,
   un œil voilé de fils, lèvres sombres, fils d'ombre aux doigts. */
function meret(uid: string): string {
  const p: Peau = { base: '#8a5c40', ombre: '#5f3c28', levre: '#2a1420' };
  const o: OptOeil = { iris: '#b9b0d8', irisF: '#3a2e5a', mode: 'mi', colere: .1, khol: 2 };
  const cheveux = '#e6e0ea', refl = '#ffffff', ombreC = '#a79fb4';
  const extra = `<linearGradient id="${uid}voile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0810"/><stop offset="1" stop-color="#0b0810" stop-opacity=".15"/></linearGradient>`;
  const voile = `M46 220 C40 150 46 70 70 40 C84 24 116 24 130 40 C154 70 160 150 154 220 Z`;
  const fond = `<path d="${voile}" fill="url(#${uid}voile)" stroke="${TRAIT}" stroke-width="2"/>
    <path d="M58 84 C56 50 80 38 100 38 C120 38 144 50 142 84 L148 140 L152 196 L140 180 L136 206 L124 186 L118 214 L82 214 L76 186 L64 206 L60 180 L48 196 L52 140 Z" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2.4"/>
    <path d="M62 100 L56 186 M138 100 L144 186 M76 120 L76 204 M124 120 L124 204" stroke="${ombreC}" stroke-width="2.4"/>`;
  const fils = [0, 1, 2, 3, 4].map(i => `<path d="M${40 + i * 30} 220 Q${50 + i * 28} ${190 - i * 4} ${60 + i * 24} ${170 + (i % 2) * 8}" stroke="#6a5a8a" stroke-width="1" fill="none" opacity=".8"/>`).join('');
  const corps = `${cou(p)}
    <path d="M24 220 C28 186 54 170 84 162 L116 162 C146 170 172 186 176 220 Z" fill="#141018" stroke="${TRAIT}" stroke-width="2.4"/>
    ${usekh(['#c9c4d6', '#141018', '#c9c4d6', '#5a4a7a'], 150, 18, 6.5)}
    ${fils}`;
  const visage = `${tete(p)}${yeux(o, uid)}
    <path d="M93 126 Q100 124.5 107 126" fill="none" stroke="${TRAIT}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M94.5 127 Q100 131 105.5 127 Q100 128.5 94.5 127 Z" fill="${p.levre}"/>
    <path d="M104 88 L128 92 M104 94 L130 98 M106 100 L128 104" stroke="#3a2e4a" stroke-width="1" opacity=".9"/>
    <path d="M86 104 L86 116 M84 110 L88 110" stroke="${TRAIT}" stroke-width="1.2"/>`;
  const devant = `
    <path d="M64 82 C60 50 82 38 100 38 C118 38 140 50 136 82 L130 70 L124 86 L116 66 L110 88 L104 64 L98 86 L92 64 L86 88 L80 68 L74 86 L70 70 Z" fill="${cheveux}" stroke="${TRAIT}" stroke-width="2.2"/>
    <path d="M78 46 Q100 38 122 46" stroke="${refl}" stroke-width="2" fill="none"/>
    <path d="M60 60 C70 40 90 30 100 30 C110 30 130 40 140 60 L136 64 C126 48 112 40 100 40 C88 40 74 48 64 64 Z" fill="#0b0810" stroke="${TRAIT}" stroke-width="1.6"/>
    <path d="M64 64 L60 74 M76 52 L74 60 M124 52 L126 60 M136 64 L140 74" stroke="#0b0810" stroke-width="2"/>`;
  return buste(uid, defs(uid, o, p, extra), corps, fond, visage, devant, "Meret, la tisseuse d'ombres");
}

const FABRIQUES: Record<PersoId, (uid: string) => string> = { joueur, isa, anhur, rekhet, neferhor, khai, sobekhet, meret };
let compteur = 0;

/** SVG du portrait (identifiants internes uniques à chaque appel). cadre 'tete' = gros plan pour les médaillons. */
export function portrait(id: PersoId, cadre: 'buste' | 'tete' = 'buste'): string {
  const svg = FABRIQUES[id](`p${id}${++compteur}_`);
  return cadre === 'tete' ? svg.replace('viewBox="0 0 200 220"', 'viewBox="40 34 120 132"') : svg;
}

/* ══════════════ SPRITES DE CARTE (chibi 40×60) ══════════════ */
interface StyleSprite {
  peau: string; cheveux: string; refl: string; tenue: string; tenueO: string; accent: string; yeux: string;
  coiffe: 'pointes' | 'longs' | 'plumes' | 'capuche' | 'flammes' | 'croco';
}
const SPRITES: Record<PersoId, StyleSprite> = {
  joueur:   { peau: '#b27a52', cheveux: '#1f2b63', refl: '#4763c2', tenue: '#1c2142', tenueO: '#11152e', accent: SANG, yeux: '#c9342e', coiffe: 'pointes' },
  isa:      { peau: '#96613f', cheveux: '#2b1733', refl: '#b07fc0', tenue: '#ece5d3', tenueO: '#c9c0a8', accent: OR, yeux: '#9a5ad0', coiffe: 'longs' },
  anhur:    { peau: '#62402b', cheveux: '#34567c', refl: '#a9cdf0', tenue: '#253a5c', tenueO: '#17263f', accent: OR, yeux: '#5cc0f0', coiffe: 'plumes' },
  rekhet:   { peau: '#c08a5e', cheveux: '#c9a24e', refl: '#f3dc96', tenue: '#7a2e38', tenueO: '#5a2430', accent: OR, yeux: '#e6a92e', coiffe: 'capuche' },
  khai:     { peau: '#a46a44', cheveux: '#3a2418', refl: '#7a5236', tenue: '#c9b48a', tenueO: '#a38e66', accent: TURQ, yeux: '#3fb3a3', coiffe: 'pointes' },
  sobekhet: { peau: '#7e5034', cheveux: '#1e4a46', refl: '#5fb3a3', tenue: '#14363a', tenueO: '#0c2427', accent: TURQ, yeux: '#b8d04a', coiffe: 'croco' },
  meret:    { peau: '#8a5c40', cheveux: '#e6e0ea', refl: '#ffffff', tenue: '#141018', tenueO: '#0b0810', accent: '#c9c4d6', yeux: '#b9b0d8', coiffe: 'longs' },
  neferhor: { peau: '#5a3826', cheveux: '#140e18', refl: OR, tenue: '#0e0a12', tenueO: '#1a1020', accent: OR, yeux: '#ff4a2a', coiffe: 'flammes' }
};

function coiffeSprite(s: StyleSprite, dos: boolean): [string, string] {
  const T = `stroke="${TRAIT}" stroke-width="1.4" stroke-linejoin="round"`;
  switch (s.coiffe) {
    case 'pointes': return [
      `<path d="M8 26 L4 18 L10 18 L6 8 L14 12 L14 2 L20 9 L26 2 L26 12 L34 8 L30 18 L36 18 L32 26 Z" fill="${s.cheveux}" ${T}/>
       <path d="M14 4 L18 10 M26 4 L23 10" stroke="${OR}" stroke-width="1.6"/>`,
      dos ? `<path d="M9 16 Q20 10 31 16 L32 30 Q20 34 8 30 Z" fill="${s.cheveux}" ${T}/>`
          : `<path d="M10 18 Q20 13 30 18 L30 20 Q20 16 10 20 Z" fill="${s.accent}"/>
             <path d="M11 20 L13 23 L16 20 L19 25 L22 20 L26 23 L29 20" fill="${s.cheveux}" ${T}/>
             <path d="M19 20 L19 25" stroke="${OR}" stroke-width="1.4"/>`];
    case 'longs': return [
      `<path d="M8 22 Q8 8 20 8 Q32 8 32 22 L34 48 L28 44 L26 50 L14 50 L12 44 L6 48 Z" fill="${s.cheveux}" ${T}/>
       <path d="M9 30 L8 46 M31 30 L32 46" stroke="${s.refl}" stroke-width="1"/>`,
      dos ? `<path d="M9 18 Q20 10 31 18 L32 42 L8 42 Z" fill="${s.cheveux}" ${T}/>`
          : `<path d="M10 22 Q10 12 20 12 Q30 12 30 22 L27 22 L25 19 L22 22 L20 19 L18 22 L15 19 L13 22 Z" fill="${s.cheveux}" ${T}/>
             <path d="M11 17 Q20 12 29 17" stroke="${OR}" stroke-width="1.3" fill="none"/>
             <circle cx="20" cy="15" r="1.4" fill="${LAPIS}"/>
             <path d="M9 22 L9 38 M31 22 L31 38" stroke="${s.cheveux}" stroke-width="3"/>
             <rect x="7.5" y="32" width="3" height="3" fill="${OR}"/><rect x="29.5" y="32" width="3" height="3" fill="${OR}"/>`];
    case 'plumes': return [
      `<path d="M9 22 L7 12 L12 14 L12 5 L17 11 L20 3 L23 11 L28 5 L28 14 L33 12 L31 22 Z" fill="${s.cheveux}" ${T}/>
       <path d="M17 11 L19 6 M23 11 L22 6" stroke="${s.refl}" stroke-width="1"/>`,
      `<path d="M9 17 Q20 12 31 17 L31 20 Q20 15 9 20 Z" fill="${OR}" ${T}/>
       <path d="M9 18 L1 14 L4 18 L0 21 L8 21 Z M31 18 L39 14 L36 18 L40 21 L32 21 Z" fill="${OR}" ${T}/>
       ${dos ? `<path d="M10 20 Q20 16 30 20 L30 30 Q20 33 10 30 Z" fill="${s.cheveux}" ${T}/>` : ''}`];
    case 'capuche': return [
      `<path d="M5 44 Q3 14 20 6 Q37 14 35 44 Z" fill="${s.tenueO}" ${T}/>
       <path d="M10 30 L8 40 L12 36 M30 30 L32 40 L28 36" fill="${s.cheveux}" ${T}/>`,
      dos ? `<path d="M7 40 Q6 14 20 9 Q34 14 33 40 Z" fill="${s.tenueO}" ${T}/>`
          : `<path d="M10 22 Q12 12 20 12 Q30 12 31 24 Q29 30 26 32 Q26 26 22 22 L22 26 Q18 22 18 18 L14 24 Z" fill="${s.cheveux}" ${T}/>
             <circle cx="10" cy="28" r="1.6" fill="none" stroke="${OR}" stroke-width="1"/>`];
    case 'croco': return [
      `<path d="M8 22 Q8 8 20 8 Q32 8 32 22 L34 48 L26 46 L14 46 L6 48 Z" fill="${s.cheveux}" ${T}/>`,
      `<path d="M9 20 L8 8 Q20 -2 32 8 L31 20 Q20 14 9 20 Z" fill="#3c8a5c" ${T}/>
       <path d="M12 9 L14 12 L16 9 L18 12 L20 9 L22 12 L24 9 L26 12 L28 9" fill="none" stroke="#f4ead8" stroke-width="1"/>
       <circle cx="13" cy="5" r="1.6" fill="${OR}"/><circle cx="27" cy="5" r="1.6" fill="${OR}"/>
       ${dos ? `<path d="M10 20 L30 20 L31 40 L9 40 Z" fill="${s.cheveux}" ${T}/>` : ''}`];
    case 'flammes': return [
      `<path d="M7 26 L0 16 L7 18 L3 4 L12 12 L13 0 L20 9 L27 0 L28 12 L37 4 L33 18 L40 16 L33 26 Z" fill="${s.cheveux}" ${T}/>
       <path d="M3 4 L6 9 M13 0 L14 6 M27 0 L26 6 M37 4 L34 9 M0 16 L4 17 M40 16 L36 17" stroke="${OR}" stroke-width="2" stroke-linecap="round"/>`,
      dos ? `<path d="M9 16 Q20 10 31 16 L32 30 Q20 34 8 30 Z" fill="${s.cheveux}" ${T}/>`
          : `<path d="M10 17 Q20 13 30 17 L30 20 Q20 16 10 20 Z" fill="${OR}" ${T}/>
             <circle cx="20" cy="17" r="1.6" fill="#fff2c0"/>
             <path d="M10 20 L12 27 L15 21 M30 20 L28 27 L25 21" fill="${s.cheveux}" ${T}/>`];
  }
}

/** Sprite de carte en SVG 40×60 (affiché 20×30 unités de monde). dir : n s e o. */
export function spriteSvg(id: PersoId, dir: 'n' | 's' | 'e' | 'o', pas = 0): string {
  const s = SPRITES[id];
  const dos = dir === 'n';
  const [arriere, avant] = coiffeSprite(s, dos);
  const T = `stroke="${TRAIT}" stroke-width="1.4" stroke-linejoin="round"`;
  const dx = dir === 'e' ? 2 : dir === 'o' ? -2 : 0;
  const jambeG = pas ? 'M14 48 L13 57 L18 57 L18 48' : 'M14 48 L14 57 L18 57 L18 48';
  const jambeD = pas ? 'M22 48 L23 57 L27 57 L26 48' : 'M22 48 L22 57 L26 57 L26 48';
  const visage = dos ? '' : `
    <ellipse cx="${15 + dx}" cy="24" rx="1.8" ry="2.4" fill="${s.yeux}"/>
    <ellipse cx="${25 + dx}" cy="24" rx="1.8" ry="2.4" fill="${s.yeux}"/>
    <path d="M${12.5 + dx} 22 L${17.5 + dx} 21.5 M${22.5 + dx} 21.5 L${27.5 + dx} 22" stroke="${TRAIT}" stroke-width="1.4"/>
    <path d="M${12 + dx} 23.5 L${10 + dx} 22.5 M${28 + dx} 23.5 L${30 + dx} 22.5" stroke="${TRAIT}" stroke-width="1"/>
    <circle cx="${15.6 + dx}" cy="23.2" r=".6" fill="#fff"/><circle cx="${25.6 + dx}" cy="23.2" r=".6" fill="#fff"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 60" width="40" height="60">
  <ellipse cx="20" cy="57" rx="11" ry="3" fill="#000" opacity=".45"/>
  ${arriere}
  <path d="${jambeG} Z" fill="${s.tenueO}" ${T}/><path d="${jambeD} Z" fill="${s.tenueO}" ${T}/>
  <path d="M10 50 Q9 38 14 34 L26 34 Q31 38 30 50 Z" fill="${s.tenue}" ${T}/>
  <path d="M14 34 Q20 40 26 34" fill="none" stroke="${s.accent}" stroke-width="2"/>
  <path d="M10 38 L7 47 M30 38 L33 47" stroke="${s.peau}" stroke-width="3" stroke-linecap="round"/>
  <path d="M7 45 L7 47 M33 45 L33 47" stroke="${OR}" stroke-width="3"/>
  <path d="M10 24 Q10 13 20 13 Q30 13 30 24 Q30 33 20 35 Q10 33 10 24 Z" fill="${s.peau}" ${T}/>
  ${visage}
  ${avant}
  </svg>`;
}

/** Cache d'images prêtes pour le canvas. */
const cache = new Map<string, HTMLImageElement>();
export function spriteImg(id: PersoId, dir: 'n' | 's' | 'e' | 'o', pas = 0): HTMLImageElement {
  const k = `${id}${dir}${pas}`;
  let img = cache.get(k);
  if (!img) {
    img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(spriteSvg(id, dir, pas));
    cache.set(k, img);
  }
  return img;
}
