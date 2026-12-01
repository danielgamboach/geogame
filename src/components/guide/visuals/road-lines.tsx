import { c, type LineStyle, type RoadVisual } from "./types";

/** Carretera en perspectiva con líneas central y laterales según el país. */
export function RoadLines({ v, className }: { v: RoadVisual; className?: string }) {
  // Punto de fuga y bordes del asfalto.
  const vx = 100;
  const vy = 8;
  const L = 6;
  const R = 194;
  const B = 120;
  const along = (xBottom: number, t: number) => ({ x: xBottom + (vx - xBottom) * t, y: B + (vy - B) * t });

  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label="Líneas de carretera">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fb2e5" />
          <stop offset="1" stopColor="#cfe3f5" />
        </linearGradient>
      </defs>
      <rect width="200" height="120" fill="url(#sky)" />
      <rect y="40" width="200" height="80" fill="#7a9a5a" />
      <polygon points={`${L},${B} ${R},${B} ${vx + 2},${vy} ${vx - 2},${vy}`} fill="#4a4d52" />
      {/* bordes */}
      <Line from={along(L + 10, 0)} to={along(L + 10, 0.97)} color={c(v.edges.color)} style={v.edges.style} />
      <Line from={along(R - 10, 0)} to={along(R - 10, 0.97)} color={c(v.edges.color)} style={v.edges.style} />
      {/* centro */}
      <Line from={along(vx, 0)} to={along(vx, 0.97)} color={c(v.center.color)} style={v.center.style} center />
    </svg>
  );
}

function Line({ from, to, color, style, center }: { from: { x: number; y: number }; to: { x: number; y: number }; color: string; style: LineStyle; center?: boolean }) {
  if (style === "none") return null;
  // Ancho que se estrecha con la distancia: se dibuja como polígono.
  const strip = (offset: number, dashed: boolean, key: string) => {
    const w0 = 3.2;
    const w1 = 0.3;
    const pts = `${from.x + offset - w0 / 2},${from.y} ${from.x + offset + w0 / 2},${from.y} ${to.x + offset * 0.05 + w1 / 2},${to.y} ${to.x + offset * 0.05 - w1 / 2},${to.y}`;
    return dashed ? (
      <g key={key}>
        {Array.from({ length: 7 }).map((_, i) => {
          // Segmentos más cortos hacia el fondo (perspectiva).
          const t0 = 1 - Math.pow(1 - i / 7, 1.6);
          const t1 = 1 - Math.pow(1 - (i + 0.5) / 7, 1.6);
          const p = (t: number, o: number, w: number) => ({ x: from.x + (to.x - from.x) * t + o * (1 - t * 0.95) + w, y: from.y + (to.y - from.y) * t });
          const w = (t: number) => (w0 + (w1 - w0) * t) / 2;
          const a = p(t0, offset, -w(t0));
          const b = p(t0, offset, w(t0));
          const cc = p(t1, offset, w(t1));
          const d = p(t1, offset, -w(t1));
          return <polygon key={i} points={`${a.x},${a.y} ${b.x},${b.y} ${cc.x},${cc.y} ${d.x},${d.y}`} fill={color} />;
        })}
      </g>
    ) : (
      <polygon key={key} points={pts} fill={color} />
    );
  };
  const gap = center ? 3.4 : 0;
  switch (style) {
    case "dashed":
      return strip(0, true, "d");
    case "double":
      return <>{strip(-gap, false, "a")}{strip(gap, false, "b")}</>;
    case "solid-dashed":
      return <>{strip(-gap, false, "a")}{strip(gap, true, "b")}</>;
    default:
      return strip(0, false, "s");
  }
}
