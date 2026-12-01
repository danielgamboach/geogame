"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import { geoAlbersUsa, geoBounds, geoConicConformal, geoEqualEarth, geoMercator, geoPath, type GeoProjection } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { Topology } from "topojson-specification";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  /** Color de relleno por código ISO (o undefined para "sin datos"). */
  fill: (code: string) => string;
  /** Contenido del tooltip al pasar sobre un país. */
  tooltip: (code: string, name: string) => React.ReactNode;
  onSelect?: (code: string) => void;
  /** Países resaltados (borde brillante). */
  highlight?: Set<string>;
  className?: string;
  /** Mostrar solo estos códigos (p. ej. un continente). El mapa se encuadra en ellos. */
  only?: Set<string>;
  /** Caja [oeste, sur, este, norte] para encuadrar (en vez de ajustarse a las geometrías). */
  box?: [number, number, number, number];
  /** Mapa de regiones de un país (EE. UU., Canadá…) en lugar del mundo. */
  regionsOf?: string;
};

const W = 960;
const H = 500;
let cache: FeatureCollection<Geometry, { name: string }> | null = null;
const regionCache = new Map<string, FeatureCollection<Geometry, { name: string }>>();

/** Proyección adecuada para un conjunto de geometrías, sin cortes en el antimeridiano. */
function projectionFor(fc: FeatureCollection, regionsOf?: string): GeoProjection {
  if (regionsOf === "US") return geoAlbersUsa();
  if (regionsOf === "CA") return geoConicConformal().rotate([96, 0]).parallels([49, 77]);
  if (regionsOf) return geoMercator();
  const [[w], [e]] = geoBounds(fc);
  const span = (e - w + 360) % 360 || 360;
  const center = w + span / 2;
  return geoEqualEarth().rotate([-center, 0]);
}

