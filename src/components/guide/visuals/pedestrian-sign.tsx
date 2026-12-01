import { c, type PedestrianVisual } from "./types";

/**
 * Señal de cruce peatonal paramétrica. Reproduce las variantes del Figma:
 * color del panel, triángulo, figura con o sin sombrero, franjas o líneas.
 */
export function PedestrianSign({ v, className }: { v: PedestrianVisual; className?: string }) {
  const H = v.tall ? 140 : 100;
  const pad = v.backing ? 8 : 0;
  const tri = c(v.triangle ?? "white");
  // Triángulo: vértice arriba, base cerca del borde inferior del área cuadrada.
  const top = 14 + pad;
  const baseY = 82;
  const left = 13 + pad / 2;
  const right = 87 - pad / 2;
  const xAt = (y: number, side: -1 | 1) => 50 + side * ((y - top) / (baseY - top)) * ((right - left) / 2);

  return (
    <svg viewBox={`0 0 100 ${H}`} className={className} role="img" aria-label="Señal de cruce peatonal">
      {v.backing && <rect x="0" y="0" width="100" height={H} rx="8" fill={c(v.backing)} />}
      <rect x={1.5 + pad} y={1.5 + pad} width={97 - pad * 2} height={H - 3 - pad * 2} rx="6" fill={c(v.panel)} stroke="#fff" strokeWidth="2.5" />
      <polygon points={`50,${top} ${right},${baseY} ${left},${baseY}`} fill={tri} />
      {v.baseLine && <rect x={left} y={baseY + 4} width={right - left} height="2.5" fill="#fff" />}

      {/* Paso peatonal */}
      {v.crossing.kind === "stripes" && <Stripes n={v.crossing.count} xAt={xAt} />}
      {v.crossing.kind === "dashed" &&
        [64, 75].map((y) => (
          <line key={y} x1={xAt(y, -1) + 3} x2={xAt(y, 1) - 3} y1={y} y2={y} stroke="#111" strokeWidth="2.2" strokeDasharray="4 2.5" />
        ))}
      {v.crossing.kind === "solid" &&
        Array.from({ length: v.crossing.count }).map((_, i) => {
          const y = 72 + i * 5;
          return <line key={i} x1={xAt(y, -1) + 3} x2={xAt(y, 1) - 3} y1={y} y2={y} stroke="#111" strokeWidth="2.2" />;
        })}

      <Walker hat={v.hat} />
    </svg>
  );
}

function Stripes({ n, xAt }: { n: number; xAt: (y: number, side: -1 | 1) => number }) {
  const y1 = 70;
  const y2 = 79;
  const l = xAt(y2, -1) + 4;
  const r = xAt(y2, 1) - 4;
  const gap = (r - l) / (n * 2 - 1);
  // Franjas en perspectiva: ligeramente inclinadas, como en las señales reales.
  return (
    <g fill="#111">
      {Array.from({ length: n }).map((_, i) => {
        const x = l + i * gap * 2;
        return <polygon key={i} points={`${x + 1.2},${y1} ${x + gap + 1.2},${y1} ${x + gap},${y2} ${x},${y2}`} />;
      })}
    </g>
  );
}

/** Figura caminando (silueta simple). */
function Walker({ hat }: { hat?: boolean }) {
  return (
    <g fill="#111" stroke="#111" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="53" cy="33" r="5.4" stroke="none" />
      {hat && (
        <>
          <rect x="46.5" y="27" width="13" height="2.2" rx="0.8" stroke="none" />
          <rect x="49" y="22.5" width="8" height="5.5" rx="1.2" stroke="none" />
        </>
      )}
      {/* torso */}
      <path d="M52 41 L49 55" strokeWidth="7.5" fill="none" />
      {/* brazos */}
      <path d="M51.5 43.5 L44.5 51" strokeWidth="3.6" fill="none" />
      <path d="M52.5 43.5 L58.5 50.5" strokeWidth="3.6" fill="none" />
      {/* piernas */}
      <path d="M48.5 55 L43.5 68" strokeWidth="4.4" fill="none" />
      <path d="M50 55 L56.5 60.5 L58.5 69" strokeWidth="4.4" fill="none" />
    </g>
  );
}
