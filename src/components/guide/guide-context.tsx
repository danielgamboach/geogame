"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { GuideCountry, GuideTopic } from "@/lib/guide";
import { EMPTY_FILTERS, matches, type Filters } from "./country-filters";
import { normalize } from "@/lib/game/match";

type Ctx = {
  countries: GuideCountry[];
  topics: GuideTopic[];
  clueCounts: Record<string, number>;
  filters: Filters;
  setFilters: (f: Filters) => void;
  query: string;
  setQuery: (q: string) => void;
  /** Países que pasan filtros y búsqueda. */
  filtered: GuideCountry[];
  isAdmin: boolean;
};

const GuideContext = createContext<Ctx | null>(null);

export function GuideProvider({ countries, topics, clueCounts, isAdmin, children }: { countries: GuideCountry[]; topics: GuideTopic[]; clueCounts: Record<string, number>; isAdmin: boolean; children: React.ReactNode }) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = normalize(query);
    return countries.filter((c) => matches(c, filters) && (!q || [c.name_es, c.name_en, c.code].some((s) => normalize(s).includes(q))));
  }, [countries, filters, query]);
  return (
    <GuideContext.Provider value={{ countries, topics, clueCounts, filters, setFilters, query, setQuery, filtered, isAdmin }}>
      {children}
    </GuideContext.Provider>
  );
}

export function useGuide() {
  const ctx = useContext(GuideContext);
  if (!ctx) throw new Error("useGuide fuera de GuideProvider");
  return ctx;
}
