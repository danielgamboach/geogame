// Genera la semilla de la guía (supabase/seed/guide_countries.sql) y el mapa (public/guide/world.json).
// Fuentes: tu Notion "El Mundo" (cobertura, tipo, generaciones de cámara),
//          world-countries (continente, subregión, dominio, idiomas; ODbL),
//          world-atlas / Natural Earth (geometrías; dominio público).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const root = new URL("..", import.meta.url).pathname;
const iso = require("i18n-iso-countries");
const wc = require("world-countries");

// Nombres del Notion sin código ISO directo.
const MANUAL = {
  "British Virgin Islands": "VG", Brunei: "BN", "Christmas Islands": "CX", "Cocos Islands": "CC", "East Timor": "TL",
  "Falkland Islands": "FK", "Federated States of Micronesia": "FM", "French Southern and Antarctic Lands": "TF",
  Laos: "LA", Macau: "MO", Moldova: "MD", "Republic of Macedonia": "MK", "Saint Martin": "MF", "Saint-Barthélemy": "BL",
  "Sint Maarten": "SX", Syria: "SY", "São Tomé and Príncipe": "ST", "The Bahamas": "BS", "United States Virgin Islands": "VI",
  "Vatican City": "VA", Bonaire: "BQ", Kosovo: "XK",
  // Territorios sin código ISO propio: código interno con prefijo X-
  Saba: "X-SABA", "Sint Eustatius": "X-STATIA", Abyei: "X-ABYEI", "Aksai Chin": "X-AKSAI", "Arunachal Pradesh": "X-ARUNACHAL",
  Demchok: "X-DEMCHOK", "Guantanamo Bay Naval Base": "X-GUANTANAMO", "United Nations Buffer Zone in Cyprus": "X-UNBZ",
  "Baker Island": "X-UM-BAKER", "Howland Island": "X-UM-HOWLAND", "Jarvis Island": "X-UM-JARVIS", "Johnston Atoll": "X-UM-JOHNSTON",
  "Kingman Reef": "X-UM-KINGMAN", "Midway Island": "X-UM-MIDWAY", "Navassa Island": "X-UM-NAVASSA", "Palmyra Atoll": "X-UM-PALMYRA",
  "Wake Island": "X-UM-WAKE", "Clipperton Island": "X-CLIPPERTON",
};

// Lado de conducción: países y territorios que conducen por la izquierda.
const LEFT = new Set("AG AI AU BB BD BM BN BS BT BW CC CK CX CY DM FJ FK GB GD GG GY HK ID IE IM IN JE JM JP KE KI KN KY LC LK LS MO MS MT MU MV MW MY MZ NA NF NP NR NU NZ PG PK PN SB SC SG SH SR SZ TC TH TK TL TO TT TV TZ UG VC VG VI WS ZA ZM ZW".split(" "));

const COVERAGE = { "Tiene Cobertura": "official", "Tiene Cobertura Con Trecker": "trekker", "Próximamente": "soon", "No Tiene Cobertura": "none" };
const KIND = { "Sovereign country": "sovereign", Country: "country", Dependency: "dependency", Disputed: "disputed", "Disputed area": "disputed", Lease: "lease", "Estado Genocida": "sovereign", "Estado Ocupado": "sovereign" };
const GEN = { "Gen 1": "gen1", "Gen 2": "gen2", "Gen 3": "gen3", "Gen 4": "gen4", "Low Cam": "lowcam", "Shit Cam": "shitcam", Trekker: "trekker" };

const CONTINENT = { Africa: "África", Americas: "América", Asia: "Asia", Europe: "Europa", Oceania: "Oceanía", Antarctic: "Antártida" };
const SUB = {
  "Northern Africa": "Norte de África", "Western Africa": "África Occidental", "Middle Africa": "África Central", "Eastern Africa": "África Oriental",
  "Southern Africa": "África Austral", "North America": "Norteamérica", "Central America": "Centroamérica", Caribbean: "Caribe",
  "South America": "Sudamérica", "Central Asia": "Asia Central", "Eastern Asia": "Asia Oriental", "South-Eastern Asia": "Sudeste Asiático",
  "Southern Asia": "Asia Meridional", "Western Asia": "Asia Occidental", "Eastern Europe": "Europa del Este", "Northern Europe": "Europa del Norte",
  "Southern Europe": "Europa del Sur", "Western Europe": "Europa Occidental", "Central Europe": "Europa Central", "Southeast Europe": "Sudeste de Europa",
  "Australia and New Zealand": "Australia y Nueva Zelanda", Melanesia: "Melanesia", Micronesia: "Micronesia", Polynesia: "Polinesia",
};
const NAME_OVERRIDE = { HK: "Hong Kong", MO: "Macao", IL: "Estado Ilegítimo Genocida de Israel", PS: "Palestina", XK: "Kosovo", CI: "Costa de Marfil", MM: "Myanmar", TL: "Timor Oriental", CZ: "Chequia", SZ: "Esuatini", CG: "República del Congo", CD: "República Democrática del Congo" };
const CUSTOM_NAMES = {
  "X-SABA": "Saba", "X-STATIA": "San Eustaquio", "X-ABYEI": "Abyei", "X-AKSAI": "Aksai Chin", "X-ARUNACHAL": "Arunachal Pradesh", "X-DEMCHOK": "Demchok",
  "X-GUANTANAMO": "Base naval de Guantánamo", "X-UNBZ": "Zona de amortiguamiento de la ONU (Chipre)", "X-UM-BAKER": "Isla Baker", "X-UM-HOWLAND": "Isla Howland",
  "X-UM-JARVIS": "Isla Jarvis", "X-UM-JOHNSTON": "Atolón Johnston", "X-UM-KINGMAN": "Arrecife Kingman", "X-UM-MIDWAY": "Islas Midway",
  "X-UM-NAVASSA": "Isla de Navaza", "X-UM-PALMYRA": "Atolón Palmyra", "X-UM-WAKE": "Isla Wake", "X-CLIPPERTON": "Isla Clipperton",
};

