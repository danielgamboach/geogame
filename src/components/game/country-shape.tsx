"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const cache = new Map<string, { d: string; viewBox: string } | false>();

/** Silueta del país (Natural Earth) cargada bajo demanda. */
export function CountryShape({ code, className }: { code: string; className?: string }) {
  const [shape, setShape] = useState(cache.get(code) ?? null);
  useEffect(() => {
    if (cache.has(code)) return setShape(cache.get(code)!);
    setShape(null);
    let alive = true;
    fetch(`/shapes/${code}.json`)
      .then((r) => (r.ok ? r.json() : false))
      .catch(() => false)
      .then((s) => {
        cache.set(code, s);
        if (alive) setShape(s);
      });
    return () => {
      alive = false;
    };
  }, [code]);

  // Territorios sin silueta: no se muestra nada.
  if (shape === false) return null;
  if (!shape) return <div className={cn("animate-pulse rounded-xl bg-muted", className)} />;
  return (
    <svg viewBox={shape.viewBox} className={className} preserveAspectRatio="xMidYMid meet" aria-hidden>
      <path d={shape.d} className="fill-primary stroke-primary" strokeWidth={0.6} strokeLinejoin="round" style={{ filter: "drop-shadow(0 6px 18px oklch(0.78 0.14 215 / 0.35))" }} />
    </svg>
  );
}
