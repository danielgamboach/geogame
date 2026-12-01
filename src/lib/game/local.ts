/** Progreso local para invitados (y racha visible sin cuenta). */
export type LocalPlay = {
  mode: string; slug: string; date?: string; score: number; found: number; total: number; at: number;
  foundIds?: string[]; reason?: "perfect" | "time" | "gaveup"; errors?: number; durationMs?: number; bonus?: number;
};
const KEY = "geogame:plays";

export function readLocalPlays(): LocalPlay[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function recordLocalPlay(p: Omit<LocalPlay, "at">) {
  try {
    const plays = readLocalPlays();
    plays.push({ ...p, at: Date.now() });
    localStorage.setItem(KEY, JSON.stringify(plays.slice(-300)));
  } catch {
    // almacenamiento no disponible
  }
}

/** Días consecutivos (UTC) con reto diario jugado, terminando hoy o ayer. */
export function streakFromDates(dates: string[], today: string) {
  const set = new Set(dates);
  const d = new Date(today + "T00:00:00Z");
  if (!set.has(today)) d.setUTCDate(d.getUTCDate() - 1);
  let n = 0;
  while (set.has(d.toISOString().slice(0, 10))) {
    n++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return n;
}

export function bestStreak(dates: string[]) {
  const sorted = [...new Set(dates)].sort();
  let best = 0, cur = 0, prev = 0;
  for (const s of sorted) {
    const t = Date.parse(s + "T00:00:00Z");
    cur = prev && t - prev === 86400000 ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = t;
  }
  return best;
}
