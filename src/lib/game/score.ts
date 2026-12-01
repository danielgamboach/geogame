/**
 * Puntaje:
 * - 100 por acierto
 * - combo: aciertos seguidos con menos de 8 s entre sí suman +25 por nivel (máx x4)
 * - bonus por tiempo restante si se completa el top (3 pts por segundo)
 */
export const POINTS_PER_HIT = 100;
export const COMBO_WINDOW_MS = 8000;
export const COMBO_STEP = 25;
export const MAX_COMBO = 4;
export const TIME_BONUS_PER_SEC = 3;
/** Cada error resta puntos (el puntaje nunca baja de 0). */
export const MISS_PENALTY = 25;

export function hitPoints(combo: number) {
  return POINTS_PER_HIT + COMBO_STEP * (Math.min(combo, MAX_COMBO) - 1);
}

export function timeBonus(secondsLeft: number) {
  return Math.max(0, Math.floor(secondsLeft)) * TIME_BONUS_PER_SEC;
}
