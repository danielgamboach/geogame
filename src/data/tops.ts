import { c } from "./countries";
import type { Top } from "./types";
import { MORE_TOPS } from "./tops-more";

const WIKI_ES = "Wikipedia (ES)";
const WIKI_EN = "Wikipedia (EN)";
const R = "2026-12";

/**
 * Catálogo de tops. Para agregar uno nuevo basta con sumar un objeto aquí:
 * el reto diario/semanal lo toma automáticamente.
 * Los valores vienen de las listas de Wikipedia citadas en `source`.
 */
const BASE_TOPS: Top[] = [
  {
    slug: "largest-countries-area",
    title: { es: "Los 10 países más grandes", en: "The 10 largest countries" },
    description: { es: "Por superficie total (tierra + agua).", en: "By total area (land + water)." },
    kind: "ranked",
    difficulty: 1,
    category: "countries",
    unit: { es: "km²", en: "km²" },
    timeLimitSec: 180,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/List_of_countries_and_dependencies_by_area", retrievedAt: R },
    items: [
      c("RU", 17098246), c("CA", 9984670), c("US", 9833520), c("CN", 9596961), c("BR", 8515767),
      c("AU", 7692024), c("IN", 3287263), c("AR", 2780400), c("KZ", 2724900), c("DZ", 2381741),
    ],
  },
  {
    slug: "most-populous-countries",
    title: { es: "Los 10 países más poblados", en: "The 10 most populous countries" },
    description: { es: "Según estimaciones de la ONU (2024).", en: "Per UN estimates (2024)." },
    kind: "ranked",
    difficulty: 1,
    category: "countries",
    unit: { es: "habitantes", en: "people" },
    timeLimitSec: 180,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/List_of_countries_and_dependencies_by_population", retrievedAt: R },
    items: [
      c("IN", 1450935791), c("CN", 1419321278), c("US", 345426571), c("ID", 283487931), c("PK", 251269164),
      c("NG", 232679478), c("BR", 211998573), c("BD", 173562364), c("RU", 144820423), c("ET", 132059767),
    ],
  },
  {
    slug: "smallest-countries-area",
    title: { es: "Los 10 países más pequeños", en: "The 10 smallest countries" },
    description: { es: "Estados soberanos con menor superficie.", en: "Sovereign states with the least area." },
    kind: "ranked",
    difficulty: 3,
    category: "countries",
    unit: { es: "km²", en: "km²" },
    timeLimitSec: 240,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/List_of_countries_and_dependencies_by_area", retrievedAt: R },
    items: [
      c("VA", 0.49), c("MC", 2.02), c("NR", 21), c("TV", 26), c("SM", 61),
      c("LI", 160), c("MH", 181), c("KN", 261), c("MV", 300), c("MT", 316),
    ],
  },
  {
    slug: "largest-countries-africa",
    title: { es: "Los 10 países más grandes de África", en: "Africa's 10 largest countries" },
    description: { es: "Por superficie total.", en: "By total area." },
    kind: "ranked",
    difficulty: 2,
    category: "countries",
    unit: { es: "km²", en: "km²" },
    timeLimitSec: 210,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/List_of_African_countries_by_area", retrievedAt: R },
    items: [
      c("DZ", 2381741), c("CD", 2344858), c("SD", 1886068), c("LY", 1759540), c("TD", 1284000),
      c("NE", 1267000), c("AO", 1246700), c("ML", 1240192), c("ZA", 1221037), c("ET", 1104300),
    ],
  },
  {
    slug: "largest-countries-south-america",
    title: { es: "Los 10 países más grandes de Sudamérica", en: "South America's 10 largest countries" },
    description: { es: "Por superficie total.", en: "By total area." },
    kind: "ranked",
    difficulty: 1,
    category: "countries",
    unit: { es: "km²", en: "km²" },
    timeLimitSec: 180,
    source: { name: WIKI_ES, url: "https://es.wikipedia.org/wiki/Anexo:Pa%C3%ADses_de_Am%C3%A9rica_por_superficie", retrievedAt: R },
    items: [
      c("BR", 8515767), c("AR", 2780400), c("PE", 1285216), c("CO", 1141748), c("BO", 1098581),
      c("VE", 916445), c("CL", 756102), c("PY", 406752), c("EC", 283561), c("GY", 214969),
    ],
  },
  {
    slug: "largest-countries-eu",
    title: { es: "Los 10 países más grandes de la UE", en: "The EU's 10 largest countries" },
    description: { es: "Por superficie, solo territorio europeo.", en: "By area, European territory only." },
    kind: "ranked",
    difficulty: 2,
    category: "countries",
    unit: { es: "km²", en: "km²" },
    timeLimitSec: 210,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/Member_state_of_the_European_Union", retrievedAt: R },
    items: [
      c("FR", 551695), c("ES", 505990), c("SE", 450295), c("DE", 357588), c("FI", 338455),
      c("PL", 312696), c("IT", 302068), c("RO", 238397), c("GR", 131957), c("BG", 110994),
    ],
  },
  {
    slug: "longest-rivers",
    title: { es: "Los 10 ríos más largos del mundo", en: "The world's 10 longest rivers" },
    description: { es: "Incluyendo su sistema fluvial principal.", en: "Including their main river system." },
    kind: "ranked",
    difficulty: 2,
    category: "nature",
    unit: { es: "km", en: "km" },
    timeLimitSec: 240,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/List_of_river_systems_by_length", retrievedAt: R },
    items: [
      { id: "nile", name: { es: "Nilo", en: "Nile" }, value: 6650 },
      { id: "amazon", name: { es: "Amazonas", en: "Amazon" }, value: 6400 },
      { id: "yangtze", name: { es: "Yangtsé", en: "Yangtze" }, aliases: ["Yangtze", "Yangtse", "Chang Jiang", "Rio Azul"], value: 6300 },
      { id: "mississippi", name: { es: "Misisipi-Misuri", en: "Mississippi–Missouri" }, aliases: ["Misisipi", "Mississippi", "Misuri", "Missouri"], value: 6275 },
      { id: "yenisei", name: { es: "Yeniséi", en: "Yenisei" }, aliases: ["Yenisei", "Yenisey", "Ienisei"], value: 5539 },
      { id: "yellow", name: { es: "Río Amarillo", en: "Yellow River" }, aliases: ["Amarillo", "Huang He", "Huang Ho", "Yellow"], value: 5464 },
      { id: "ob", name: { es: "Obi-Irtish", en: "Ob–Irtysh" }, aliases: ["Ob", "Obi", "Irtish", "Irtysh"], value: 5410 },
      { id: "parana", name: { es: "Paraná", en: "Paraná" }, aliases: ["Rio de la Plata", "Parana-Rio de la Plata"], value: 4880 },
      { id: "congo", name: { es: "Congo", en: "Congo" }, aliases: ["Zaire"], value: 4700 },
      { id: "amur", name: { es: "Amur", en: "Amur" }, aliases: ["Heilong"], value: 4444 },
    ],
  },
  {
    slug: "highest-mountains",
    title: { es: "Las 10 montañas más altas", en: "The 10 highest mountains" },
    description: { es: "Todas superan los 8.000 metros.", en: "All of them are above 8,000 metres." },
    kind: "ranked",
    difficulty: 3,
    category: "nature",
    unit: { es: "m", en: "m" },
    timeLimitSec: 240,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/List_of_highest_mountains_on_Earth", retrievedAt: R },
    items: [
      { id: "everest", name: { es: "Everest", en: "Everest" }, aliases: ["Monte Everest", "Sagarmatha", "Chomolungma"], value: 8849 },
      { id: "k2", name: { es: "K2", en: "K2" }, aliases: ["Chhogori", "Godwin-Austen"], value: 8611 },
      { id: "kangchenjunga", name: { es: "Kanchenjunga", en: "Kangchenjunga" }, aliases: ["Kangchenjunga", "Kanchenjunga", "Kangchendzonga"], value: 8586 },
      { id: "lhotse", name: { es: "Lhotse", en: "Lhotse" }, value: 8516 },
      { id: "makalu", name: { es: "Makalu", en: "Makalu" }, value: 8485 },
      { id: "cho-oyu", name: { es: "Cho Oyu", en: "Cho Oyu" }, aliases: ["Choyu"], value: 8188 },
      { id: "dhaulagiri", name: { es: "Dhaulagiri", en: "Dhaulagiri" }, aliases: ["Daulagiri"], value: 8167 },
      { id: "manaslu", name: { es: "Manaslu", en: "Manaslu" }, value: 8163 },
      { id: "nanga-parbat", name: { es: "Nanga Parbat", en: "Nanga Parbat" }, value: 8126 },
      { id: "annapurna", name: { es: "Annapurna", en: "Annapurna" }, aliases: ["Anapurna"], value: 8091 },
    ],
  },
  {
    slug: "largest-islands",
    title: { es: "Las 10 islas más grandes", en: "The 10 largest islands" },
    description: { es: "Sin contar Australia (continente).", en: "Excluding Australia (a continent)." },
    kind: "ranked",
    difficulty: 3,
    category: "nature",
    unit: { es: "km²", en: "km²" },
    timeLimitSec: 240,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/List_of_islands_by_area", retrievedAt: R },
    items: [
      { id: "greenland", name: { es: "Groenlandia", en: "Greenland" }, value: 2130800 },
      { id: "new-guinea", name: { es: "Nueva Guinea", en: "New Guinea" }, value: 785753 },
      { id: "borneo", name: { es: "Borneo", en: "Borneo" }, value: 748168 },
      { id: "madagascar", name: { es: "Madagascar", en: "Madagascar" }, value: 587041 },
      { id: "baffin", name: { es: "Isla de Baffin", en: "Baffin Island" }, aliases: ["Baffin"], value: 507451 },
      { id: "sumatra", name: { es: "Sumatra", en: "Sumatra" }, value: 443066 },
      { id: "honshu", name: { es: "Honshu", en: "Honshu" }, aliases: ["Honshū"], value: 227960 },
      { id: "victoria", name: { es: "Isla Victoria", en: "Victoria Island" }, aliases: ["Victoria"], value: 217291 },
      { id: "great-britain", name: { es: "Gran Bretaña", en: "Great Britain" }, aliases: ["Britain", "Bretaña"], value: 209331 },
      { id: "ellesmere", name: { es: "Isla de Ellesmere", en: "Ellesmere Island" }, aliases: ["Ellesmere"], value: 196236 },
    ],
  },
  {
    slug: "central-america",
    title: { es: "Países de Centroamérica", en: "Central American countries" },
    description: { es: "Los 7 países del istmo.", en: "The 7 countries of the isthmus." },
    kind: "set",
    difficulty: 1,
    category: "regions",
    timeLimitSec: 90,
    source: { name: WIKI_ES, url: "https://es.wikipedia.org/wiki/Am%C3%A9rica_Central", retrievedAt: R },
    items: [c("BZ"), c("GT"), c("HN"), c("SV"), c("NI"), c("CR"), c("PA")],
  },
  {
    slug: "south-america",
    title: { es: "Países de Sudamérica", en: "South American countries" },
    description: { es: "Los 12 estados soberanos.", en: "The 12 sovereign states." },
    kind: "set",
    difficulty: 1,
    category: "regions",
    timeLimitSec: 150,
    source: { name: WIKI_ES, url: "https://es.wikipedia.org/wiki/Am%C3%A9rica_del_Sur", retrievedAt: R },
    items: [c("AR"), c("BO"), c("BR"), c("CL"), c("CO"), c("EC"), c("GY"), c("PY"), c("PE"), c("SR"), c("UY"), c("VE")],
  },
  {
    slug: "brazil-borders",
    title: { es: "Fronteras de Brasil", en: "Brazil's neighbours" },
    description: { es: "Todos los territorios con los que limita.", en: "Every territory it borders." },
    kind: "set",
    difficulty: 2,
    category: "regions",
    timeLimitSec: 120,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/Borders_of_Brazil", retrievedAt: R },
    items: [c("AR"), c("BO"), c("CO"), c("GF"), c("GY"), c("PY"), c("PE"), c("SR"), c("UY"), c("VE")],
  },
  {
    slug: "germany-borders",
    title: { es: "Fronteras de Alemania", en: "Germany's neighbours" },
    description: { es: "Los 9 países con los que limita.", en: "The 9 countries it borders." },
    kind: "set",
    difficulty: 2,
    category: "regions",
    timeLimitSec: 120,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/Borders_of_Germany", retrievedAt: R },
    items: [c("DK"), c("PL"), c("CZ"), c("AT"), c("CH"), c("FR"), c("LU"), c("BE"), c("NL")],
  },
  {
    slug: "european-union",
    title: { es: "Miembros de la Unión Europea", en: "European Union members" },
    description: { es: "Los 27 estados miembros.", en: "All 27 member states." },
    kind: "set",
    difficulty: 3,
    category: "regions",
    timeLimitSec: 300,
    source: { name: WIKI_EN, url: "https://en.wikipedia.org/wiki/Member_state_of_the_European_Union", retrievedAt: R },
    items: ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"].map((k) => c(k)),
  },
  {
    slug: "spanish-speaking",
    title: { es: "Países con español como idioma oficial", en: "Countries where Spanish is official" },
    description: { es: "Los 20 estados soberanos.", en: "All 20 sovereign states." },
    kind: "set",
    difficulty: 3,
    category: "regions",
    timeLimitSec: 240,
    source: { name: WIKI_ES, url: "https://es.wikipedia.org/wiki/Hispanoam%C3%A9rica", retrievedAt: R },
    items: ["ES", "MX", "GT", "HN", "SV", "NI", "CR", "PA", "CU", "DO", "CO", "VE", "EC", "PE", "BO", "CL", "AR", "PY", "UY", "GQ"].map((k) => c(k)),
  },
];

export const TOPS: Top[] = [...BASE_TOPS, ...MORE_TOPS];

export const TOPS_BY_SLUG = Object.fromEntries(TOPS.map((t) => [t.slug, t]));

export function getTop(slug: string): Top | undefined {
  return TOPS_BY_SLUG[slug];
}

/** Pool para el reto diario (todo) y semanal (difíciles). */
export const DAILY_POOL = TOPS.filter((t) => t.difficulty <= 2).map((t) => t.slug);
export const WEEKLY_POOL = TOPS.filter((t) => t.difficulty === 3).map((t) => t.slug);
