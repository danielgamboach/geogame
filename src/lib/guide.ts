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
  left: { label: "Izquierda", color: "var(--accent)" },
};

export const GENS: Record<string, string> = {
  gen1: "Gen 1",
  gen2: "Gen 2",
  gen3: "Gen 3",
  gen4: "Gen 4",
  lowcam: "Low cam",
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
