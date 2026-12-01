import type { Visual } from "@/components/guide/visuals/types";

export type GuideCountry = {
  code: string;
  name_es: string;
  name_en: string;
  kind: "sovereign" | "country" | "dependency" | "disputed" | "lease";
  continent: string | null;
  subregion: string | null;
  driving_side: "left" | "right" | null;
  coverage: "official" | "trekker" | "soon" | "none" | null;
  camera_gens: string[];
  tld: string | null;
  languages: string[];
  lat: number | null;
  lng: number | null;
  notes: string | null;
  alphabet: string[];
  confusables: string[];
};

export type GuideTopic = { slug: string; title: string; description: string | null; icon: string | null; sort: number };
export type GuideClue = {
  id: number;
  topic_slug: string;
  country_code: string;
  title: string | null;
  body: string | null;
  image_url: string | null;
  source_url: string | null;
  visual: Visual | null;
  region: string | null;
  variant: string | null;
  /** Propiedades extra del tema (ver TOPIC_PROPS). */
  props?: Record<string, string> | null;
};

/* Etiquetas y colores ------------------------------------------------------- */

export const COVERAGE: Record<string, { label: string; color: string }> = {
  official: { label: "Cobertura oficial", color: "var(--success)" },
  trekker: { label: "Solo trekker", color: "var(--gold)" },
  soon: { label: "Próximamente", color: "var(--weekly)" },
  none: { label: "Sin cobertura", color: "oklch(0.32 0.03 255)" },
};

export const DRIVING: Record<string, { label: string; color: string }> = {
  right: { label: "Derecha", color: "var(--primary)" },
  left: { label: "Izquierda", color: "var(--coral)" },
};

export type TopicProp = { key: string; label: string; options: Record<string, string>; swatches?: Record<string, string[]> };

/** Propiedades extra por tema. Agregar aquí una nueva la muestra en formularios, fichas, hover y chat. */
export const TOPIC_PROPS: Record<string, TopicProp[]> = {
  "cruces-peatonales": [
    { key: "triangle_edge", label: "Triángulo y borde", options: { touches: "Triángulo toca el borde", no_touch: "Triángulo no toca el borde", na: "No es triángulo" } },
    { key: "figure", label: "Figura", options: { single: "Figura de una sola pieza", separated: "Figura con separaciones" } },
    { key: "hat", label: "Hat club", options: { yes: "Hat club (con sombrero)", no: "Sin sombrero" } },
  ],
  guardarrailes: [
    { key: "profile", label: "Perfil", options: { A: "Perfil A (Armco)", B: "Perfil B (Bethlehem)", B_thin: "Perfil B delgado", AB: "Perfiles A y B" } },
    {
      key: "reflector",
      label: "Reflector",
      options: { red: "Reflector rojo", yellow: "Reflector amarillo", white: "Reflector blanco", orange: "Reflector naranja", orange_red: "Naranja y rojo", white_red: "Blanco y rojo", none: "Sin reflector" },
      // Filtro como círculos de color ("Sin reflector" y "Sin definir" quedan rayados).
      swatches: { red: ["#e01b24"], yellow: ["#f5c800"], white: ["#ffffff"], orange: ["#f08a00"], orange_red: ["#f08a00", "#e01b24"], white_red: ["#ffffff", "#e01b24"], none: [] },
    },
    { key: "reflector_shape", label: "Forma del reflector", options: { rect: "Rectangular", circle: "Circular", triangle: "Triangular", paddle: "Paleta" } },
  ],
};

/** Etiquetas legibles de las propiedades definidas de una pista. */
export function propLabels(topic: string, props?: Record<string, string> | null) {
  return (TOPIC_PROPS[topic] ?? []).flatMap((p) => (props?.[p.key] && p.options[props[p.key]] ? [p.options[props[p.key]]] : []));
}

export const GENS: Record<string, string> = {
  gen1: "Gen 1",
  gen2: "Gen 2",
  gen3: "Gen 3",
  gen4: "Gen 4",
  lowcam: "Low cam",
  smallcam: "Small cam",
  shitcam: "Shit cam",
  trekker: "Trekker",
};

export const KIND: Record<string, string> = {
  sovereign: "Estado soberano",
  country: "País constituyente",
  dependency: "Dependencia",
  disputed: "Territorio en disputa",
  lease: "Arriendo",
};

const CONTINENT_COLORS: Record<string, string> = {
  América: "oklch(0.72 0.17 25)",
  Europa: "oklch(0.78 0.14 215)",
  Asia: "oklch(0.84 0.16 85)",
  África: "oklch(0.75 0.15 150)",
  Oceanía: "oklch(0.72 0.19 300)",
  Antártida: "oklch(0.9 0.02 250)",
};

export type Layer = "coverage" | "driving" | "continent" | "gen4";

