import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { COVERAGE, DRIVING, GENS, KIND, type GuideClue, type GuideCountry, type GuideTopic } from "@/lib/guide";
import { canRead, getGuideAccess } from "@/lib/guide-server";
import { withSignedImages } from "@/lib/guide-images";
import { Badge } from "@/components/ui/badge";
import { Flag } from "@/components/guide/flag";
import { TopicIcon } from "@/components/guide/topic-icon";
import { CountryShape } from "@/components/game/country-shape";
import { AccessGate } from "../../access-gate";
import { CountryEditor } from "./country-editor";
import { ClueVisual } from "@/components/guide/visuals/visual";

export const dynamic = "force-dynamic";

export default async function CountryPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const { supabase, access } = await getGuideAccess();
  if (!canRead(access)) return <AccessGate access={access} />;

  const [{ data: country }, { data: clues }, { data: topics }] = await Promise.all([
    supabase.from("guide_countries").select("*").eq("code", code).maybeSingle(),
    supabase.from("guide_clues").select("*").eq("country_code", code).order("sort"),
    supabase.from("guide_topics").select("*").order("sort"),
  ]);
  if (!country) notFound();
  const c = country as GuideCountry;
  const signed = await withSignedImages(supabase, (clues ?? []) as GuideClue[]);
  const byTopic = new Map<string, GuideClue[]>();
  for (const cl of signed) byTopic.set(cl.topic_slug, [...(byTopic.get(cl.topic_slug) ?? []), cl]);
  const hasShape = /^[A-Z]{2}$/.test(c.code);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 pt-2">
      <Link href="/guia" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Guía
      </Link>

      <header className="flex items-center gap-4">
        <Flag code={c.code} className="h-12 w-16 sm:h-16 sm:w-24" />
        <div className="min-w-0">
          <h1 className="text-2xl font-black tracking-tight text-balance sm:text-4xl">{c.name_es}</h1>
          <p className="text-sm text-muted-foreground">{[KIND[c.kind], c.subregion ?? c.continent].filter(Boolean).join(" · ")}</p>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
        <dl className="grid grid-cols-2 gap-3">
          <Fact label="Cobertura">
            {c.coverage ? (
              <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: COVERAGE[c.coverage].color }} />{COVERAGE[c.coverage].label}</span>
            ) : "Sin datos"}
          </Fact>
          <Fact label="Conduce por la">{c.driving_side ? DRIVING[c.driving_side].label.toLowerCase() : "?"}</Fact>
          <Fact label="Dominio"><span className="font-mono">{c.tld ?? "—"}</span></Fact>
          <Fact label="Continente">{c.continent ?? "—"}</Fact>
          <Fact label="Cámaras" wide>
            {c.camera_gens.length ? (
              <span className="flex flex-wrap gap-1">{c.camera_gens.map((g) => <Badge key={g} variant="secondary">{GENS[g] ?? g}</Badge>)}</span>
            ) : "—"}
          </Fact>
          <Fact label="Idiomas" wide>{c.languages.length ? c.languages.join(", ") : "—"}</Fact>
        </dl>
        {hasShape && (
          <div className="hidden place-items-center rounded-2xl border bg-card p-4 sm:grid">
            <CountryShape code={c.code} className="h-40 w-full" />
          </div>
        )}
      </div>

      {c.notes && <p className="whitespace-pre-line rounded-2xl border bg-card p-4 text-sm leading-relaxed">{c.notes}</p>}

      <section className="flex flex-col gap-4">
        <h2 className="text-sm font-bold tracking-wider text-muted-foreground uppercase">Pistas</h2>
        {signed.length === 0 && <p className="text-sm text-muted-foreground">Todavía no hay pistas para este país.</p>}
        {(topics as GuideTopic[] | null)?.filter((t) => byTopic.has(t.slug)).map((t) => (
          <div key={t.slug} className="flex flex-col gap-2">
            <Link href={`/guia/tema/${t.slug}`} className="inline-flex items-center gap-2 font-bold hover:text-primary">
              <TopicIcon name={t.icon} className="size-4" /> {t.title}
            </Link>
            <div className="grid gap-3 sm:grid-cols-2">
              {byTopic.get(t.slug)!.map((cl) => (
                <article key={cl.id} className="overflow-hidden rounded-xl border bg-card">
                  {cl.visual && (
                    <div className="grid place-items-center bg-secondary/40 p-4">
                      <ClueVisual v={cl.visual} className="h-36 w-auto max-w-full" />
                    </div>
                  )}
                  {cl.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cl.image_url} alt={cl.title ?? ""} className="aspect-video w-full object-cover" />
                  )}
                  <div className="flex flex-col gap-1 p-3 text-sm">
                    {cl.title && <h3 className="font-bold">{cl.title}</h3>}
                    {cl.body && <p className="whitespace-pre-line text-muted-foreground">{cl.body}</p>}
                    {cl.source_url && (
                      <a href={cl.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary">
                        Fuente <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      {access === "admin" && <CountryEditor country={c} />}
    </div>
  );
}

function Fact({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2 rounded-xl border bg-card p-3" : "rounded-xl border bg-card p-3"}>
      <dt className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  );
}
