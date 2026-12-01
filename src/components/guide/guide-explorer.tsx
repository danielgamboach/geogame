"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { COVERAGE, DRIVING, GENS, LAYERS, NO_DATA, layerValue, legendFor, type GuideCountry, type GuideTopic, type Layer } from "@/lib/guide";
import { normalize } from "@/lib/game/match";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WorldMap } from "./world-map";
import { Flag } from "./flag";
import { TopicIcon } from "./topic-icon";
import { CountryCards } from "./country-cards";
import { CountryFilters, EMPTY_FILTERS, isFiltering, matches, type Filters } from "./country-filters";

export function GuideExplorer({ countries, topics, clueCounts }: { countries: GuideCountry[]; topics: GuideTopic[]; clueCounts: Record<string, number> }) {
  const router = useRouter();
  const [layer, setLayer] = useState<Layer>("coverage");
  const [q, setQ] = useState("");
  const [view, setView] = useState<"map" | "cards">("map");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const continents = useMemo(() => [...new Set(countries.map((c) => c.continent).filter(Boolean))].sort() as string[], [countries]);
  const filtered = useMemo(() => countries.filter((c) => matches(c, filters)), [countries, filters]);
  const filteredCodes = useMemo(() => new Set(filtered.map((c) => c.code)), [filtered]);
  const byCode = useMemo(() => new Map(countries.map((c) => [c.code, c])), [countries]);

  const results = useMemo(() => {
    const n = normalize(q);
    if (!n) return [];
    return countries
      .filter((c) => [c.name_es, c.name_en, c.code].some((s) => normalize(s).includes(n)))
      .slice(0, 8);
  }, [q, countries]);

  const stats = useMemo(() => {
    const countries = filtered;
    const official = countries.filter((c) => c.coverage === "official").length;
    const trekker = countries.filter((c) => c.coverage === "trekker").length;
    const left = countries.filter((c) => c.driving_side === "left").length;
    return { official, trekker, left };
  }, [filtered]);

  return (
    <div className="flex flex-col gap-5">
      {/* Buscador */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar país o territorio…" className="h-12 pl-9" />
        {results.length > 0 && (
          <ul className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl border bg-popover shadow-2xl">
            {results.map((c) => (
              <li key={c.code}>
                <Link href={`/guia/pais/${c.code}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-secondary">
                  <Flag code={c.code} className="h-5 w-7" />
                  <span className="flex-1 font-semibold">{c.name_es}</span>
                  <span className="text-xs text-muted-foreground">{c.coverage ? COVERAGE[c.coverage].label : ""}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-full border bg-card p-1">
          {([["map", "Mapa"], ["cards", "Fichas"]] as const).map(([k, l]) => (
            <button
              key={k}
              onClick={() => setView(k)}
              className={cn("rounded-full px-4 py-1.5 text-sm font-semibold", view === k ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
            >
              {l}
            </button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">{filtered.length} de {countries.length}</span>
      </div>

      <details className="group rounded-2xl border bg-card/50 p-3" open={isFiltering(filters) || undefined}>
        <summary className="cursor-pointer list-none text-sm font-semibold">
          Filtros {isFiltering(filters) && <span className="text-primary">· activos</span>}
        </summary>
        <div className="pt-3">
          <CountryFilters value={filters} onChange={setFilters} continents={continents} />
        </div>
      </details>

      {view === "cards" && <CountryCards countries={filtered} />}

      {view === "map" && (
      <>
      {/* Capas */}
      <div className="flex flex-wrap items-center gap-2">
        {LAYERS.map((l) => (
          <button
            key={l.id}
            onClick={() => setLayer(l.id)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors",
              layer === l.id ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {l.label}
          </button>
        ))}
      </div>

      <WorldMap
        fill={(code) => (isFiltering(filters) && !filteredCodes.has(code) ? NO_DATA : layerValue(byCode.get(code), layer).color)}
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

      {/* Temas */}
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-bold tracking-wider text-muted-foreground uppercase">Estudiar</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {topics.map((t) => (
            <Link key={t.slug} href={`/guia/tema/${t.slug}`} className="group flex flex-col gap-2 rounded-2xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/60">
              <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary transition-transform group-hover:rotate-6">
                <TopicIcon name={t.icon} />
              </span>
              <span className="font-bold leading-tight">{t.title}</span>
              <span className="text-xs text-muted-foreground">{clueCounts[t.slug] ?? 0} países</span>
            </Link>
          ))}
        </div>
      </section>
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
