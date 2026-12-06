import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Map as MapIcon, MapPinned } from "lucide-react";
import { canRead, getGuideAccess } from "@/lib/guide-server";
import { COVERAGE, DRIVING, GENS, KIND, propLabels, type GuideClue, type GuideCountry, type GuideTopic, type GuideVariant } from "@/lib/guide";
import { withSignedImages } from "@/lib/guide-images";
import { hasRegions } from "@/data/regions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Flag } from "@/components/guide/flag";
import { TopicIcon } from "@/components/guide/topic-icon";
import { visualOf } from "@/components/guide/visuals/types";
import { ClueVisual } from "@/components/guide/visuals/visual";
import { Zoomable } from "@/components/guide/zoomable";
import { CountryShape } from "@/components/game/country-shape";
import { AccessGate } from "../../access-gate";
import { CountryEditor } from "./country-editor";
import { QuickAdd } from "./quick-add";
import { EditClue } from "./edit-clue";
import { ImagePlaceholder } from "@/components/guide/image-placeholder";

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
  const { data: variantRows } = await supabase.from("guide_variants").select("*").order("sort");
  const variants = (variantRows ?? []) as GuideVariant[];
  const colorOf = (topic: string, label: string) => variants.find((v) => v.topic_slug === topic && v.label === label)?.color;
  if (!country) notFound();
  const c = country as GuideCountry;
  const signed = await withSignedImages(supabase, (clues ?? []) as GuideClue[]);
  const { data: confusables } = c.confusables.length
    ? await supabase.from("guide_countries").select("code, name_es").in("code", c.confusables)
    : { data: [] as { code: string; name_es: string }[] };
  const isAdmin = access === "admin";
  const regions = hasRegions(c.code);
  const continentQ = c.continent ? `?c=${encodeURIComponent(c.continent)}` : "";

  return (
    <div className="mx-auto flex w-full max-w-[800px] flex-col gap-6">
      <header className="flex items-center gap-4">
        <Flag code={c.code} className="h-12 w-16 sm:h-14 sm:w-20" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-black tracking-tight text-balance sm:text-4xl">{c.name_es}</h1>
          <p className="text-sm text-muted-foreground">{[KIND[c.kind], c.subregion ?? c.continent].filter(Boolean).join(" · ")}</p>
        </div>
        {/^[A-Z]{2}$/.test(c.code) && <CountryShape code={c.code} className="hidden h-20 w-32 sm:block" />}
      </header>

      {/* Metas base */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Fact label="Cobertura">
          {c.coverage ? (
            <span className="inline-flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: COVERAGE[c.coverage].color }} />
              {COVERAGE[c.coverage].label}
            </span>
          ) : (
            "Sin datos"
          )}
        </Fact>
        <Fact label="Conducción">{c.driving_side ? `Por la ${DRIVING[c.driving_side].label.toLowerCase()}` : "—"}</Fact>
        <Fact label="Dominio">
          <span className="font-mono">{c.tld ?? "—"}</span>
        </Fact>
        <Fact label="Alfabeto">{c.alphabet.length ? c.alphabet.join(", ") : "—"}</Fact>
        <Fact label="Cámaras" wide>
          {c.camera_gens.length ? (
            <span className="flex flex-wrap gap-1">
              {c.camera_gens.map((g) => (
                <Badge key={g} variant="secondary">
                  {GENS[g] ?? g}
                </Badge>
              ))}
            </span>
          ) : (
            "—"
          )}
        </Fact>
        <Fact label="Idiomas" wide>
          {c.languages.length ? c.languages.join(", ") : "—"}
        </Fact>
        <Fact label="Se confunde con" full>
          {confusables?.length ? (
            <span className="flex flex-wrap gap-1.5">
              {confusables.map((x) => (
                <Link key={x.code} href={`/guia/pais/${x.code}`}>
                  <Badge variant="outline" className="gap-1.5 py-1 hover:bg-accent">
                    <Flag code={x.code} className="h-3 w-4" />
                    {x.name_es}
                  </Badge>
                </Link>
              ))}
            </span>
          ) : (
            "—"
          )}
        </Fact>
      </div>

      {c.notes && <p className="whitespace-pre-line rounded-xl border bg-card p-4 text-sm leading-relaxed">{c.notes}</p>}

      {/* Metas por tema */}
      <div className="grid gap-4 sm:grid-cols-2">
        {((topics ?? []) as GuideTopic[]).map((t) => {
          const list = signed.filter((cl) => cl.topic_slug === t.slug);
          const national = list.filter((cl) => !cl.region);
          const regional = list.filter((cl) => cl.region);
          const done = list.some((cl) => cl.image_url || visualOf(cl));
          return (
            <Card key={t.slug} className="gap-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TopicIcon name={t.icon} className="size-4 text-primary" />
                  {t.title}
                  {isAdmin && (
                    <Badge variant={done ? "success" : "outline"} className="text-[10px]">
                      {done ? "Listo" : "Pendiente"}
                    </Badge>
                  )}
                </CardTitle>
                {national[0]?.variant && (
                  <CardDescription className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full" style={{ background: colorOf(t.slug, national[0].variant) ?? "var(--muted-foreground)" }} />
                    {national[0].variant}
                  </CardDescription>
                )}
                <CardAction className="flex gap-1">
                  {regions && (regional.length > 0 || isAdmin) && (
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/guia/pais/${c.code}/tema/${t.slug}`}>
                        <MapPinned /> Regiones
                      </Link>
                    </Button>
                  )}
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/guia/tema/${t.slug}${continentQ}`}>
                      <MapIcon /> Mapa
                    </Link>
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {national.length === 0 && (
                  <ImagePlaceholder className="h-32 w-full" label={regional.length ? `Varía por región (${regional.length})` : "Sin datos"} />
                )}
                {national.map((cl) => (
                  <div key={cl.id} className="flex gap-3">
                    {visualOf(cl) || cl.image_url ? (
                      <Zoomable className="relative h-28 w-32 shrink-0 overflow-hidden rounded-lg bg-secondary/40" caption={[cl.title, cl.body].filter(Boolean).join(" · ")} big={<>{visualOf(cl) ? <ClueVisual v={visualOf(cl)!} className="absolute inset-0 m-auto h-full w-auto max-w-full" /> : <img src={cl.image_url!} alt="" className="absolute inset-0 size-full object-contain" />}</>}>
                        {visualOf(cl) ? (
                          <ClueVisual v={visualOf(cl)!} className="absolute inset-0 m-auto h-full w-auto p-2" />
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={cl.image_url!} alt={cl.title ?? ""} className="absolute inset-0 size-full object-contain p-2" />
                        )}
                      </Zoomable>
                    ) : (
                      <ImagePlaceholder className="h-28 w-32 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1 text-sm">
                      {cl.title && <div className="font-semibold">{cl.title}</div>}
                      {propLabels(cl.topic_slug, cl.props).length > 0 && (
                        <div className="mb-1 flex flex-wrap gap-1">
                          {propLabels(cl.topic_slug, cl.props).map((l) => (
                            <Badge key={l} variant="outline" className="text-[10px]">
                              {l}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {cl.body && <p className="text-muted-foreground">{cl.body}</p>}
                      {cl.source_url && (
                        <a href={cl.source_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-primary">
                          Fuente <ExternalLink className="size-3" />
                        </a>
                      )}
                    </div>
                    {isAdmin && <EditClue clue={cl} variants={variants.filter((v) => v.topic_slug === t.slug)} countryName={c.name_es} />}
                  </div>
                ))}
                {isAdmin && <QuickAdd topic={t.slug} country={{ code: c.code, name_es: c.name_es }} variants={variants} />}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {isAdmin && <CountryEditor country={c} />}
    </div>
  );
}

function Fact({ label, children, wide, full }: { label: string; children: React.ReactNode; wide?: boolean; full?: boolean }) {
  return (
    <div
      className={
        full ? "col-span-2 rounded-xl border bg-card p-3 md:col-span-4" : wide ? "col-span-2 rounded-xl border bg-card p-3" : "rounded-xl border bg-card p-3"
      }
    >
      <div className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</div>
      <div className="mt-1 text-sm font-semibold">{children}</div>
    </div>
  );
}
