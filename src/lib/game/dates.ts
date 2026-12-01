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

/** Fecha YYYY-MM-DD en una zona horaria (por defecto, la local del navegador). */
export function todayIn(tz?: string, now = new Date()) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  } catch {
    return todayUTC(now);
  }
}

/** Lunes de la semana local. */
export function weekStartIn(tz?: string, now = new Date()) {
  const d = new Date(todayIn(tz, now) + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** Próxima medianoche local (diario) o próximo lunes local (semanal). */
export function nextReset(mode: "daily" | "weekly", now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  if (mode === "weekly") while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
  return d;
}
