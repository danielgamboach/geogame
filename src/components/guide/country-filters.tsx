"use client";

import { COVERAGE, DRIVING, GENS, KIND, type GuideCountry } from "@/lib/guide";
import { cn } from "@/lib/utils";

export type Filters = {
  continent: string | null;
  coverage: string | null;
  driving: string | null;
  gen: string | null;
  kind: string | null;
};

export const EMPTY_FILTERS: Filters = { continent: null, coverage: null, driving: null, gen: null, kind: null };

export function matches(c: GuideCountry, f: Filters) {
  if (f.continent && c.continent !== f.continent) return false;
  if (f.coverage === "any" ? !(c.coverage === "official" || c.coverage === "trekker") : f.coverage && c.coverage !== f.coverage) return false;
  if (f.driving && c.driving_side !== f.driving) return false;
  if (f.gen && !c.camera_gens.includes(f.gen)) return false;
  if (f.kind && c.kind !== f.kind) return false;
  return true;
}

export const isFiltering = (f: Filters) => Object.values(f).some(Boolean);

export function CountryFilters({ value, onChange, continents, stacked }: { value: Filters; onChange: (f: Filters) => void; continents: string[]; stacked?: boolean }) {
  const set = (k: keyof Filters, v: string | null) => onChange({ ...value, [k]: value[k] === v ? null : v });
  return (
    <div className="flex flex-col gap-2">
      <Group stacked={stacked} label="Continente" options={continents.map((c) => [c, c])} value={value.continent} onPick={(v) => set("continent", v)} />
      <Group stacked={stacked} label="Cobertura" options={[["any", "Con cobertura"], ...Object.entries(COVERAGE).map(([k, v]) => [k, v.label] as [string, string])]} value={value.coverage} onPick={(v) => set("coverage", v)} />
      <Group stacked={stacked} label="Conduce por" options={Object.entries(DRIVING).map(([k, v]) => [k, v.label])} value={value.driving} onPick={(v) => set("driving", v)} />
      <Group stacked={stacked} label="Cámara" options={Object.entries(GENS)} value={value.gen} onPick={(v) => set("gen", v)} />
      <Group stacked={stacked} label="Tipo" options={Object.entries(KIND)} value={value.kind} onPick={(v) => set("kind", v)} />
      {isFiltering(value) && (
        <button onClick={() => onChange(EMPTY_FILTERS)} className="self-start text-xs font-semibold text-primary">
          Limpiar filtros
        </button>
      )}
    </div>
  );
}

function Group({ label, options, value, onPick, stacked }: { label: string; options: [string, string][]; value: string | null; onPick: (v: string) => void; stacked?: boolean }) {
  return (
    <div className={cn("flex gap-2", stacked ? "flex-col gap-1" : "items-start")}>
      <span className={cn("shrink-0 text-xs font-semibold text-muted-foreground", !stacked && "w-24 pt-1.5")}>{label}</span>
      <div className={cn("-mx-1 flex gap-1.5 px-1 pb-1", stacked ? "flex-wrap" : "overflow-x-auto [scrollbar-width:none] sm:flex-wrap sm:overflow-visible")}>
        {options.map(([k, l]) => (
          <button
            key={k}
            onClick={() => onPick(k)}
            className={cn(
              "shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors",
              value === k ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
