"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import { geoAlbersUsa, geoArea, geoAzimuthalEqualArea, geoBounds, geoConicConformal, geoEqualEarth, geoMercator, geoPath, type GeoProjection } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { Topology } from "topojson-specification";
import { Maximize2, Minimize2, Minus, Plus, RotateCcw } from "lucide-react";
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
  /** Controles dentro del mapa (esquina superior izquierda). */
  overlay?: React.ReactNode;
  /** Contenido dentro del mapa (esquina inferior izquierda), p. ej. la leyenda. */
  footer?: React.ReactNode;
};

const W = 960;
const H = 500;
let cache: FeatureCollection<Geometry, { name: string }> | null = null;
let hiCache: FeatureCollection<Geometry, { name: string }> | null = null;

/** Invierte anillos exteriores que d3 leería como "todo el globo menos el país" (Maldivas en 1:10m). */
function rewind(fc: FeatureCollection<Geometry, { name: string }>) {
  const fix = (poly: number[][][]) => poly.map((r, i) => (i === 0 && geoArea({ type: "Polygon", coordinates: [r] }) > 2 * Math.PI ? [...r].reverse() : r));
  for (const f of fc.features) {
    const g = f.geometry;
    if (g?.type === "Polygon") g.coordinates = fix(g.coordinates);
    else if (g?.type === "MultiPolygon") g.coordinates = g.coordinates.map(fix);
  }
  return fc;
}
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
export function WorldMap({ fill, tooltip, onSelect, highlight, className, only, regionsOf, box, overlay, footer }: Props) {
  const [world, setWorld] = useState(regionsOf ? regionCache.get(regionsOf) ?? null : cache);
  const [hover, setHover] = useState<{ code: string; name: string; x: number; y: number } | null>(null);
  const [view, setViewState] = useState({ k: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  const setView = (v: { k: number; x: number; y: number }) => {
    viewRef.current = v;
    setViewState(v);
  };
  const wrap = useRef<HTMLDivElement>(null);
  // Punteros activos (para arrastrar con uno y pellizcar con dos).
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ start: { k: number; x: number; y: number }; x: number; y: number; dist: number } | null>(null);
  const moved = useRef(false);
  const [animate, setAnimate] = useState(false);
  // Pantalla completa: el mapa ocupa toda la ventana y permite mucho más zoom.
  const [fs, setFs] = useState(false);
  const maxK = fs ? 40 : 8;

  function toggleFs() {
    const next = !fs;
    setFs(next);
    setAnimate(true);
    setView({ k: 1, x: 0, y: 0 });
    try {
      if (next && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      if (!next && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    } catch {}
  }

  useEffect(() => {
    if (!fs) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !document.fullscreenElement && setFs(false);
    // Si el navegador sale de pantalla completa (Esc), salimos también.
    const onChange = () => !document.fullscreenElement && setFs(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onChange);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onChange);
    };
  }, [fs]);
  const [hint, setHint] = useState(false);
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

  // En pantalla completa se cambia al mapa de alta resolución (se descarga solo la primera vez).
  const [hi, setHi] = useState(hiCache);
  useEffect(() => {
    if (!fs || regionsOf || hiCache) return;
    fetch("/guide/world-hi.json")
      .then((r) => r.json())
      .then((topo: Topology) => {
        hiCache = rewind(feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>);
        setHi(hiCache);
      })
      .catch(() => {});
  }, [fs, regionsOf]);
  const source = fs && !regionsOf && hi ? hi : world;

  const paths = useMemo(() => {
    if (!source) return [];
    const shown = source.features.filter((f) => f.properties?.name !== "Antarctica" && (!only || only.has(String(f.id))));
    const fc = { type: "FeatureCollection" as const, features: shown };
    const boxShape = box && {
      type: "MultiPoint" as const,
      coordinates: [0, 0.25, 0.5, 0.75, 1].flatMap((t) => [
        [box[0] + (box[2] - box[0]) * t, box[1]],
        [box[0] + (box[2] - box[0]) * t, box[3]],
      ]),
    };
    const projection = boxShape
      ? // Azimutal de áreas iguales centrada en el continente: proporciones correctas, sin estirar los bordes.
        geoAzimuthalEqualArea().rotate([-(box![0] + box![2]) / 2, -(box![1] + box![3]) / 2]).fitExtent([[12, 12], [W - 12, H - 12]], boxShape)
      : only || regionsOf
      ? projectionFor(fc, regionsOf).fitExtent([[12, 12], [W - 12, H - 12]], fc)
      : geoEqualEarth().fitExtent([[8, 8], [W - 8, H - 8]], { type: "Sphere" });
    const path = geoPath(projection);
    return shown
      .map((f: Feature<Geometry, { name: string }>) => {
        const [[x0, y0], [x1, y1]] = path.bounds(f);
        return { code: String(f.id), name: f.properties?.name ?? String(f.id), d: path(f) ?? "", c: path.centroid(f), size: Math.max(x1 - x0, y1 - y0) };
      });
  }, [source, only, regionsOf, box]);

  function clamp(v: { k: number; x: number; y: number }) {
    const k = Math.min(maxK, Math.max(1, v.k));
    const minX = W - W * k;
    const minY = H - H * k;
    return { k, x: Math.min(0, Math.max(minX, v.x)), y: Math.min(0, Math.max(minY, v.y)) };
  }

  /** Zoom alrededor de un punto (coordenadas del SVG), partiendo de una vista base. */
  function zoomFrom(base: { k: number; x: number; y: number }, k: number, cx: number, cy: number) {
    const nk = Math.min(maxK, Math.max(1, k));
    const f = nk / base.k;
    return clamp({ k: nk, x: cx - (cx - base.x) * f, y: cy - (cy - base.y) * f });
  }

  function zoomButton(factor: number) {
    setAnimate(true);
    const v = viewRef.current;
    setView(zoomFrom(v, v.k * factor, W / 2, H / 2));
  }

  function toSvg(p: { clientX: number; clientY: number } | { x: number; y: number }) {
    const r = wrap.current!.getBoundingClientRect();
    const cx = "clientX" in p ? p.clientX : p.x;
    const cy = "clientY" in p ? p.clientY : p.y;
    return { x: ((cx - r.left) / r.width) * W, y: ((cy - r.top) / r.height) * H };
  }

  // Rueda: zoom suave con Ctrl/⌘ (o pellizco de trackpad, que llega con ctrlKey). Sin Ctrl, la página hace scroll.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let hintTimer: ReturnType<typeof setTimeout>;
    const onWheel = (e: WheelEvent) => {
      // En pantalla completa la rueda siempre hace zoom.
      if (!fs && !(e.ctrlKey || e.metaKey)) {
        setHint(true);
        clearTimeout(hintTimer);
        hintTimer = setTimeout(() => setHint(false), 1200);
        return;
      }
      e.preventDefault();
      setAnimate(false);
      const p = toSvg(e);
      const v = viewRef.current;
      setView(zoomFrom(v, v.k * Math.exp(-e.deltaY * 0.0025), p.x, p.y));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      clearTimeout(hintTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [world, fs]);

  // Píxeles de pantalla por unidad del SVG (para dibujar los microestados a tamaño fijo).
  const [pxPerUnit, setPxPerUnit] = useState(1);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPxPerUnit(el.clientWidth / W || 1));
    ro.observe(el);
    return () => ro.disconnect();
  }, [world]);

  function handlers(p: { code: string; name: string }) {
    return {
      onPointerEnter: (e: React.PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = wrap.current!.getBoundingClientRect();
        setHover({ code: p.code, name: p.name, x: e.clientX - r.left, y: e.clientY - r.top });
      },
      onPointerLeave: () => setHover(null),
      onClick: () => {
        if (moved.current) return;
        if (pointerType.current === "mouse") onSelect?.(p.code);
        else setPinned({ code: p.code, name: p.name });
      },
    };
  }

  function startGesture() {
    const pts = [...pointers.current.values()];
    const mid = pts.length === 2 ? { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 } : pts[0];
    const dist = pts.length === 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    gesture.current = { start: viewRef.current, x: mid.x, y: mid.y, dist };
  }

  return (
    <div className={cn("flex flex-col gap-2", fs && "fixed inset-0 z-50 items-center justify-center bg-[oklch(0.15_0.03_255)] p-2")}>
    <div
      ref={wrap}
      className={cn(
        "relative touch-pan-y overflow-hidden rounded-2xl border bg-[oklch(0.15_0.03_255)] select-none",
        (view.k > 1 || fs) && "touch-none cursor-grab active:cursor-grabbing",
        // Mantiene la proporción del mapa y lo ajusta a la ventana.
        fs ? "w-[min(100%,calc((100dvh-1rem)*1.92))]" : className
      )}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button, [data-map-overlay]")) return;
        pointerType.current = e.pointerType;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        moved.current = false;
        setAnimate(false);
        startGesture();
      }}
      onPointerMove={(e) => {
        const r = wrap.current!.getBoundingClientRect();
        if (hover) setHover((h) => h && { ...h, x: e.clientX - r.left, y: e.clientY - r.top });
        if (!pointers.current.has(e.pointerId) || !gesture.current) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const g = gesture.current;
        const pts = [...pointers.current.values()];
        if (pts.length === 2 && g.dist > 0) {
          // Pellizco: zoom alrededor del punto medio inicial + desplazamiento del punto medio.
          moved.current = true;
          const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          const c = toSvg({ x: g.x, y: g.y });
          const z = zoomFrom(g.start, g.start.k * (dist / g.dist), c.x, c.y);
          setView(clamp({ k: z.k, x: z.x + ((mid.x - g.x) / r.width) * W, y: z.y + ((mid.y - g.y) / r.height) * H }));
          return;
        }
        const dx = ((e.clientX - g.x) / r.width) * W;
        const dy = ((e.clientY - g.y) / r.height) * H;
        if (!moved.current && Math.abs(dx) + Math.abs(dy) < 4) return;
        // Sin zoom no hay nada que arrastrar: dejamos que la página haga scroll.
        if (g.start.k === 1) return;
        moved.current = true;
        if (!wrap.current!.hasPointerCapture(e.pointerId)) wrap.current!.setPointerCapture(e.pointerId);
        setView(clamp({ k: g.start.k, x: g.start.x + dx, y: g.start.y + dy }));
      }}
      onPointerUp={(e) => {
        pointers.current.delete(e.pointerId);
        if (pointers.current.size > 0) startGesture();
        else gesture.current = null;
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId);
        gesture.current = null;
      }}
      onPointerLeave={() => setHover(null)}
    >
      {!world && <div className="aspect-[96/50] w-full animate-pulse" />}
      {world && (
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Mapa del mundo">
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`} className={animate ? "transition-transform duration-300 ease-out" : undefined}>
            {paths.map((p) => (
              <path
                key={p.code + p.name}
                d={p.d}
                fill={fill(p.code)}
                stroke={highlight?.has(p.code) || pinned?.code === p.code ? "var(--foreground)" : "oklch(0.12 0.03 255)"}
                strokeWidth={(highlight?.has(p.code) || pinned?.code === p.code ? 1.4 : 0.4) / view.k}
                className="cursor-pointer transition-[fill,opacity] duration-200 hover:opacity-80"
                {...handlers(p)}
              />
            ))}
            {/* Microestados: círculo de 8 px con área de clic de 24 px, mientras su forma real se vea más chica que eso. */}
            {paths
              .filter((p) => p.size * view.k * pxPerUnit < 8 && Number.isFinite(p.c[0]))
              .map((p) => {
                const u = 1 / (view.k * pxPerUnit);
                const on = highlight?.has(p.code) || pinned?.code === p.code || hover?.code === p.code;
                return (
                  <g key={"dot" + p.code + p.name} className="cursor-pointer" {...handlers(p)}>
                    <circle cx={p.c[0]} cy={p.c[1]} r={12 * u} fill="transparent" />
                    <circle
                      cx={p.c[0]}
                      cy={p.c[1]}
                      r={(on ? 5 : 4) * u}
                      fill={fill(p.code)}
                      stroke={on ? "var(--foreground)" : "oklch(0.12 0.03 255)"}
                      strokeWidth={(on ? 1.5 : 1) * u}
                      className="transition-[r] duration-150"
                    />
                  </g>
                );
              })}
          </g>
        </svg>
      )}

      {overlay && (
        <div data-map-overlay className="absolute top-3 left-3 z-20">
          {overlay}
        </div>
      )}
      {footer && (
        <div data-map-overlay className="absolute bottom-3 left-3 z-20 max-w-[calc(100%-5rem)]">
          {footer}
        </div>
      )}

      {hover && (
        <HoverCard x={hover.x} y={hover.y} wrap={wrap.current}>
          {tooltip(hover.code, hover.name)}
        </HoverCard>
      )}

      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-3 mx-auto w-fit rounded-full bg-popover/90 px-3 py-1.5 text-xs font-semibold shadow-lg backdrop-blur transition-opacity",
          hint ? "opacity-100" : "opacity-0"
        )}
      >
        Usa Ctrl + rueda (⌘ en Mac) o pellizca para hacer zoom
      </div>

      <div className="absolute right-2 bottom-2 flex flex-col gap-1">
        {[
          { icon: <Plus className="size-4" />, f: () => zoomButton(1.6), label: "Acercar" },
          { icon: <Minus className="size-4" />, f: () => zoomButton(1 / 1.6), label: "Alejar" },
          { icon: <RotateCcw className="size-4" />, f: () => { setAnimate(true); setView({ k: 1, x: 0, y: 0 }); }, label: "Restablecer" },
          { icon: fs ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />, f: toggleFs, label: fs ? "Salir de pantalla completa" : "Pantalla completa" },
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

/**
 * Tarjeta flotante junto al puntero. Usa posición fija (no la recorta el mapa)
 * y se voltea arriba/abajo o izquierda/derecha según el espacio en pantalla.
 */
function HoverCard({ x, y, wrap, children }: { x: number; y: number; wrap: HTMLDivElement | null; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [tick, setTick] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !wrap) return;
    const r = wrap.getBoundingClientRect();
    const px = r.left + x;
    const py = r.top + y;
    const { width: w, height: h } = el.getBoundingClientRect();
    const gap = 14;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Debajo si cabe; si no, arriba; si tampoco, donde haya más espacio.
    let top = py + gap;
    if (top + h > vh - 8) top = py - gap - h >= 8 ? py - gap - h : Math.max(8, vh - 8 - h);
    let left = px + gap;
    if (left + w > vw - 8) left = px - gap - w >= 8 ? px - gap - w : Math.max(8, vw - 8 - w);
    setPos({ left, top });
  }, [x, y, wrap, children, tick]);
  return (
    <div
      ref={ref}
      // Las imágenes cambian el alto al cargar: recalcular.
      onLoadCapture={() => setTick((t) => t + 1)}
      className="pointer-events-none fixed z-50 max-w-[22rem] rounded-xl border bg-popover/95 p-3 text-sm shadow-2xl backdrop-blur"
      style={pos ? { left: pos.left, top: pos.top } : { left: -9999, top: 0 }}
    >
      {children}
    </div>
  );
}
