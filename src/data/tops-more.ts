import { c } from "./countries";
import type { Top } from "./types";

const R = "2026-12";
const wiki = (lang: "es" | "en", page: string) => ({
  name: `Wikipedia (${lang.toUpperCase()})`,
  url: `https://${lang}.wikipedia.org/wiki/${page}`,
  retrievedAt: R,
});

type SetDef = {
  slug: string;
  es: string;
  en: string;
  descEs: string;
  descEn: string;
  difficulty: 1 | 2 | 3;
  category: Top["category"];
  codes: string;
  page: [lang: "es" | "en", page: string];
  time?: number;
};

/** Tops "sin orden" de países, definidos de forma compacta. */
const SETS: SetDef[] = [
  { slug: "france-borders", es: "Fronteras de Francia", en: "France's neighbours", descEs: "Países con frontera terrestre con la Francia europea.", descEn: "Countries bordering metropolitan France.", difficulty: 2, category: "regions", codes: "BE LU DE CH IT MC ES AD", page: ["en", "Borders_of_France"] },
  { slug: "china-borders", es: "Fronteras de China", en: "China's neighbours", descEs: "Los 14 países con los que limita.", descEn: "The 14 countries it borders.", difficulty: 3, category: "regions", codes: "AF BT IN KZ KP KG LA MN MM NP PK RU TJ VN", page: ["en", "Borders_of_China"], time: 240 },
  { slug: "russia-borders", es: "Fronteras de Rusia", en: "Russia's neighbours", descEs: "Los 14 países con frontera terrestre.", descEn: "The 14 countries with a land border.", difficulty: 3, category: "regions", codes: "NO FI EE LV LT PL BY UA GE AZ KZ CN MN KP", page: ["en", "Borders_of_Russia"], time: 240 },
  { slug: "argentina-borders", es: "Fronteras de Argentina", en: "Argentina's neighbours", descEs: "Los 5 países con los que limita.", descEn: "The 5 countries it borders.", difficulty: 1, category: "regions", codes: "CL BO PY BR UY", page: ["es", "Fronteras_de_Argentina"], time: 75 },
  { slug: "colombia-borders", es: "Fronteras de Colombia", en: "Colombia's neighbours", descEs: "Los 5 países con frontera terrestre.", descEn: "The 5 countries with a land border.", difficulty: 1, category: "regions", codes: "PA VE BR PE EC", page: ["es", "Fronteras_de_Colombia"], time: 75 },
  { slug: "peru-borders", es: "Fronteras de Perú", en: "Peru's neighbours", descEs: "Los 5 países con los que limita.", descEn: "The 5 countries it borders.", difficulty: 1, category: "regions", codes: "EC CO BR BO CL", page: ["es", "Fronteras_del_Per%C3%BA"], time: 75 },
  { slug: "austria-borders", es: "Fronteras de Austria", en: "Austria's neighbours", descEs: "Los 8 países con los que limita.", descEn: "The 8 countries it borders.", difficulty: 2, category: "regions", codes: "DE CZ SK HU SI IT CH LI", page: ["en", "Austria"] },
  { slug: "turkey-borders", es: "Fronteras de Turquía", en: "Turkey's neighbours", descEs: "Los 8 países con frontera terrestre.", descEn: "The 8 countries with a land border.", difficulty: 2, category: "regions", codes: "GR BG GE AM AZ IR IQ SY", page: ["en", "Borders_of_Turkey"] },
  { slug: "saudi-borders", es: "Fronteras de Arabia Saudita", en: "Saudi Arabia's neighbours", descEs: "Los 7 países con frontera terrestre.", descEn: "The 7 countries with a land border.", difficulty: 2, category: "regions", codes: "JO IQ KW QA AE OM YE", page: ["en", "Saudi_Arabia"] },
  { slug: "drc-borders", es: "Fronteras de RD del Congo", en: "DR Congo's neighbours", descEs: "Los 9 países con los que limita.", descEn: "The 9 countries it borders.", difficulty: 3, category: "regions", codes: "CG CF SS UG RW BI TZ ZM AO", page: ["en", "Democratic_Republic_of_the_Congo"], time: 180 },
  { slug: "tanzania-borders", es: "Fronteras de Tanzania", en: "Tanzania's neighbours", descEs: "Los 8 países con los que limita.", descEn: "The 8 countries it borders.", difficulty: 3, category: "regions", codes: "KE UG RW BI CD ZM MW MZ", page: ["en", "Tanzania"], time: 180 },
  { slug: "nordic-countries", es: "Países nórdicos", en: "Nordic countries", descEs: "Los 5 estados soberanos.", descEn: "The 5 sovereign states.", difficulty: 1, category: "regions", codes: "DK FI IS NO SE", page: ["es", "Pa%C3%ADses_n%C3%B3rdicos"], time: 75 },
  { slug: "central-asia", es: "Asia Central", en: "Central Asia", descEs: "Los 5 países que terminan en \"-stán\".", descEn: "The 5 \"-stan\" countries.", difficulty: 2, category: "regions", codes: "KZ KG TJ TM UZ", page: ["es", "Asia_Central"], time: 90 },
  { slug: "arabian-peninsula", es: "Países de la península arábiga", en: "Arabian Peninsula countries", descEs: "Los 7 estados soberanos.", descEn: "The 7 sovereign states.", difficulty: 2, category: "regions", codes: "SA YE OM AE QA BH KW", page: ["en", "Arabian_Peninsula"] },
  { slug: "horn-of-africa", es: "Cuerno de África", en: "Horn of Africa", descEs: "Los 4 países de la región.", descEn: "The 4 countries of the region.", difficulty: 2, category: "regions", codes: "SO ET ER DJ", page: ["es", "Cuerno_de_%C3%81frica"], time: 75 },
  { slug: "portuguese-speaking", es: "Países con portugués oficial", en: "Countries where Portuguese is official", descEs: "Los 9 estados soberanos.", descEn: "All 9 sovereign states.", difficulty: 3, category: "regions", codes: "PT BR AO MZ CV GW ST TL GQ", page: ["es", "Comunidad_de_Pa%C3%ADses_de_Lengua_Portuguesa"], time: 180 },
  { slug: "guinea-countries", es: "Países con \"Guinea\" en el nombre", en: "Countries with \"Guinea\" in the name", descEs: "Son 4. ¿Los recuerdas todos?", descEn: "There are 4. Can you name them all?", difficulty: 2, category: "regions", codes: "GN GW GQ PG", page: ["en", "Guinea_(region)"], time: 60 },
  { slug: "caribbean-islands", es: "Países insulares del Caribe", en: "Caribbean island countries", descEs: "Los 13 estados soberanos insulares.", descEn: "All 13 sovereign island states.", difficulty: 3, category: "regions", codes: "AG BS BB CU DM DO GD HT JM KN LC VC TT", page: ["es", "Caribe_(regi%C3%B3n)"], time: 240 },
  { slug: "oceania", es: "Países de Oceanía", en: "Countries of Oceania", descEs: "Los 14 estados soberanos.", descEn: "All 14 sovereign states.", difficulty: 3, category: "regions", codes: "AU FJ KI MH FM NR NZ PW PG WS SB TO TV VU", page: ["es", "Ocean%C3%ADa"], time: 240 },
  { slug: "asean", es: "Miembros de la ASEAN", en: "ASEAN members", descEs: "Los 11 países del sudeste asiático.", descEn: "The 11 Southeast Asian members.", difficulty: 2, category: "regions", codes: "BN KH ID LA MY MM PH SG TH VN TL", page: ["en", "ASEAN"], time: 180 },
  { slug: "landlocked-africa", es: "Países sin litoral de África", en: "Landlocked countries of Africa", descEs: "Los 16 países africanos sin salida al mar.", descEn: "The 16 African countries without a coastline.", difficulty: 3, category: "regions", codes: "BW BF BI CF TD SZ ET LS MW ML NE RW SS UG ZM ZW", page: ["en", "Landlocked_country"], time: 300 },
  { slug: "un-security-council", es: "Miembros permanentes del Consejo de Seguridad", en: "UN Security Council permanent members", descEs: "Los 5 países con derecho a veto.", descEn: "The 5 countries with veto power.", difficulty: 1, category: "regions", codes: "CN FR RU GB US", page: ["es", "Consejo_de_Seguridad_de_las_Naciones_Unidas"], time: 60 },
  { slug: "g7", es: "Países del G7", en: "G7 countries", descEs: "Las 7 economías del grupo.", descEn: "The group's 7 economies.", difficulty: 1, category: "regions", codes: "CA FR DE IT JP GB US", page: ["es", "G7"], time: 90 },
];

