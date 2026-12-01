/** Fechas en UTC para que el reto sea el mismo en todo el mundo. */
export function todayUTC(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

/** Lunes (UTC) de la semana de la fecha dada. */
export function weekStartUTC(now = new Date()) {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day);
  return d.toISOString().slice(0, 10);
}

export function msUntilNextUTCDay(now = new Date()) {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return next - now.getTime();
}
