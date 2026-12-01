"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MapPinned } from "lucide-react";
import { CONTINENT_BOX, CONTINENTS, NO_DATA, propLabels, variantColorsFrom, variantOf, type GuideClue, type GuideVariant, type GuideCountry } from "@/lib/guide";
import { REGION_NAMES } from "@/data/regions";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { WorldMap } from "./world-map";
import { Flag } from "./flag";
import { ClueVisual } from "./visuals/visual";
import { ImagePlaceholder } from "./image-placeholder";

type C = Pick<GuideCountry, "code" | "name_es" | "continent">;

/**
 * Estudio de un tema por continente: el mapa muestra solo el continente,
 * coloreado por variante; el hover muestra la pista; abajo, agrupado por variante.
 */
export function TopicExplorer({ clues, countries, variants = [] }: { clues: GuideClue[]; countries: C[]; variants?: GuideVariant[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const names = useMemo(() => new Map(countries.map((c) => [c.code, c])), [countries]);

  // Pistas nacionales (sin región) por país; las regionales se cuentan aparte.
  const national = useMemo(() => {
    const m = new Map<string, GuideClue[]>();
    for (const c of clues) if (!c.region) m.set(c.country_code, [...(m.get(c.country_code) ?? []), c]);
    return m;
  }, [clues]);
  const regional = useMemo(() => new Set(clues.filter((c) => c.region).map((c) => c.country_code)), [clues]);

  const available = CONTINENTS.filter((ct) => clues.some((c) => names.get(c.country_code)?.continent === ct));
  const continent = params.get("c") && CONTINENTS.includes(params.get("c")!) ? params.get("c")! : available[0] ?? "Europa";
  const setContinent = (c: string) => router.replace(`${pathname}?c=${encodeURIComponent(c)}`, { scroll: false });

  const inContinent = useMemo(() => new Set(countries.filter((c) => c.continent === continent).map((c) => c.code)), [countries, continent]);
  const visibleClues = useMemo(() => clues.filter((c) => inContinent.has(c.country_code) && !c.region), [clues, inContinent]);
  const colors = useMemo(() => variantColorsFrom(visibleClues, variants), [visibleClues, variants]);
  const [focus, setFocus] = useState<string | null>(null);

  const countryVariant = (code: string) => {
    const list = national.get(code);
    return list?.length ? variantOf(list[0]) : null;
  };

  const groups = useMemo(() => {
    const m = new Map<string, GuideClue[]>();
    for (const c of visibleClues) m.set(variantOf(c), [...(m.get(variantOf(c)) ?? []), c]);
    const order = [...colors.keys()];
    return [...m.entries()].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
  }, [visibleClues, colors]);

  return (
    <div className="flex flex-col gap-4">
      <Tabs value={continent} onValueChange={setContinent}>
        <TabsList className="h-auto flex-wrap">
          {CONTINENTS.map((ct) => (
            <TabsTrigger key={ct} value={ct} disabled={!available.includes(ct)}>
              {ct}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <WorldMap
        key={continent}
        only={inContinent}
        box={CONTINENT_BOX[continent]}
        highlight={focus ? new Set([...national.entries()].filter(([code]) => countryVariant(code) === focus).map(([c]) => c)) : undefined}
        fill={(code) => {
          const v = countryVariant(code);
          if (!v) return regional.has(code) ? "oklch(0.55 0.05 255)" : NO_DATA;
          if (focus && v !== focus) return "oklch(0.32 0.03 255)";
          return colors.get(v)?.color ?? NO_DATA;
        }}
        onSelect={(code) => names.has(code) && router.push(`/guia/pais/${code}`)}
        tooltip={(code, name) => {
          const list = national.get(code);
          const first = list?.[0];
          return (
            <div className={cn("flex flex-col gap-2", (list?.length ?? 0) > 1 ? "w-80 max-w-full" : "w-56 max-w-full")}>
              <div className="flex items-center gap-2 font-bold">
                <Flag code={code} className="h-4 w-6" />
                {names.get(code)?.name_es ?? name}
              </div>
              {first ? (
                // Todas las pistas del país (p. ej. dos señales distintas), no solo la primera.
                <div className={cn("grid gap-2", list!.length > 1 && "grid-cols-2")}>
                  {list!.map((cl) => (
                    <div key={cl.id} className="flex min-w-0 flex-col gap-1.5 overflow-hidden">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <span className="size-2.5 shrink-0 rounded-full" style={{ background: colors.get(variantOf(cl))?.color }} />
                        <span className="truncate">{variantOf(cl)}</span>
                      </span>
                      {cl.visual ? <ClueVisual v={cl.visual} className="mx-auto h-24 w-auto" /> : cl.image_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={cl.image_url} alt="" className="aspect-video max-h-40 w-full rounded-lg object-contain" />
                      )}
                      {propLabels(cl.topic_slug, cl.props).map((l) => <span key={l} className="text-[10px] leading-tight text-muted-foreground">{l}</span>)}
                      {list!.length === 1 && cl.body && <div className="line-clamp-3 text-xs text-muted-foreground">{cl.body}</div>}
                    </div>
                  ))}
                </div>
              ) : regional.has(code) ? (
                <span className="text-xs text-muted-foreground">Varía por región. Toca para ver el país.</span>
              ) : (
                <span className="text-xs text-muted-foreground">Sin datos todavía</span>
              )}
            </div>
          );
        }}
      />

      {/* Leyenda: código de color por variante */}
      {colors.size > 0 && (
        <div className="flex flex-wrap gap-2">
          {[...colors.entries()].map(([v, { color, count }]) => (
            <button
              key={v}
              onMouseEnter={() => setFocus(v)}
              onMouseLeave={() => setFocus(null)}
              onClick={() => setFocus((f) => (f === v ? null : v))}
              className={cn("inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-semibold transition-colors", focus === v && "border-foreground")}
            >
              <span className="size-3 rounded-full" style={{ background: color }} />
              {v}
              <span className="font-mono text-muted-foreground">{count}</span>
            </button>
          ))}
          {[...regional].some((c) => inContinent.has(c)) && (
            <span className="inline-flex items-center gap-2 rounded-full border border-dashed px-3 py-1 text-xs text-muted-foreground">
              <span className="size-3 rounded-full" style={{ background: "oklch(0.55 0.05 255)" }} /> Varía por región
            </span>
          )}
        </div>
      )}

      {groups.length === 0 && (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No hay pistas de este tema en {continent} todavía.</p>
      )}

      {groups.map(([variant, list]) => (
        <section key={variant} className="flex flex-col gap-2">
          <h3 className="inline-flex items-center gap-2 text-sm font-bold">
            <span className="size-3 rounded-full" style={{ background: colors.get(variant)?.color }} />
            {variant}
            <span className="font-mono text-xs font-normal text-muted-foreground">{list.length}</span>
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {list.map((cl) => (
              <Link
                key={cl.id}
                href={`/guia/pais/${cl.country_code}`}
                className="group flex flex-col overflow-hidden rounded-xl border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/60"
              >
                <div className="flex items-center gap-2 p-2.5 text-sm">
                  <Flag code={cl.country_code} className="h-3.5 w-5" />
                  <span className="truncate font-semibold">{names.get(cl.country_code)?.name_es ?? cl.country_code}</span>
                  {regional.has(cl.country_code) && <MapPinned className="ml-auto size-3.5 text-muted-foreground" />}
                </div>
                <div className="relative aspect-video overflow-hidden bg-secondary/40">
                  {cl.visual ? (
                    <ClueVisual v={cl.visual} className="absolute inset-0 m-auto h-full w-auto p-3" />
                  ) : cl.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cl.image_url} alt="" loading="lazy" className="absolute inset-0 m-auto size-full object-contain p-3" />
                  ) : (
                    <ImagePlaceholder className="absolute inset-2 h-auto w-auto" />
                  )}
                </div>
                {(cl.title || cl.body || propLabels(cl.topic_slug, cl.props).length > 0) && (
                  <div className="flex flex-col gap-1.5 p-2.5 text-xs">
                    {cl.title && <div className="text-sm font-semibold">{cl.title}</div>}
                    {propLabels(cl.topic_slug, cl.props).length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {propLabels(cl.topic_slug, cl.props).map((l) => <Badge key={l} variant="outline" className="text-[10px]">{l}</Badge>)}
                      </div>
                    )}
                    {cl.body && <p className="line-clamp-3 text-muted-foreground">{cl.body}</p>}
                  </div>
                )}
              </Link>
            ))}
          </div>
        </section>
      ))}

      {[...regional].filter((c) => inContinent.has(c)).length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-bold">Por región</h3>
          <div className="flex flex-wrap gap-2">
            {[...regional].filter((c) => inContinent.has(c)).map((code) => (
              <Link key={code} href={`${pathname.replace("/guia/tema/", `/guia/pais/${code}/tema/`)}`}>
                <Badge variant="outline" className="gap-1.5 py-1">
                  <Flag code={code} className="h-3 w-4" /> {names.get(code)?.name_es} · {Object.keys(REGION_NAMES[code] ?? {}).length} regiones
                </Badge>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