export const LAYERS: { id: Layer; label: string }[] = [
  { id: "coverage", label: "Cobertura" },
  { id: "driving", label: "Conducción" },
  { id: "continent", label: "Continente" },
  { id: "gen4", label: "Gen 4" },
];

export const NO_DATA = "oklch(0.24 0.03 255)";

/** Color y valor legible de un país según la capa elegida. */
export function layerValue(c: GuideCountry | undefined, layer: Layer): { color: string; label: string } {
  if (!c) return { color: NO_DATA, label: "Sin datos" };
  switch (layer) {
    case "coverage":
      return c.coverage ? COVERAGE[c.coverage] : { color: NO_DATA, label: "Sin datos" };
    case "driving":
      return c.driving_side ? DRIVING[c.driving_side] : { color: NO_DATA, label: "Sin datos" };
    case "continent":
      return c.continent ? { color: CONTINENT_COLORS[c.continent] ?? NO_DATA, label: c.continent } : { color: NO_DATA, label: "Sin datos" };
    case "gen4":
      return c.camera_gens.includes("gen4")
        ? { color: "var(--success)", label: "Tiene Gen 4" }
        : c.coverage === "official" || c.coverage === "trekker"
          ? { color: "oklch(0.45 0.05 255)", label: "Sin Gen 4" }
          : { color: NO_DATA, label: "Sin cobertura" };
  }
}

export function legendFor(layer: Layer) {
  switch (layer) {
    case "coverage":
      return Object.values(COVERAGE);
    case "driving":
      return Object.values(DRIVING);
    case "continent":
      return Object.entries(CONTINENT_COLORS).map(([label, color]) => ({ label, color }));
    case "gen4":
      return [
        { label: "Tiene Gen 4", color: "var(--success)" },
        { label: "Sin Gen 4", color: "oklch(0.45 0.05 255)" },
      ];
  }
}

/* Variantes y código de color ------------------------------------------------ */

/** Paleta categórica (distinguible sobre fondo oscuro). */
const VARIANT_PALETTE = [
  "oklch(0.78 0.14 215)", // celeste
  "oklch(0.72 0.17 25)", // coral
  "oklch(0.84 0.16 85)", // ámbar
  "oklch(0.75 0.17 145)", // verde
  "oklch(0.7 0.19 300)", // violeta
  "oklch(0.75 0.15 350)", // rosa
  "oklch(0.8 0.12 180)", // turquesa
  "oklch(0.7 0.13 55)", // naranja
  "oklch(0.65 0.1 250)", // azul grisáceo
];

/** Clave de variante de una pista: variante explícita, si no el título. */
export const variantOf = (c: Pick<GuideClue, "variant" | "title">) => c.variant || c.title || "Sin variante";

/** Asigna un color estable a cada variante (ordenadas por frecuencia). */
export function variantColors(clues: Pick<GuideClue, "variant" | "title">[]) {
  const counts = new Map<string, number>();
  for (const c of clues) counts.set(variantOf(c), (counts.get(variantOf(c)) ?? 0) + 1);
  const ordered = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
  return new Map(ordered.map((k, i) => [k, { color: VARIANT_PALETTE[i % VARIANT_PALETTE.length], count: counts.get(k)! }]));
}

export const CONTINENTS = ["América", "Europa", "Asia", "África", "Oceanía"];

/** Solo países con cobertura se muestran como fichas. */
export const hasCoverage = (c: Pick<GuideCountry, "coverage">) => c.coverage === "official" || c.coverage === "trekker" || c.coverage === "soon";

/** Encuadre de cada continente para estudiar (lon/lat: oeste, sur, este, norte). */
export const CONTINENT_BOX: Record<string, [number, number, number, number]> = {
  "América": [-170, -56, -30, 72],
  "Europa": [-25, 34, 45, 71],
  "Asia": [25, -11, 150, 55],
  "África": [-19, -36, 53, 38],
  "Oceanía": [110, -48, 180, 2],
};

export type GuideVariant = { id: number; topic_slug: string; label: string; color: string; sort: number };

/** Colores por variante usando el catálogo del tema; lo que no esté en el catálogo cae a la paleta. */
export function variantColorsFrom(clues: Pick<GuideClue, "variant" | "title">[], catalog: GuideVariant[]) {
  const base = variantColors(clues);
  const byLabel = new Map(catalog.map((v) => [v.label, v.color]));
  const out = new Map<string, { color: string; count: number }>();
  const order = [...base.keys()].sort((a, b) => {
    const ia = catalog.findIndex((v) => v.label === a);
    const ib = catalog.findIndex((v) => v.label === b);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
  });
  for (const k of order) out.set(k, { color: byLabel.get(k) ?? base.get(k)!.color, count: base.get(k)!.count });
  return out;
}
