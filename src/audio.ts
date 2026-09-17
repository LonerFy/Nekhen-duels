let ctx: AudioContext | null = null;
let muet = false;

export function setMuet(v: boolean) { muet = v; }
export function estMuet() { return muet; }

type Son = 'pas' | 'clic' | 'invoque' | 'coup' | 'magie' | 'victoire' | 'defaite';

const SONS: Record<Son, [number, number, OscillatorType, number][]> = {
  pas: [[180, 0.03, 'square', 0.02]],
  clic: [[520, 0.05, 'triangle', 0.05]],
  invoque: [[330, 0.08, 'triangle', 0.08], [494, 0.12, 'triangle', 0.08]],
  coup: [[120, 0.15, 'sawtooth', 0.12]],
  magie: [[660, 0.08, 'sine', 0.08], [880, 0.08, 'sine', 0.07], [990, 0.12, 'sine', 0.06]],
  victoire: [[392, 0.12, 'triangle', 0.1], [494, 0.12, 'triangle', 0.1], [587, 0.12, 'triangle', 0.1], [784, 0.3, 'triangle', 0.1]],
  defaite: [[300, 0.2, 'sawtooth', 0.08], [220, 0.2, 'sawtooth', 0.08], [150, 0.4, 'sawtooth', 0.08]]
};

export function jouer(son: Son): void {
  if (muet) return;
  try {
    ctx ??= new AudioContext();
    let t = ctx.currentTime;
    for (const [freq, duree, type, vol] of SONS[son]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + duree);
      t += duree * 0.8;
    }
  } catch { /* audio indisponible */ }
}
