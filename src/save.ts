const CLE = 'nekhen-duels:save:v1';

export interface Sauvegarde { battus: string[]; recompenses: string[]; x: number; y: number; muet: boolean }

export function charger(): Sauvegarde | null {
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return null;
    const s = JSON.parse(brut) as Partial<Sauvegarde>;
    if (!Array.isArray(s.battus) || typeof s.x !== 'number' || typeof s.y !== 'number') return null;
    return { battus: s.battus, recompenses: s.recompenses ?? [], x: s.x, y: s.y, muet: !!s.muet };
  } catch { return null; }
}
export function sauver(s: Sauvegarde): void {
  try { localStorage.setItem(CLE, JSON.stringify(s)); } catch { /* stockage indisponible */ }
}
export function effacer(): void {
  try { localStorage.removeItem(CLE); } catch { /* rien */ }
}
