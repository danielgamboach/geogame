import type { GuardrailVisual } from "./types";
import { c } from "./types";

/**
 * Perfiles de guardarraíl en sección transversal: [profundidad u, altura v], v de 0 (arriba) a 100 (abajo).
 * u = 0 es la cara más cercana al carro.
 */
const PROFILES: Record<GuardrailVisual["profile"], { pts: [number, number][]; smooth: boolean }> = {
  // Tipo A: W de curvas redondeadas (la más común en Europa).
  A: { smooth: true, pts: [[22, 0], [17, 4], [3, 16], [0, 22], [6, 36], [18, 46], [20, 50], [18, 54], [6, 64], [0, 78], [3, 84], [17, 96], [22, 100]] },
  // Tipo B: W de caras planas y esquinas marcadas.
  B: { smooth: false, pts: [[22, 0], [20, 2], [4, 4], [4, 38], [20, 40], [20, 60], [4, 62], [4, 96], [20, 98], [22, 100]] },
  // Tipo B delgado: perfil escalonado.
  B_thin: { smooth: false, pts: [[10, 0], [10, 24], [6, 26], [0, 28], [0, 70], [4, 73], [12, 76], [12, 100]] },
};

/** Muestra Catmull-Rom para que el tipo A quede curvo. */
function sample(pts: [number, number][], smooth: boolean): [number, number][] {
  if (!smooth) return pts;
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < 6; k++) {
      const t = k / 6, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, cc: number, d: number) => 0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

const W = 400, H = 260;
// Extremo cercano (izquierda, grande) y lejano (derecha, chico) para dar perspectiva.
const near = (u: number, v: number): [number, number] => [70 + u * 2.4, 25 + v * 2.1];
const FAR_K = 0.5;
const far = (u: number, v: number): [number, number] => [330 + u * 2.4 * FAR_K, 130 + (v * 2.1 - 105) * FAR_K - 10];
const lerp = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const STEEL: Record<string, [number, number, number]> = {
  galvanized: [138, 152, 170],
  rusty: [150, 92, 60],
  painted: [70, 110, 90],
};

/** Guardarraíl en perspectiva con reflectores opcionales (color y forma según el país). */
export function Guardrail({ v, className }: { v: GuardrailVisual; className?: string }) {
  const pts = sample(PROFILES[v.profile].pts, PROFILES[v.profile].smooth);
  const base = STEEL[v.steel ?? "galvanized"] ?? STEEL.galvanized;

  // Caras entre segmentos consecutivos del perfil; las más hondas se pintan primero.
  const faces = pts.slice(0, -1).map((p, i) => {
    const q = pts[i + 1];
    const du = q[0] - p[0], dv = q[1] - p[1];
    const len = Math.hypot(du, dv) || 1;
    // Normal hacia el carro; luz desde arriba y de frente.
    const ny = du / len, nu = -dv / len;
    const light = Math.max(0.35, Math.min(1.15, 0.72 - ny * 0.35 - nu * 0.25));
    const fill = `rgb(${base.map((ch) => Math.round(ch * light)).join(",")})`;
    const poly = [near(...p), near(...q), far(...q), far(...p)].map((x) => x.join(",")).join(" ");
    return { depth: (p[0] + q[0]) / 2, poly, fill };
  });
  faces.sort((a, b) => b.depth - a.depth);

  // Reflectores sobre la parte central del riel, donde va el poste.
  const mid = pts.reduce((best, p) => (Math.abs(p[1] - 50) < Math.abs(best[1] - 50) ? p : best), pts[0]);
  // "orange_red" → alterna naranja y rojo.
  const reflColors = v.reflector && v.reflector !== "none" ? v.reflector.split("_").map((x) => c(x)) : [];
  const reflColor = reflColors[0] ?? null;
  const refl = reflColor
    ? [0.12, 0.45, 0.78].map((t, i) => {
        const [x, y] = lerp(near(...mid), far(...mid), t);
        const s = 1 - (1 - FAR_K) * t;
        return { x, y, s, col: reflColors[i % reflColors.length] };
      })
    : [];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={`Guardarraíl tipo ${v.profile}`}>
      {faces.map((f, i) => (
        <polygon key={i} points={f.poly} fill={f.fill} stroke={f.fill} strokeWidth={0.6} strokeLinejoin="round" />
      ))}
      {refl.map(({ x, y, s, col }, i) => {
        const shape = v.shape ?? "rect";
        const stroke = { stroke: "#111", strokeWidth: 1.5 * s };
        if (shape === "circle") return <circle key={i} cx={x} cy={y} r={11 * s} fill={col} {...stroke} />;
        if (shape === "triangle") return <polygon key={i} points={`${x},${y - 13 * s} ${x + 12 * s},${y + 9 * s} ${x - 12 * s},${y + 9 * s}`} fill={col} {...stroke} />;
        if (shape === "paddle")
          return (
            <g key={i}>
              <rect x={x - 2 * s} y={y - 34 * s} width={4 * s} height={28 * s} fill="#222" />
              <rect x={x - 9 * s} y={y - 52 * s} width={18 * s} height={22 * s} rx={3 * s} fill={col} {...stroke} />
            </g>
          );
        return <rect key={i} x={x - 8 * s} y={y - 12 * s} width={16 * s} height={24 * s} rx={2 * s} fill={col} {...stroke} />;
      })}
    </svg>
  );
}
