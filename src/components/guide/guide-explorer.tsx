"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { COVERAGE, DRIVING, GENS, LAYERS, NO_DATA, layerValue, legendFor, type Layer } from "@/lib/guide";
import { cn } from "@/lib/utils";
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
        <div className="inline-flex rounded-full border bg-card p-1">
          {([["map", "Mapa"], ["cards", "Fichas"]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setView(k)} className={cn("rounded-full px-4 py-1.5 text-sm font-semibold", view === k ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
              {l}
            </button>
          ))}
        </div>
        {view === "map" && (
          <div className="flex flex-wrap gap-1.5">
            {LAYERS.map((l) => (
              <button
                key={l.id}
                onClick={() => setLayer(l.id)}
                className={cn("rounded-full border px-3 py-1 text-xs font-semibold", layer === l.id ? "border-primary bg-primary/15 text-foreground" : "bg-card text-muted-foreground hover:text-foreground")}
              >
                {l.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {view === "cards" ? (
        <CountryCards countries={filtered} />
      ) : (
        <>
          <WorldMap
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
    <div className="rounded-xl border bg-card p-3">
      <div className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</div>
      <div className="font-mono text-2xl font-black">{value}</div>
    </div>
  );
}
