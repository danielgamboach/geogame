import { c, type BollardVisual, type Reflector } from "./types";

/** Par de bolardos (lado derecho e izquierdo de la vía), estilo del Figma. */
export function Bollard({ v, className }: { v: BollardVisual; className?: string }) {
  return (
    <svg viewBox="0 0 120 160" className={className} role="img" aria-label="Bolardos">
      <Post x={18} v={v} reflector={v.right} label="Derecha" />
      <Post x={68} v={v} reflector={v.left ?? v.right} label="Izquierda" mirror />
    </svg>
  );
}

function Post({ x, v, reflector, mirror }: { x: number; v: BollardVisual; reflector: Reflector; label: string; mirror?: boolean }) {
  const w = 34;
  const body = c(v.body ?? "white");
  const cap = c(v.cap);
  const shape = v.capShape ?? "slant";
  const capBottomL = shape === "slant" ? (mirror ? 70 : 58) : shape === "band" ? 52 : 62;
  const capBottomR = shape === "slant" ? (mirror ? 58 : 70) : shape === "band" ? 52 : 62;
  const capTop = shape === "band" ? 34 : 14;
  return (
    <g>
      <rect x={x} y="14" width={w} height="146" fill={body} />
      <polygon points={`${x},${capTop} ${x + w},${capTop} ${x + w},${capBottomR} ${x},${capBottomL}`} fill={cap} />
      {/* brillo lateral para dar volumen */}
      <rect x={x + w - 5} y="14" width="5" height="146" fill="#000" opacity="0.12" />
      <ReflectorShape r={reflector} cx={x + w / 2} cy={shape === "band" ? 43 : 34} />
    </g>
  );
}

function ReflectorShape({ r, cx, cy }: { r: Reflector; cx: number; cy: number }) {
  const fill = c(r.color);
  switch (r.shape) {
    case "circle":
      return <circle cx={cx} cy={cy} r="7" fill={fill} />;
    case "dots":
      return (
        <>
          <circle cx={cx} cy={cy - 7} r="4.5" fill={fill} />
          <circle cx={cx} cy={cy + 7} r="4.5" fill={fill} />
        </>
      );
    case "strip":
      return <rect x={cx - 13} y={cy - 3} width="26" height="6" fill={fill} />;
    default:
      return <rect x={cx - 5.5} y={cy - 12} width="11" height="24" fill={fill} />;
  }
}
