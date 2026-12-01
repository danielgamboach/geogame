import Link from "next/link";
import { notFound } from "next/navigation";
import { canRead, getGuideAccess } from "@/lib/guide-server";
import type { GuideClue, GuideCountry, GuideTopic, GuideVariant } from "@/lib/guide";
import { withSignedImages } from "@/lib/guide-images";
import { hasRegions } from "@/data/regions";
import { Flag } from "@/components/guide/flag";
import { RegionExplorer } from "@/components/guide/region-explorer";
import { AccessGate } from "../../../../access-gate";
import { ClueForm } from "../../../../tema/[slug]/clue-form";

export const dynamic = "force-dynamic";

export default async function CountryTopicRegions({ params }: { params: Promise<{ code: string; slug: string }> }) {
  const { code, slug } = await params;
  const { supabase, access } = await getGuideAccess();
  if (!canRead(access)) return <AccessGate access={access} />;
  if (!hasRegions(code)) notFound();

  const [{ data: country }, { data: topic }, { data: clues }] = await Promise.all([
    supabase.from("guide_countries").select("code, name_es, continent").eq("code", code).maybeSingle(),
    supabase.from("guide_topics").select("*").eq("slug", slug).maybeSingle(),
    supabase.from("guide_clues").select("*").eq("country_code", code).eq("topic_slug", slug),
  ]);
  if (!country || !topic) notFound();
  const c = country as Pick<GuideCountry, "code" | "name_es" | "continent">;
  const t = topic as GuideTopic;
  const signed = await withSignedImages(supabase, (clues ?? []) as GuideClue[]);
  const { data: variantRows } = await supabase.from("guide_variants").select("*").eq("topic_slug", slug).order("sort");
  const variants = (variantRows ?? []) as GuideVariant[];

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center gap-3">
        <Flag code={c.code} className="h-9 w-12" />
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{t.title} en {c.name_es}</h1>
          <p className="text-sm text-muted-foreground">Varía por región. Pasa el mouse por el mapa para ver cada una.</p>
        </div>
      </header>
      <RegionExplorer country={c.code} clues={signed} variants={variants} />
      {access === "admin" && <ClueForm topic={t.slug} countries={[{ code: c.code, name_es: c.name_es }]} presetCountry={c.code} variants={variants} />}
      <p className="text-xs text-muted-foreground">
        <Link href={`/guia/pais/${c.code}`} className="underline">Volver a {c.name_es}</Link>
      </p>
    </div>
  );
}
