"use client";

import { useMemo, useState } from "react";
import { NO_DATA, variantColorsFrom, variantOf, type GuideClue, type GuideVariant } from "@/lib/guide";
import { REGION_NAMES } from "@/data/regions";
import { cn } from "@/lib/utils";
import { WorldMap } from "./world-map";
import { visualOf } from "@/components/guide/visuals/types";
import { Zoomable } from "./zoomable";
import { ClueVisual } from "./visuals/visual";
import { ImagePlaceholder } from "./image-placeholder";

/** Mapa de las regiones de un país coloreado por variante de la pista regional. */
export function RegionExplorer({ country, clues, variants = [] }: { country: string; clues: GuideClue[]; variants?: GuideVariant[] }) {
  const names = REGION_NAMES[country] ?? {};
  const byRegion = useMemo(() => {
    const m = new Map<string, GuideClue[]>();
    for (const c of clues) if (c.region) m.set(c.region, [...(m.get(c.region) ?? []), c]);
    return m;
  }, [clues]);
  const colors = useMemo(
    () =>
      variantColorsFrom(
        clues.filter((c) => c.region),
        variants,
      ),
    [clues, variants],
  );
  const [focus, setFocus] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <WorldMap
        regionsOf={country}
        fill={(id) => {
          const c = byRegion.get(id)?.[0];
          if (!c) return NO_DATA;
          if (focus && variantOf(c) !== focus) return "oklch(0.32 0.03 255)";
          return colors.get(variantOf(c))?.color ?? NO_DATA;
        }}
        tooltip={(id) => {
          const c = byRegion.get(id)?.[0];
          return (
            <div className="flex w-56 flex-col gap-2">
              <div className="font-bold">{names[id] ?? id}</div>
              {c ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <span className="size-2.5 rounded-full" style={{ background: colors.get(variantOf(c))?.color }} />
                    {variantOf(c)}
                  </span>
                  {c && visualOf(c) ? (
                    <ClueVisual v={visualOf(c)!} className="mx-auto h-24 w-auto" />
                  ) : (
                    c.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.image_url} alt="" className="aspect-video max-h-40 w-full rounded-lg object-contain" />
                    )
                  )}
                  {c.body && <div className="line-clamp-3 text-xs text-muted-foreground">{c.body}</div>}
                </>
              ) : (
                <span className="text-xs text-muted-foreground">Sin datos todavía</span>
              )}
            </div>
          );
        }}
      />
      {colors.size > 0 && (
        <div className="flex flex-wrap gap-2">
          {[...colors.entries()].map(([v, { color, count }]) => (
            <button
              key={v}
              onMouseEnter={() => setFocus(v)}
              onMouseLeave={() => setFocus(null)}
              onClick={() => setFocus((f) => (f === v ? null : v))}
              className={cn("inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-semibold", focus === v && "border-foreground")}
            >
              <span className="size-3 rounded-full" style={{ background: color }} />
              {v} <span className="font-mono text-muted-foreground">{count}</span>
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {Object.entries(names)
          .sort((a, b) => a[1].localeCompare(b[1], "es"))
          .map(([id, name]) => {
            const c = byRegion.get(id)?.[0];
            return (
              <div key={id} className={cn("flex flex-col overflow-hidden rounded-xl border bg-card", false)}>
                <div className="flex items-center gap-2 p-2 text-sm">
                  {c && <span className="size-2 shrink-0 rounded-full" style={{ background: colors.get(variantOf(c))?.color }} />}
                  <span className="truncate font-semibold">{name}</span>
                </div>
                {c && (visualOf(c) || c.image_url) ? (
                  <Zoomable className="relative block aspect-video w-full overflow-hidden bg-secondary/40" caption={[c.title, c.body].filter(Boolean).join(" · ")} big={<>{visualOf(c) ? <ClueVisual v={visualOf(c)!} className="absolute inset-0 m-auto h-full w-auto max-w-full" /> : <img src={c.image_url!} alt="" className="absolute inset-0 size-full object-contain" />}</>}>
                  {c && visualOf(c) ? (
                    <ClueVisual v={visualOf(c)!} className="absolute inset-0 m-auto h-full w-auto p-3" />
                  ) : c?.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.image_url} alt="" loading="lazy" className="absolute inset-0 m-auto size-full object-contain p-3" />
                  ) : (
                    <ImagePlaceholder className="absolute inset-2 h-auto w-auto" label={c ? "Sin imagen" : "Sin datos"} />
                  )}
                  </Zoomable>
                ) : (
                <div className="relative aspect-video overflow-hidden bg-secondary/40">
                  {c && visualOf(c) ? (
                    <ClueVisual v={visualOf(c)!} className="absolute inset-0 m-auto h-full w-auto p-3" />
                  ) : c?.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.image_url} alt="" loading="lazy" className="absolute inset-0 m-auto size-full object-contain p-3" />
                  ) : (
                    <ImagePlaceholder className="absolute inset-2 h-auto w-auto" label={c ? "Sin imagen" : "Sin datos"} />
                  )}
                </div>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