/** Mapa del mundo en SVG (Natural Earth 1:50m) con zoom, arrastre y tooltip. */
export function WorldMap({ fill, tooltip, onSelect, highlight, className, only, regionsOf, box }: Props) {
  const [world, setWorld] = useState(regionsOf ? regionCache.get(regionsOf) ?? null : cache);
  const [hover, setHover] = useState<{ code: string; name: string; x: number; y: number } | null>(null);
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean } | null>(null);
  const pointerType = useRef("mouse");
  // En pantallas táctiles no hay hover: el toque fija el país y muestra su info debajo.
  const [pinned, setPinned] = useState<{ code: string; name: string } | null>(null);

  useEffect(() => {
    if (regionsOf) {
      if (regionCache.has(regionsOf)) return setWorld(regionCache.get(regionsOf)!);
      setWorld(null);
      fetch(`/guide/regions/${regionsOf}.json`)
        .then((r) => r.json())
        .then((fc) => {
          regionCache.set(regionsOf, fc);
          setWorld(fc);
        });
      return;
    }
    if (cache) return setWorld(cache);
    fetch("/guide/world.json")
      .then((r) => r.json())
      .then((topo: Topology) => {
        cache = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>;
        setWorld(cache);
      });
  }, [regionsOf]);

  const paths = useMemo(() => {
    if (!world) return [];
    const shown = world.features.filter((f) => f.properties?.name !== "Antarctica" && (!only || only.has(String(f.id))));
    const fc = { type: "FeatureCollection" as const, features: shown };
    const boxShape = box && {
      type: "MultiPoint" as const,
      coordinates: [0, 0.25, 0.5, 0.75, 1].flatMap((t) => [
        [box[0] + (box[2] - box[0]) * t, box[1]],
        [box[0] + (box[2] - box[0]) * t, box[3]],
      ]),
    };
    const projection = boxShape
      ? geoEqualEarth().rotate([-(box![0] + box![2]) / 2, 0]).fitExtent([[12, 12], [W - 12, H - 12]], boxShape)
      : only || regionsOf
      ? projectionFor(fc, regionsOf).fitExtent([[12, 12], [W - 12, H - 12]], fc)
      : geoEqualEarth().fitExtent([[8, 8], [W - 8, H - 8]], { type: "Sphere" });
    const path = geoPath(projection);
    return shown
      .map((f: Feature<Geometry, { name: string }>) => ({ code: String(f.id), name: f.properties?.name ?? String(f.id), d: path(f) ?? "" }));
  }, [world, only, regionsOf, box]);

  function zoom(factor: number, cx = W / 2, cy = H / 2) {
    setView((v) => {
      const k = Math.min(12, Math.max(1, v.k * factor));
      const f = k / v.k;
      const x = cx - (cx - v.x) * f;
      const y = cy - (cy - v.y) * f;
      return clamp({ k, x, y });
    });
  }

  function clamp(v: { k: number; x: number; y: number }) {
    const minX = W - W * v.k;
    const minY = H - H * v.k;
    return { k: v.k, x: Math.min(0, Math.max(minX, v.x)), y: Math.min(0, Math.max(minY, v.y)) };
  }

  function toSvg(e: { clientX: number; clientY: number }) {
    const r = wrap.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  }

  return (
    <div className="flex flex-col gap-2">
    <div
      ref={wrap}
      className={cn("relative touch-none overflow-hidden rounded-2xl border bg-[oklch(0.15_0.03_255)] select-none", className)}
      onWheel={(e) => {
        const p = toSvg(e);
        zoom(e.deltaY < 0 ? 1.25 : 0.8, p.x, p.y);
      }}
      onPointerDown={(e) => {
        pointerType.current = e.pointerType;
        drag.current = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false };
      }}
      onPointerMove={(e) => {
        const r = wrap.current!.getBoundingClientRect();
        if (drag.current) {
          const dx = ((e.clientX - drag.current.x) / r.width) * W;
          const dy = ((e.clientY - drag.current.y) / r.height) * H;
          if (Math.abs(dx) + Math.abs(dy) > 3) drag.current.moved = true;
          if (drag.current.moved) setView((v) => clamp({ k: v.k, x: drag.current!.vx + dx, y: drag.current!.vy + dy }));
        }
        if (hover) setHover((h) => h && { ...h, x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onPointerUp={() => {
        setTimeout(() => (drag.current = null), 0);
      }}
      onPointerLeave={() => {
        drag.current = null;
        setHover(null);
      }}
    >
      {!world && <div className="aspect-[96/50] w-full animate-pulse" />}
      {world && (
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Mapa del mundo">
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            {paths.map((p) => (
              <path
                key={p.code + p.name}
                d={p.d}
                fill={fill(p.code)}
                stroke={highlight?.has(p.code) || pinned?.code === p.code ? "var(--foreground)" : "oklch(0.12 0.03 255)"}
                strokeWidth={(highlight?.has(p.code) || pinned?.code === p.code ? 1.4 : 0.4) / view.k}
                className="cursor-pointer transition-[fill,opacity] duration-200 hover:opacity-80"
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  const r = wrap.current!.getBoundingClientRect();
                  setHover({ code: p.code, name: p.name, x: e.clientX - r.left, y: e.clientY - r.top });
                }}
                onPointerLeave={() => setHover(null)}
                onClick={() => {
                  if (drag.current?.moved) return;
                  if (pointerType.current === "mouse") onSelect?.(p.code);
                  else setPinned({ code: p.code, name: p.name });
                }}
              />
            ))}
          </g>
        </svg>
      )}

      {hover && (
        <div
          className="pointer-events-none absolute z-10 max-w-64 rounded-xl border bg-popover/95 p-3 text-sm shadow-2xl backdrop-blur"
          style={{
            left: Math.max(8, Math.min(hover.x + 14, (wrap.current?.clientWidth ?? 0) - 260)),
            top: hover.y + 14,
          }}
        >
          {tooltip(hover.code, hover.name)}
        </div>
      )}

      <div className="absolute right-2 bottom-2 flex flex-col gap-1">
        {[
          { icon: <Plus className="size-4" />, f: () => zoom(1.5), label: "Acercar" },
          { icon: <Minus className="size-4" />, f: () => zoom(1 / 1.5), label: "Alejar" },
          { icon: <RotateCcw className="size-4" />, f: () => setView({ k: 1, x: 0, y: 0 }), label: "Restablecer" },
        ].map((b) => (
          <button
            key={b.label}
            aria-label={b.label}
            onClick={b.f}
            onPointerDown={(e) => e.stopPropagation()}
            className="grid size-8 place-items-center rounded-lg border bg-card/90 text-muted-foreground hover:text-foreground"
          >
            {b.icon}
          </button>
        ))}
      </div>
    </div>
    {pinned && (
      <div className="flex items-start gap-3 rounded-xl border bg-popover p-3 text-sm animate-pop">
        <div className="min-w-0 flex-1">{tooltip(pinned.code, pinned.name)}</div>
        {onSelect && (
          <button onClick={() => onSelect(pinned.code)} className="shrink-0 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground">
            Abrir
          </button>
        )}
      </div>
    )}
    </div>
  );
}
