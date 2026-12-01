import { type GuideCountry, type GuideTopic } from "@/lib/guide";
import { canRead, getGuideAccess } from "@/lib/guide-server";
import { GuideExplorer } from "@/components/guide/guide-explorer";
import { AccessGate } from "./access-gate";

export const dynamic = "force-dynamic";
export const metadata = { title: "Guía · GeoGame" };

export default async function GuidePage() {
  const { supabase, access } = await getGuideAccess();
  if (!canRead(access)) return <AccessGate access={access} />;

  const [{ data: countries }, { data: topics }, { data: clues }] = await Promise.all([
    supabase.from("guide_countries").select("*").order("name_es"),
    supabase.from("guide_topics").select("*").order("sort"),
    supabase.from("guide_clues").select("topic_slug, country_code"),
  ]);
  const counts: Record<string, Set<string>> = {};
  for (const c of clues ?? []) (counts[c.topic_slug] ??= new Set()).add(c.country_code);

  return (
    <div className="flex flex-col gap-5 pt-2">
      <div>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Guía de GeoGuessr</h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Basada en Plonkit, GeoTips y GeoHints. Pasa el mouse por un país o toca para ver su ficha.
        </p>
      </div>
      <GuideExplorer
        countries={(countries ?? []) as GuideCountry[]}
        topics={(topics ?? []) as GuideTopic[]}
        clueCounts={Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v.size]))}
      />
    </div>
  );
}
