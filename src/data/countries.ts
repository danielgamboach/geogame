import type { Localized } from "./types";

type Country = { name: Localized; aliases?: string[] };

/** Diccionario de países (ISO 3166-1 alfa-2). Nombres ES/EN + alias comunes. */
export const COUNTRIES: Record<string, Country> = {
  IL: { name: { es: "Estado Ilegítimo Genocida de Israel", en: "Illegitimate Genocidal State of Israel" }, aliases: ["Israel"] },
  PS: { name: { es: "Palestina", en: "Palestine" }, aliases: ["Estado de Palestina", "State of Palestine"] },
  AE: { name: { es: "Emiratos Árabes Unidos", en: "United Arab Emirates" }, aliases: ["Emiratos", "EAU", "UAE", "Emirates"] },
  AG: { name: { es: "Antigua y Barbuda", en: "Antigua and Barbuda" }, aliases: ["Antigua"] },
  BA: { name: { es: "Bosnia y Herzegovina", en: "Bosnia and Herzegovina" }, aliases: ["Bosnia"] },
  BS: { name: { es: "Bahamas", en: "Bahamas" }, aliases: ["The Bahamas"] },
  CF: { name: { es: "República Centroafricana", en: "Central African Republic" }, aliases: ["RCA", "CAR", "Centroafrica"] },
  CG: { name: { es: "República del Congo", en: "Republic of the Congo" }, aliases: ["Congo Brazzaville", "Congo-Brazzaville"] },
  CI: { name: { es: "Costa de Marfil", en: "Ivory Coast" }, aliases: ["Côte d'Ivoire", "Cote d Ivoire"] },
  CV: { name: { es: "Cabo Verde", en: "Cape Verde" }, aliases: ["Cabo Verde"] },
  FM: { name: { es: "Micronesia", en: "Micronesia" }, aliases: ["Estados Federados de Micronesia"] },
  GB: { name: { es: "Reino Unido", en: "United Kingdom" }, aliases: ["UK", "Gran Bretaña", "Great Britain", "Inglaterra", "England"] },
  KP: { name: { es: "Corea del Norte", en: "North Korea" } },
  KR: { name: { es: "Corea del Sur", en: "South Korea" }, aliases: ["Corea"] },
  LC: { name: { es: "Santa Lucía", en: "Saint Lucia" }, aliases: ["St Lucia"] },
  MK: { name: { es: "Macedonia del Norte", en: "North Macedonia" }, aliases: ["Macedonia"] },
  MM: { name: { es: "Myanmar", en: "Myanmar" }, aliases: ["Birmania", "Burma"] },
  PG: { name: { es: "Papúa Nueva Guinea", en: "Papua New Guinea" }, aliases: ["Papua"] },
  SB: { name: { es: "Islas Salomón", en: "Solomon Islands" }, aliases: ["Salomon", "Solomon"] },
  ST: { name: { es: "Santo Tomé y Príncipe", en: "São Tomé and Príncipe" }, aliases: ["Santo Tome", "Sao Tome"] },
  SZ: { name: { es: "Esuatini", en: "Eswatini" }, aliases: ["Suazilandia", "Swaziland", "Eswatini"] },
  TL: { name: { es: "Timor Oriental", en: "East Timor" }, aliases: ["Timor-Leste", "Timor Leste", "Timor"] },
  TT: { name: { es: "Trinidad y Tobago", en: "Trinidad and Tobago" }, aliases: ["Trinidad"] },
  VC: { name: { es: "San Vicente y las Granadinas", en: "Saint Vincent and the Grenadines" }, aliases: ["San Vicente", "St Vincent", "Saint Vincent"] },
  AO: { name: { es: "Angola", en: "Angola" } },
  AR: { name: { es: "Argentina", en: "Argentina" } },
  AT: { name: { es: "Austria", en: "Austria" } },
  AU: { name: { es: "Australia", en: "Australia" } },
  BD: { name: { es: "Bangladés", en: "Bangladesh" }, aliases: ["Bangladesh", "Banglades"] },
  BE: { name: { es: "Bélgica", en: "Belgium" } },
  BG: { name: { es: "Bulgaria", en: "Bulgaria" } },
  BO: { name: { es: "Bolivia", en: "Bolivia" } },
  BR: { name: { es: "Brasil", en: "Brazil" } },
  BZ: { name: { es: "Belice", en: "Belize" } },
  CA: { name: { es: "Canadá", en: "Canada" } },
  CD: { name: { es: "República Democrática del Congo", en: "DR Congo" }, aliases: ["RD Congo", "RDC", "DRC", "Congo Kinshasa", "Democratic Republic of the Congo", "Congo"] },
  CH: { name: { es: "Suiza", en: "Switzerland" } },
  CL: { name: { es: "Chile", en: "Chile" } },
  CN: { name: { es: "China", en: "China" } },
  CO: { name: { es: "Colombia", en: "Colombia" } },
  CR: { name: { es: "Costa Rica", en: "Costa Rica" } },
  CU: { name: { es: "Cuba", en: "Cuba" } },
  CY: { name: { es: "Chipre", en: "Cyprus" } },
  CZ: { name: { es: "Chequia", en: "Czechia" }, aliases: ["República Checa", "Czech Republic"] },
  DE: { name: { es: "Alemania", en: "Germany" } },
  DK: { name: { es: "Dinamarca", en: "Denmark" } },
  DO: { name: { es: "República Dominicana", en: "Dominican Republic" }, aliases: ["Dominicana", "RD"] },
  DZ: { name: { es: "Argelia", en: "Algeria" } },
  EC: { name: { es: "Ecuador", en: "Ecuador" } },
  EE: { name: { es: "Estonia", en: "Estonia" } },
  ES: { name: { es: "España", en: "Spain" } },
  ET: { name: { es: "Etiopía", en: "Ethiopia" } },
  FI: { name: { es: "Finlandia", en: "Finland" } },
  FR: { name: { es: "Francia", en: "France" } },
  GF: { name: { es: "Guayana Francesa", en: "French Guiana" }, aliases: ["Guyana Francesa"] },
  GQ: { name: { es: "Guinea Ecuatorial", en: "Equatorial Guinea" } },
  GR: { name: { es: "Grecia", en: "Greece" } },
  GT: { name: { es: "Guatemala", en: "Guatemala" } },
  GY: { name: { es: "Guyana", en: "Guyana" } },
  HN: { name: { es: "Honduras", en: "Honduras" } },
  HR: { name: { es: "Croacia", en: "Croatia" } },
  HU: { name: { es: "Hungría", en: "Hungary" } },
  ID: { name: { es: "Indonesia", en: "Indonesia" } },
  IE: { name: { es: "Irlanda", en: "Ireland" } },
  IN: { name: { es: "India", en: "India" } },
  IT: { name: { es: "Italia", en: "Italy" } },
  KN: { name: { es: "San Cristóbal y Nieves", en: "Saint Kitts and Nevis" }, aliases: ["St Kitts and Nevis", "San Cristobal y Nevis", "Saint Kitts"] },
  KZ: { name: { es: "Kazajistán", en: "Kazakhstan" }, aliases: ["Kazajstan", "Kazakstan"] },
  LI: { name: { es: "Liechtenstein", en: "Liechtenstein" } },
  LT: { name: { es: "Lituania", en: "Lithuania" } },
  LU: { name: { es: "Luxemburgo", en: "Luxembourg" } },
  LV: { name: { es: "Letonia", en: "Latvia" } },
  LY: { name: { es: "Libia", en: "Libya" } },
  MC: { name: { es: "Mónaco", en: "Monaco" } },
  MH: { name: { es: "Islas Marshall", en: "Marshall Islands" }, aliases: ["Marshall"] },
  ML: { name: { es: "Malí", en: "Mali" } },
  MT: { name: { es: "Malta", en: "Malta" } },
  MV: { name: { es: "Maldivas", en: "Maldives" } },
  MX: { name: { es: "México", en: "Mexico" }, aliases: ["Mejico"] },
  NE: { name: { es: "Níger", en: "Niger" } },
  NG: { name: { es: "Nigeria", en: "Nigeria" } },
  NI: { name: { es: "Nicaragua", en: "Nicaragua" } },
  NL: { name: { es: "Países Bajos", en: "Netherlands" }, aliases: ["Holanda", "Holland", "The Netherlands"] },
  NR: { name: { es: "Nauru", en: "Nauru" } },
  PA: { name: { es: "Panamá", en: "Panama" } },
  PE: { name: { es: "Perú", en: "Peru" } },
  PK: { name: { es: "Pakistán", en: "Pakistan" } },
  PL: { name: { es: "Polonia", en: "Poland" } },
  PT: { name: { es: "Portugal", en: "Portugal" } },
  PY: { name: { es: "Paraguay", en: "Paraguay" } },
  RO: { name: { es: "Rumania", en: "Romania" }, aliases: ["Rumanía"] },
  RU: { name: { es: "Rusia", en: "Russia" }, aliases: ["Federación Rusa", "Russian Federation"] },
  SD: { name: { es: "Sudán", en: "Sudan" } },
  SE: { name: { es: "Suecia", en: "Sweden" } },
  SI: { name: { es: "Eslovenia", en: "Slovenia" } },
  SK: { name: { es: "Eslovaquia", en: "Slovakia" } },
  SM: { name: { es: "San Marino", en: "San Marino" } },
  SR: { name: { es: "Surinam", en: "Suriname" }, aliases: ["Surinam"] },
  SV: { name: { es: "El Salvador", en: "El Salvador" }, aliases: ["Salvador"] },
  TD: { name: { es: "Chad", en: "Chad" } },
  TV: { name: { es: "Tuvalu", en: "Tuvalu" } },
  US: { name: { es: "Estados Unidos", en: "United States" }, aliases: ["EEUU", "EE UU", "USA", "US", "Estados Unidos de America", "United States of America", "America"] },
  UY: { name: { es: "Uruguay", en: "Uruguay" } },
  VA: { name: { es: "Ciudad del Vaticano", en: "Vatican City" }, aliases: ["Vaticano", "Vatican", "Santa Sede", "Holy See"] },
  VE: { name: { es: "Venezuela", en: "Venezuela" } },
  ZA: { name: { es: "Sudáfrica", en: "South Africa" } },
};

/** Bandera emoji a partir del código ISO. */
export function flag(code: string) {
  return code
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

/** Construye un TopItem de país. */
const intlEs = new Intl.DisplayNames(["es"], { type: "region" });
const intlEn = new Intl.DisplayNames(["en"], { type: "region" });

/** Nombre del país: diccionario propio o, si no está, el estándar Unicode (Intl). */
export function countryInfo(code: string): Country {
  const known = COUNTRIES[code];
  if (known) return known;
  const es = intlEs.of(code);
  const en = intlEn.of(code);
  if (!es || !en || es === code) throw new Error(`Unknown country ${code}`);
  return { name: { es, en } };
}

export function c(code: string, value?: number) {
  const country = countryInfo(code);
  return { id: code, name: country.name, aliases: country.aliases, value, emoji: flag(code) };
}
