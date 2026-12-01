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

export type GuardrailVisual = {
  type: "guardrail";
  /** A: W redondeada; B: W cuadrada; B_thin: B delgado (escalonado). */
  profile: "A" | "B" | "B_thin";
  /** Color(es) del reflector; "a_b" alterna dos colores. "none" o vacío: sin reflector. */
  reflector?: string;
  shape?: "rect" | "circle" | "triangle" | "paddle";
  steel?: "galvanized" | "rusty" | "painted";
};

export type Visual = PedestrianVisual | BollardVisual | RoadVisual | GuardrailVisual;

/** Visual de la pista: la guardada o, si no hay, la que se deriva de sus propiedades. */
export function visualOf(cl: { topic_slug: string; visual: Visual | null; props?: Record<string, string> | null }): Visual | null {
  if (cl.visual) return cl.visual;
  const p = cl.props;
  if (cl.topic_slug === "guardarrailes" && p?.profile) {
    const profile = p.profile === "AB" ? "A" : (p.profile as GuardrailVisual["profile"]);
    if (!["A", "B", "B_thin"].includes(profile)) return null;
    return { type: "guardrail", profile, reflector: p.reflector, shape: (p.reflector_shape as GuardrailVisual["shape"]) || undefined };
  }
  return null;
}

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

