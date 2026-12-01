"use client";

import { COVERAGE, DRIVING, GENS, KIND, type GuideCountry } from "@/lib/guide";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Label } from "@/components/ui/label";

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

/** Filtros de países con ToggleGroup de shadcn/ui (selección única, se desmarca al volver a tocar). */
export function CountryFilters({ value, onChange, continents }: { value: Filters; onChange: (f: Filters) => void; continents: string[] }) {
  const set = (k: keyof Filters) => (v: string) => onChange({ ...value, [k]: v || null });
  return (
    <div className="flex flex-col gap-3">
      <Group label="Continente" value={value.continent} onChange={set("continent")} options={continents.map((c) => [c, c])} />
      <Group label="Cobertura" value={value.coverage} onChange={set("coverage")} options={[["any", "Con cobertura"], ...Object.entries(COVERAGE).map(([k, v]) => [k, v.label] as [string, string])]} />
      <Group label="Conduce por" value={value.driving} onChange={set("driving")} options={Object.entries(DRIVING).map(([k, v]) => [k, v.label])} />
      <Group label="Cámara" value={value.gen} onChange={set("gen")} options={Object.entries(GENS)} />
      <Group label="Tipo" value={value.kind} onChange={set("kind")} options={Object.entries(KIND)} />
    </div>
  );
}

function Group({ label, value, onChange, options }: { label: string; value: string | null; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <ToggleGroup type="single" value={value ?? ""} onValueChange={onChange} variant="outline" size="sm" className="flex w-full flex-wrap justify-start gap-1 *:data-[slot=toggle-group-item]:rounded-md! *:data-[slot=toggle-group-item]:border-l!">
        {options.map(([k, l]) => (
          <ToggleGroupItem key={k} value={k} className="h-7 flex-none px-2 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
            {l}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
