import "server-only";
import { cookies } from "next/headers";

/** Zona horaria del usuario (cookie "tz" que pone el navegador). */
export async function getTz() {
  const tz = (await cookies()).get("tz")?.value;
  if (!tz) return undefined;
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return tz;
  } catch {
    return undefined;
  }
}
