"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { GuideClue, GuideCountry } from "@/lib/guide";
import { NO_DATA } from "@/lib/guide";
import { cn } from "@/lib/utils";
import { WorldMap } from "./world-map";
import { Flag } from "./flag";

type C = Pick<GuideCountry, "code" | "name_es" | "continent">;

/** Mapa de un tema: países con pistas resaltados; el hover muestra la imagen. */
export function TopicExplorer({ clues, countries }: { clues: GuideClue[]; countries: C[] }) {
  const router = useRouter();
  const [continent, setContinent] = useState<string | null>(null);
  const names = useMemo(() => new Map(countries.map((c) => [c.code, c])), [countries]);
  const byCountry = useMemo(() => {
    const m = new Map<string, GuideClue[]>();
    for (const c of clues) m.set(c.country_code, [...(m.get(c.country_code) ?? []), c]);
    return m;
  }, [clues]);
  const continents = useMemo(() => [...new Set([...byCountry.keys()].map((k) => names.get(k)?.continent).filter(Boolean))] as string[], [byCountry, names]);
  const visible = [...byCountry.entries()].filter(([code]) => !continent || names.get(code)?.continent === continent);

  return (
    <div className="flex flex-col gap-5">
      <WorldMap
        fill={(code) => (byCountry.has(code) ? (continent && names.get(code)?.continent !== continent ? "oklch(0.4 0.06 215)" : "var(--primary)") : NO_DATA)}
        onSelect={(code) => byCountry.has(code) && router.push(`/guia/pais/${code}`)}
        tooltip={(code, name) => {
          const list = byCountry.get(code);
          const first = list?.[0];
          return (
            <div className="flex w-56 flex-col gap-2">
              <div className="flex items-center gap-2 font-bold">
                <Flag code={code} className="h-4 w-6" />
                {names.get(code)?.name_es ?? name}
              </div>
              {first ? (
                <>
                  {first.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={first.image_url} alt="" className="aspect-video w-full rounded-lg object-cover" />
                  )}
                  {first.title && <div className="text-xs font-semibold">{first.title}</div>}
                  {first.body && <div className="line-clamp-3 text-xs text-muted-foreground">{first.body}</div>}
                  {list!.length > 1 && <div className="text-[10px] text-muted-foreground">+{list!.length - 1} más</div>}
                </>
              ) : (
                <span className="text-xs text-muted-foreground">Sin pistas todavía</span>
              )}
            </div>
          );
        }}
      />

      {clues.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          Este tema todavía está vacío. Agrega la primera pista abajo.
        </p>
      ) : (
        <>
          {continents.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {[null, ...continents].map((c) => (
                <button
                  key={c ?? "all"}
                  onClick={() => setContinent(c)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm font-semibold",
                    continent === c ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground"
                  )}
                >
                  {c ?? "Todos"}
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map(([code, list]) => (
              <Link key={code} href={`/guia/pais/${code}`} className="group overflow-hidden rounded-xl border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/60">
                {list[0].image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={list[0].image_url} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                ) : (
                  <div className="grid aspect-video place-items-center bg-secondary/50"><Flag code={code} className="h-8 w-12" /></div>
                )}
                <div className="flex items-center gap-2 p-2.5 text-sm">
                  <Flag code={code} className="h-3.5 w-5" />
                  <span className="truncate font-semibold">{names.get(code)?.name_es ?? code}</span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
