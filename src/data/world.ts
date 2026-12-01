import { COUNTRIES, flag } from "./countries";

export function isCountryCode(code: string) {
  return /^[A-Z]{2}$/.test(code);
}
import type { Locale } from "./types";

/**
 * Todos los países para el autocompletado (193 miembros de la ONU,
 * observadores y algunos territorios que aparecen en tops).
 * Las sugerencias salen de aquí, no de las respuestas, para no delatarlas.
 */
export const WORLD_CODES = (
  "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG MK NO OM PK PW PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA SS ES LK SD SR SE CH SY TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VE VN YE ZM ZW " +
  "VA PS TW XK GF GL PR HK"
).split(" ");

export type WorldCountry = { code: string; label: string; emoji: string; search: string[] };

const cache = new Map<Locale, WorldCountry[]>();

export function worldCountries(locale: Locale): WorldCountry[] {
  const hit = cache.get(locale);
  if (hit) return hit;
  const es = new Intl.DisplayNames(["es"], { type: "region" });
  const en = new Intl.DisplayNames(["en"], { type: "region" });
  const list = WORLD_CODES.map((code) => {
    const known = COUNTRIES[code];
    const nameEs = known?.name.es ?? es.of(code) ?? code;
    const nameEn = known?.name.en ?? en.of(code) ?? code;
    return {
      code,
      label: locale === "es" ? nameEs : nameEn,
      emoji: flag(code),
      search: [nameEs, nameEn, ...(known?.aliases ?? [])],
    };
  }).sort((a, b) => a.label.localeCompare(b.label, locale));
  cache.set(locale, list);
  return list;
}