// Idiomas que Intl no traduce bien desde la fuente.
const LANG_OVERRIDE = { AT: ["alemán"], LA: ["lao"] };

const esRegion = new Intl.DisplayNames(["es"], { type: "region" });
const esLang = new Intl.DisplayNames(["es"], { type: "language" });
const lang = (k) => { try { const n = esLang.of(k); return n && n !== k ? n : null; } catch { return null; } };

const notion = new Map();
for (const row of readFileSync(root + "scripts/data/notion-world.txt", "utf8").trim().split(";;")) {
  const [name, cov, type, gens] = row.split("|");
  const code = MANUAL[name] ?? iso.getAlpha2Code(name, "en");
  if (!code) throw new Error("Sin código: " + name);
  notion.set(code, { name, coverage: COVERAGE[cov] ?? null, kind: KIND[type] ?? null, gens: gens ? JSON.parse(gens).map((g) => GEN[g]).filter(Boolean) : [] });
}

const UN = new Set(readFileSync(root + "src/data/un-codes.txt", "utf8").trim().split(/\s+/));
const codes = new Set([...notion.keys(), ...UN]);
const rows = [];
for (const code of [...codes].sort()) {
  const n = notion.get(code);
  const w = wc.find((x) => x.cca2 === code);
  const name = NAME_OVERRIDE[code] ?? CUSTOM_NAMES[code] ?? (code.startsWith("X-") ? n?.name : esRegion.of(code)) ?? n?.name ?? code;
  rows.push({
    code,
    name_es: name,
    name_en: n?.name ?? w?.name.common ?? code,
    kind: n?.kind ?? (UN.has(code) ? "sovereign" : "country"),
    continent: w ? CONTINENT[w.region] ?? w.region : null,
    subregion: w?.subregion ? SUB[w.subregion] ?? w.subregion : null,
    driving_side: code.startsWith("X-") ? null : LEFT.has(code) ? "left" : "right",
    coverage: n?.coverage ?? null,
    camera_gens: n?.gens ?? [],
    tld: w?.tld?.[0] ?? null,
    languages: LANG_OVERRIDE[code] ?? (w ? Object.keys(w.languages ?? {}).map(lang).filter(Boolean) : []),
    lat: w?.latlng?.[0] ?? null,
    lng: w?.latlng?.[1] ?? null,
  });
}

const q = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a) => `array[${a.map(q).join(",")}]::text[]`;
const sql =
  "-- Generado por scripts/build-guide-seed.mjs. No editar a mano.\n" +
  "insert into public.guide_countries (code, name_es, name_en, kind, continent, subregion, driving_side, coverage, camera_gens, tld, languages, lat, lng) values\n" +
  rows.map((r) => `(${[q(r.code), q(r.name_es), q(r.name_en), q(r.kind), q(r.continent), q(r.subregion), q(r.driving_side), q(r.coverage), arr(r.camera_gens), q(r.tld), arr(r.languages), r.lat ?? "null", r.lng ?? "null"].join(", ")})`).join(",\n") +
  "\non conflict (code) do nothing;\n";
writeFileSync(root + "supabase/seed/guide_countries.sql", sql);

// Mapa del mundo con ids ISO alfa-2 (para colorear por país).
const topo = JSON.parse(readFileSync(root + "node_modules/world-atlas/countries-50m.json", "utf8"));
for (const g of topo.objects.countries.geometries) {
  const a2 = iso.numericToAlpha2(String(g.id ?? "").padStart(3, "0"));
  g.id = a2 ?? (g.properties?.name === "Kosovo" ? "XK" : g.properties?.name === "N. Cyprus" ? "CY" : g.properties?.name === "Somaliland" ? "SO" : `X-${g.properties?.name}`);
  g.properties = { name: g.properties?.name };
}
mkdirSync(root + "public/guide", { recursive: true });
writeFileSync(root + "public/guide/world.json", JSON.stringify(topo));

const counts = rows.reduce((a, r) => ((a[r.coverage ?? "unknown"] = (a[r.coverage ?? "unknown"] ?? 0) + 1), a), {});
console.log(`countries: ${rows.length}`, counts);
