"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Globe2, Search, SlidersHorizontal, X } from "lucide-react";
import { COVERAGE } from "@/lib/guide";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useGuide } from "./guide-context";
import { CountryFilters } from "./country-filters";
import { Flag } from "./flag";
import { TopicIcon } from "./topic-icon";

const ORDER = ["América", "Europa", "Asia", "África", "Oceanía", "Antártida", "Otros"];

/** Sidebar de la guía: buscador, filtros, temas y lista de países por continente. */
export function GuideSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { countries, topics, clueCounts, filters, setFilters, query, setQuery, filtered } = useGuide();
  const pathname = usePathname();
  const [showFilters, setShowFilters] = useState(false);
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const continents = useMemo(() => [...new Set(countries.map((c) => c.continent).filter(Boolean))].sort() as string[], [countries]);
  const active = Object.values(filters).filter(Boolean).length;

  const grouped = useMemo(() => {
    const m = new Map<string, typeof filtered>();
    for (const c of filtered) {
      const k = c.continent ?? "Otros";
      m.set(k, [...(m.get(k) ?? []), c]);
    }
    return [...m.entries()].sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));
  }, [filtered]);

  const toggle = (k: string) =>
    setClosed((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Encabezado */}
      <div className="flex flex-col gap-3 border-b p-3">
        <Link href="/guia" onClick={onNavigate} className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-bold", pathname === "/guia" ? "bg-secondary" : "hover:bg-secondary/60")}>
          <Globe2 className="size-4 text-primary" /> Mapa y fichas
        </Link>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar país…" className="h-9 pr-8 pl-8 text-sm" />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Limpiar" className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground">
              <X className="size-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters((s) => !s)}
          className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm font-semibold hover:bg-secondary/60"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="size-4" /> Filtros
            {active > 0 && <span className="rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground">{active}</span>}
          </span>
          <ChevronDown className={cn("size-4 transition-transform", showFilters && "rotate-180")} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
        {showFilters && (
          <div className="mb-3 border-b px-2 pb-3">
            <CountryFilters value={filters} onChange={setFilters} continents={continents} stacked />
          </div>
        )}
        {/* Temas */}
        <SectionLabel>Estudiar</SectionLabel>
        <nav className="mb-3 flex flex-col">
          {topics.map((t) => {
            const href = `/guia/tema/${t.slug}`;
            return (
              <Link
                key={t.slug}
                href={href}
                onClick={onNavigate}
                className={cn("flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm", pathname === href ? "bg-secondary font-semibold text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground")}
              >
                <TopicIcon name={t.icon} className="size-4" />
                <span className="flex-1 truncate">{t.title}</span>
                <span className="font-mono text-[10px]">{clueCounts[t.slug] ?? 0}</span>
              </Link>
            );
          })}
        </nav>

        {/* Países */}
        <SectionLabel>
          Países <span className="font-mono normal-case">{filtered.length}/{countries.length}</span>
        </SectionLabel>
        {grouped.length === 0 && <p className="px-2 py-4 text-sm text-muted-foreground">Sin resultados.</p>}
        {grouped.map(([continent, list]) => {
          const open = !closed.has(continent) || !!query;
          return (
            <div key={continent} className="mb-1">
              <button onClick={() => toggle(continent)} className="flex w-full items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
                <ChevronDown className={cn("size-3.5 transition-transform", !open && "-rotate-90")} />
                {continent}
                <span className="ml-auto font-mono text-[10px]">{list.length}</span>
              </button>
              {open && (
                <ul className="flex flex-col">
                  {list.map((c) => {
                    const href = `/guia/pais/${c.code}`;
                    return (
                      <li key={c.code}>
                        <Link
                          href={href}
                          onClick={onNavigate}
                          className={cn(
                            "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm",
                            pathname === href ? "bg-primary/15 font-semibold text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                          )}
                        >
                          <Flag code={c.code} className="h-3.5 w-5 shrink-0" />
                          <span className="flex-1 truncate">{c.name_es}</span>
                          {c.coverage && <span className="size-2 shrink-0 rounded-full" style={{ background: COVERAGE[c.coverage].color }} title={COVERAGE[c.coverage].label} />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center justify-between px-2 pt-2 pb-1 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">{children}</div>;
}
