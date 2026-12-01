/** Recetas visuales de las pistas. Se guardan como JSON en guide_clues.visual. */

export type PedestrianVisual = {
  type: "pedestrian";
  /** Color del panel (fondo). */
  panel: string;
  /** Color del triángulo. */
  triangle?: "white" | "yellow";
  /** Figura con sombrero (Grecia, Italia, Chequia…). */
  hat?: boolean;
  /** Cómo se dibuja el paso: franjas, líneas punteadas o líneas continuas. */
  crossing: { kind: "stripes"; count: number } | { kind: "dashed" } | { kind: "solid"; count: number };
  /** Panel alargado (Suiza, Liechtenstein). */
  tall?: boolean;
  /** Línea blanca bajo el triángulo (España, Estonia). */
  baseLine?: boolean;
  /** Marco de fondo de otro color (Irlanda: amarillo). */
  backing?: string;
};

export type BollardVisual = {
  type: "bollard";
  body?: string;
  cap: string;
  /** Forma del remate: borde inferior inclinado, recto o franja. */
  capShape?: "slant" | "flat" | "band";
  /** Reflector del lado derecho de la vía y del izquierdo. */
  right: Reflector;
  left?: Reflector;
};

export type Reflector = { color: string; shape: "rect" | "circle" | "dots" | "strip" };

export type LineStyle = "solid" | "dashed" | "double" | "solid-dashed" | "none";

export type RoadVisual = {
  type: "road";
  center: { color: "white" | "yellow"; style: LineStyle };
  edges: { color: "white" | "yellow"; style: LineStyle };
};

export type Visual = PedestrianVisual | BollardVisual | RoadVisual;

export const COLORS: Record<string, string> = {
  white: "#ffffff",
  yellow: "#f5c800",
  black: "#111111",
  red: "#e01b24",
  orange: "#f08a00",
  blue: "#2f6fdd",
  "blue-bright": "#1414ff",
  "blue-light": "#00a3dd",
  "blue-dark": "#0b4a9a",
};

export const c = (v: string | undefined, fallback = "#fff") => (v ? COLORS[v] ?? v : fallback);

/** Receta inicial de cada tipo en el editor. */
export const DEFAULTS: Record<Visual["type"], Visual> = {
  pedestrian: { type: "pedestrian", panel: "blue", crossing: { kind: "stripes", count: 5 } },
  road: { type: "road", center: { color: "white", style: "dashed" }, edges: { color: "white", style: "solid" } },
  bollard: { type: "bollard", cap: "black", capShape: "slant", right: { color: "red", shape: "rect" }, left: { color: "white", shape: "rect" } },
};
