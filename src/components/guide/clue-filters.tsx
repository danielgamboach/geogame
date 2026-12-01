"use client";

import { ListFilter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";

export type Facet = {
  key: string;
  label: string;
  options: { value: string; label: string; count: number; color?: string; swatch?: string[] }[];
  /** Mostrar las opciones como círculos de color en vez de una lista. */
  swatches?: boolean;
};
export type FilterState = Record<string, string[]>;

/** Botón "Filtros" con facetas en un popover, al estilo de los filtros de tablas de shadcn. */
export function ClueFilters({ facets, value, onChange }: { facets: Facet[]; value: FilterState; onChange: (v: FilterState) => void }) {
  const active = Object.values(value).reduce((n, v) => n + v.length, 0);
  const toggle = (key: string, opt: string) => {
    const cur = value[key] ?? [];
    const next = cur.includes(opt) ? cur.filter((o) => o !== opt) : [...cur, opt];
    onChange({ ...value, [key]: next });
  };
  const labelOf = (key: string, v: string) => facets.find((f) => f.key === key)?.options.find((o) => o.value === v)?.label ?? v;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-8 border-dashed">
            <ListFilter /> Filtros
            {active > 0 && (
              <Badge variant="secondary" className="ml-1 rounded-sm px-1.5 font-mono text-[10px]">
                {active}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="max-h-[70dvh] w-72 overflow-y-auto p-0">
          <FacetList facets={facets} value={value} onChange={onChange} />
        </PopoverContent>
      </Popover>

      {Object.entries(value).flatMap(([k, vs]) =>
        vs.map((v) => (
          <Badge key={k + v} variant="secondary" className="h-8 gap-1 rounded-md pr-1 font-normal">
            {labelOf(k, v)}
            <button className="rounded-sm p-0.5 hover:bg-background/50" onClick={() => toggle(k, v)} aria-label="Quitar filtro">
              <X className="size-3" />
            </button>
          </Badge>
        )),
      )}
    </div>
  );
}

/** Lista de facetas con casillas (se usa dentro del popover y como panel lateral). */
export function FacetList({ facets, value, onChange }: { facets: Facet[]; value: FilterState; onChange: (v: FilterState) => void }) {
  const active = Object.values(value).reduce((n, v) => n + v.length, 0);
  const toggle = (key: string, opt: string) => {
    const cur = value[key] ?? [];
    const next = cur.includes(opt) ? cur.filter((o) => o !== opt) : [...cur, opt];
    onChange({ ...value, [key]: next });
  };
  return (
    <>
      {facets.map((f, i) => (
        <div key={f.key}>
          {i > 0 && <Separator />}
          <div className="px-3 pt-3 pb-1 text-xs font-semibold text-muted-foreground">{f.label}</div>
          {f.swatches ? (
            <div className="flex flex-wrap gap-2 px-3 pt-1 pb-3">
              {f.options.map((o) => {
                const checked = (value[f.key] ?? []).includes(o.value);
                const cols = o.swatch ?? [];
                return (
                  <button
                    key={o.value}
                    type="button"
                    title={`${o.label} (${o.count})`}
                    aria-label={o.label}
                    aria-pressed={checked}
                    onClick={() => toggle(f.key, o.value)}
                    className={`size-7 rounded-full border-2 transition-transform hover:scale-110 ${checked ? "border-primary ring-2 ring-primary/40" : "border-border"}`}
                    style={{
                      background:
                        cols.length === 0
                          ? "repeating-linear-gradient(135deg, transparent 0 4px, var(--muted) 4px 6px)"
                          : cols.length === 1
                            ? cols[0]
                            : `linear-gradient(135deg, ${cols[0]} 50%, ${cols[1]} 50%)`,
                    }}
                  />
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col px-1 pb-2">
              {f.options.map((o) => {
                const checked = (value[f.key] ?? []).includes(o.value);
                return (
                  <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-accent">
                    <Checkbox checked={checked} onCheckedChange={() => toggle(f.key, o.value)} />
                    {o.color && <span className="size-2.5 shrink-0 rounded-full" style={{ background: o.color }} />}
                    <span className="flex-1 truncate">{o.label}</span>
                    <span className="font-mono text-xs text-muted-foreground">{o.count}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      ))}
      {active > 0 && (
        <>
          <Separator />
          <Button variant="ghost" size="sm" className="w-full rounded-none" onClick={() => onChange({})}>
            Limpiar filtros
          </Button>
        </>
      )}
    </>
  );
}
