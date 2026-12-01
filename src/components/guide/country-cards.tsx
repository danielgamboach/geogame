import Link from "next/link";
import { COVERAGE, DRIVING, GENS, type GuideCountry } from "@/lib/guide";
import { Flag } from "./flag";

/** Vista de fichas: una tarjeta por país con lo esencial. */
export function CountryCards({ countries }: { countries: GuideCountry[] }) {
  if (countries.length === 0) {
    return <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Ningún país coincide con los filtros.</p>;
  }
  return (
    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3">
      {countries.map((c) => (
        <Link key={c.code} href={`/guia/pais/${c.code}`} className="group flex flex-col gap-3 rounded-2xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/60">
          <div className="flex items-center gap-3">
            <Flag code={c.code} className="h-8 w-11 shrink-0" />
            <div className="min-w-0">
              <div className="truncate font-bold leading-tight group-hover:text-primary">{c.name_es}</div>
              <div className="truncate text-xs text-muted-foreground">{c.subregion ?? c.continent ?? "—"}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
            {c.coverage && (
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5">
                <span className="size-2 rounded-full" style={{ background: COVERAGE[c.coverage].color }} />
                {COVERAGE[c.coverage].label}
              </span>
            )}
            {c.driving_side && (
              <span className="rounded-full bg-secondary px-2 py-0.5">
                {c.driving_side === "left" ? "⬅" : "➡"} {DRIVING[c.driving_side].label}
              </span>
            )}
            {c.tld && <span className="rounded-full bg-secondary px-2 py-0.5 font-mono">{c.tld}</span>}
          </div>
          {c.camera_gens.length > 0 && (
            <div className="flex flex-wrap gap-1 text-[10px] text-muted-foreground">
              {c.camera_gens.map((g) => <span key={g} className="rounded border px-1.5 py-0.5">{GENS[g] ?? g}</span>)}
            </div>
          )}
        </Link>
      ))}
    </div>
  );
}
