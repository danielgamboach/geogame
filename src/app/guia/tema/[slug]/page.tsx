import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { type GuideClue, type GuideCountry, type GuideTopic } from "@/lib/guide";
import { canRead, getGuideAccess } from "@/lib/guide-server";
import { withSignedImages } from "@/lib/guide-images";
import { TopicIcon } from "@/components/guide/topic-icon";
import { TopicExplorer } from "@/components/guide/topic-explorer";
import { AccessGate } from "../../access-gate";
import { ClueForm } from "./clue-form";
import { DEFAULTS } from "@/components/guide/visuals/types";

export const dynamic = "force-dynamic";

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { supabase, access } = await getGuideAccess();
  if (!canRead(access)) return <AccessGate access={access} />;

  const [{ data: topic }, { data: clues }, { data: countries }] = await Promise.all([
    supabase.from("guide_topics").select("*").eq("slug", slug).maybeSingle(),
    supabase.from("guide_clues").select("*").eq("topic_slug", slug).order("sort"),
    supabase.from("guide_countries").select("code, name_es, continent").order("name_es"),
  ]);
  if (!topic) notFound();
  const t = topic as GuideTopic;
  const signed = await withSignedImages(supabase, (clues ?? []) as GuideClue[]);

  return (
    <div className="flex flex-col gap-5 pt-2">
      <Link href="/guia" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Guía
      </Link>
      <header className="flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
          <TopicIcon name={t.icon} className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{t.title}</h1>
          {t.description && <p className="text-sm text-muted-foreground sm:text-base">{t.description}</p>}
        </div>
      </header>
      <TopicExplorer clues={signed} countries={(countries ?? []) as Pick<GuideCountry, "code" | "name_es" | "continent">[]} />
      {access === "admin" && (
        <ClueForm
          topic={t.slug}
          countries={(countries ?? []) as Pick<GuideCountry, "code" | "name_es">[]}
          defaultVisual={t.slug === "cruces-peatonales" ? DEFAULTS.pedestrian : t.slug === "lineas" ? DEFAULTS.road : t.slug === "bolardos" ? DEFAULTS.bollard : null}
        />
      )}
    </div>
  );
}