const fromSets: Top[] = SETS.map((d) => ({
  slug: d.slug,
  title: { es: d.es, en: d.en },
  description: { es: d.descEs, en: d.descEn },
  kind: "set",
  difficulty: d.difficulty,
  category: d.category,
  timeLimitSec: d.time ?? 120,
  source: wiki(...d.page),
  items: d.codes.split(" ").map((code) => c(code)),
}));

const ranked: Top[] = [
  {
    slug: "most-populous-south-america",
    title: { es: "Países más poblados de Sudamérica", en: "South America's most populous countries" },
    description: { es: "Los 10 primeros según la ONU (2024).", en: "Top 10 per the UN (2024)." },
    kind: "ranked",
    difficulty: 2,
    category: "countries",
    unit: { es: "habitantes", en: "people" },
    timeLimitSec: 180,
    source: wiki("en", "List_of_South_American_countries_by_population"),
    items: [
      c("BR", 211998573), c("CO", 52886363), c("AR", 45696159), c("PE", 34217848), c("VE", 28405543),
      c("CL", 19764771), c("EC", 18135478), c("BO", 12413315), c("PY", 6929153), c("UY", 3386588),
    ],
  },
  {
    slug: "largest-lakes",
    title: { es: "Los 10 lagos más grandes", en: "The 10 largest lakes" },
    description: { es: "Por superficie.", en: "By surface area." },
    kind: "ranked",
    difficulty: 3,
    category: "nature",
    unit: { es: "km²", en: "km²" },
    timeLimitSec: 240,
    source: wiki("en", "List_of_lakes_by_area"),
    items: [
      { id: "caspian", name: { es: "Mar Caspio", en: "Caspian Sea" }, aliases: ["Caspio", "Caspian"], value: 371000 },
      { id: "superior", name: { es: "Lago Superior", en: "Lake Superior" }, aliases: ["Superior"], value: 82100 },
      { id: "victoria-lake", name: { es: "Lago Victoria", en: "Lake Victoria" }, aliases: ["Victoria"], value: 68870 },
      { id: "huron", name: { es: "Lago Hurón", en: "Lake Huron" }, aliases: ["Huron"], value: 59600 },
      { id: "michigan", name: { es: "Lago Míchigan", en: "Lake Michigan" }, aliases: ["Michigan"], value: 58000 },
      { id: "tanganyika", name: { es: "Lago Tanganica", en: "Lake Tanganyika" }, aliases: ["Tanganica", "Tanganyika", "Tanganika"], value: 32600 },
      { id: "baikal", name: { es: "Lago Baikal", en: "Lake Baikal" }, aliases: ["Baikal", "Baical"], value: 31500 },
      { id: "great-bear", name: { es: "Gran Lago del Oso", en: "Great Bear Lake" }, aliases: ["Gran Oso", "Great Bear", "Lago del Oso"], value: 31000 },
      { id: "malawi-lake", name: { es: "Lago Malaui", en: "Lake Malawi" }, aliases: ["Malawi", "Malaui", "Nyasa"], value: 29500 },
      { id: "great-slave", name: { es: "Gran Lago del Esclavo", en: "Great Slave Lake" }, aliases: ["Gran Esclavo", "Great Slave", "Lago del Esclavo"], value: 27200 },
    ],
  },
  {
    slug: "oceans",
    title: { es: "Los océanos, del más grande al más pequeño", en: "The oceans, largest to smallest" },
    description: { es: "Los 5 océanos del mundo.", en: "The world's 5 oceans." },
    kind: "ranked",
    difficulty: 1,
    category: "nature",
    unit: { es: "km²", en: "km²" },
    timeLimitSec: 60,
    source: wiki("en", "Ocean"),
    items: [
      { id: "pacific", name: { es: "Pacífico", en: "Pacific" }, value: 168723000 },
      { id: "atlantic", name: { es: "Atlántico", en: "Atlantic" }, value: 85133000 },
      { id: "indian", name: { es: "Índico", en: "Indian" }, value: 70560000 },
      { id: "southern", name: { es: "Antártico", en: "Southern" }, aliases: ["Austral", "Glacial Antártico", "Antarctic", "Southern Ocean"], value: 21960000 },
      { id: "arctic", name: { es: "Ártico", en: "Arctic" }, aliases: ["Glacial Ártico"], value: 15558000 },
    ],
  },
  {
    slug: "continents",
    title: { es: "Los continentes por superficie", en: "Continents by area" },
    description: { es: "Los 7 continentes, del más grande al más pequeño.", en: "All 7 continents, largest to smallest." },
    kind: "ranked",
    difficulty: 1,
    category: "nature",
    unit: { es: "km²", en: "km²" },
    timeLimitSec: 75,
    source: wiki("en", "Continent"),
    items: [
      { id: "asia", name: { es: "Asia", en: "Asia" }, value: 44579000 },
      { id: "africa", name: { es: "África", en: "Africa" }, value: 30370000 },
      { id: "north-america", name: { es: "América del Norte", en: "North America" }, aliases: ["Norteamérica", "Norteamerica"], value: 24709000 },
      { id: "south-america", name: { es: "América del Sur", en: "South America" }, aliases: ["Sudamérica", "Suramérica"], value: 17840000 },
      { id: "antarctica", name: { es: "Antártida", en: "Antarctica" }, aliases: ["Antartica"], value: 14200000 },
      { id: "europe", name: { es: "Europa", en: "Europe" }, value: 10180000 },
      { id: "oceania-cont", name: { es: "Oceanía", en: "Oceania" }, aliases: ["Australia"], value: 8600000 },
    ],
  },
];

export const MORE_TOPS: Top[] = [...fromSets, ...ranked];
