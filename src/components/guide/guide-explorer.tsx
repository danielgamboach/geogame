"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CONTINENT_BOX, CONTINENTS, COVERAGE, DRIVING, GENS, LAYERS, NO_DATA, hasCoverage, layerValue, legendFor, type Layer } from "@/lib/guide";
import { LayoutGrid, Map as MapIcon } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Card, CardContent } from "@/components/ui/card";
import { WorldMap } from "./world-map";
import { Flag } from "./flag";
import { CountryCards } from "./country-cards";
import { useGuide } from "./guide-context";

/** Vista principal de la guía: mapa por capas o fichas, filtrado desde el sidebar. */
export function GuideExplorer() {
  const router = useRouter();
  const { countries, filtered } = useGuide();
  const [layer, setLayer] = useState<Layer>("coverage");
  const [view, setView] = useState<"map" | "cards">("map");
  const byCode = useMemo(() => new Map(countries.map((c) => [c.code, c])), [countries]);
  const filteredCodes = useMemo(() => new Set(filtered.map((c) => c.code)), [filtered]);
  const narrowed = filtered.length !== countries.length;
  const pathname = usePathname();
  const params = useSearchParams();
  const continent = params.get("c") && CONTINENTS.includes(params.get("c")!) ? params.get("c")! : "Mundo";
  const setContinent = (c: string) => router.replace(c === "Mundo" ? pathname : `${pathname}?c=${encodeURIComponent(c)}`, { scroll: false });
  const only = useMemo(() => (continent === "Mundo" ? undefined : new Set(countries.filter((c) => c.continent === continent).map((c) => c.code))), [countries, continent]);
  const cards = useMemo(() => filtered.filter((c) => hasCoverage(c) && (!only || only.has(c.code))), [filtered, only]);

  const stats = useMemo(
    () => ({
      official: filtered.filter((c) => c.coverage === "official").length,
      trekker: filtered.filter((c) => c.coverage === "trekker").length,
      left: filtered.filter((c) => c.driving_side === "left").length,
    }),
    [filtered]
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs value={continent} onValueChange={setContinent} className="order-first w-full">
          <TabsList className="h-auto flex-wrap">
            {["Mundo", ...CONTINENTS].map((c) => <TabsTrigger key={c} value={c}>{c}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <Tabs value={view} onValueChange={(v) => setView(v as "map" | "cards")}>
          <TabsList>
            <TabsTrigger value="map"><MapIcon /> Mapa</TabsTrigger>
            <TabsTrigger value="cards"><LayoutGrid /> Fichas</TabsTrigger>
          </TabsList>
        </Tabs>
        {view === "map" && (
          <ToggleGroup type="single" value={layer} onValueChange={(v) => v && setLayer(v as Layer)} variant="outline" size="sm">
            {LAYERS.map((l) => (
              <ToggleGroupItem key={l.id} value={l.id} className="px-3 text-xs">
                {l.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
      </div>

      {view === "cards" ? (
        <CountryCards countries={cards} />
      ) : (
        <>
          <WorldMap
            key={continent}
            only={only}
            box={continent === "Mundo" ? undefined : CONTINENT_BOX[continent]}
            fill={(code) => (narrowed && !filteredCodes.has(code) ? NO_DATA : layerValue(byCode.get(code), layer).color)}
            onSelect={(code) => byCode.has(code) && router.push(`/guia/pais/${code}`)}
            tooltip={(code, name) => {
              const c = byCode.get(code);
              return (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 font-bold">
                    <Flag code={code} className="h-4 w-6" />
                    {c?.name_es ?? name}
                  </div>
                  {c ? (
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
                      <dt className="text-muted-foreground">Cobertura</dt>
                      <dd>{c.coverage ? COVERAGE[c.coverage].label : "Sin datos"}</dd>
                      <dt className="text-muted-foreground">Conduce por</dt>
                      <dd>{c.driving_side ? DRIVING[c.driving_side].label.toLowerCase() : "?"}</dd>
                      {c.camera_gens.length > 0 && (
                        <>
                          <dt className="text-muted-foreground">Cámaras</dt>
                          <dd>{c.camera_gens.map((g) => GENS[g]).join(", ")}</dd>
                        </>
                      )}
                      {c.tld && (
                        <>
                          <dt className="text-muted-foreground">Dominio</dt>
                          <dd className="font-mono">{c.tld}</dd>
                        </>
                      )}
                    </dl>
                  ) : (
                    <span className="text-xs text-muted-foreground">Sin datos en la guía</span>
                  )}
                </div>
              );
            }}
          />
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
            {legendFor(layer).map((l) => (
              <span key={l.label} className="inline-flex items-center gap-1.5">
                <span className="size-3 rounded-sm" style={{ background: l.color }} />
                {l.label}
              </span>
            ))}
          </div>
        </>
      )}

      <div className="grid grid-cols-3 gap-3">
        <Stat label="Con cobertura" value={stats.official} />
        <Stat label="Solo trekker" value={stats.trekker} />
        <Stat label="Por la izquierda" value={stats.left} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card className="gap-1 py-3">
      <CardContent className="px-3">
        <div className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</div>
        <div className="font-mono text-2xl font-black">{value}</div>
      </CardContent>
    </Card>
  );
}
