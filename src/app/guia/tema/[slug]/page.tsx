import { notFound } from "next/navigation";
import { canRead, getGuideAccess } from "@/lib/guide-server";
import type { GuideClue, GuideCountry, GuideTopic } from "@/lib/guide";
import { withSignedImages } from "@/lib/guide-images";
import { TopicIcon } from "@/components/guide/topic-icon";
import { TopicExplorer } from "@/components/guide/topic-explorer";
import { Breadcrumbs } from "@/components/guide/breadcrumbs";
import { DEFAULTS } from "@/components/guide/visuals/types";
import { AccessGate } from "../../access-gate";
import { ClueForm } from "./clue-form";

export const dynamic = "force-dynamic";

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, access } = await getGuideAccess();
  if (!canRead(access)) return <AccessGate access={access} />;

  const [{ data: topic }, { data: clues }, { data: countries }] = await Promise.all([
    supabase.from("guide_topics").select("*").eq("slug", slug).maybeSingle(),
    supabase.from("guide_clues").select("*").eq("topic_slug", slug).order("sort"),
    supabase.from("guide_countries").select("code, name_es, continent, coverage").order("name_es"),
  ]);
  if (!topic) notFound();
  const t = topic as GuideTopic;
  const signed = await withSignedImages(supabase, (clues ?? []) as GuideClue[]);
  const list = (countries ?? []) as Pick<GuideCountry, "code" | "name_es" | "continent" | "coverage">[];

  return (
    <div className="flex flex-col gap-5">
      <Breadcrumbs items={[{ label: "Estudiar" }, { label: t.title }]} />
      <header className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
          <TopicIcon name={t.icon} className="size-5" />
        </span>
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{t.title}</h1>
          {t.description && <p className="text-sm text-muted-foreground">{t.description}</p>}
        </div>
      </header>
      <TopicExplorer clues={signed} countries={list} />
      {access === "admin" && (
        <ClueForm
          topic={t.slug}
          countries={list.filter((c) => c.coverage && c.coverage !== "none")}
          defaultVisual={t.slug === "cruces-peatonales" ? DEFAULTS.pedestrian : t.slug === "lineas" ? DEFAULTS.road : t.slug === "bolardos" ? DEFAULTS.bollard : null}
        />
      )}
    </div>
  );
}
