import { canRead, getGuideAccess } from "@/lib/guide-server";
import type { GuideCountry, GuideTopic } from "@/lib/guide";
import { GuideProvider } from "@/components/guide/guide-context";
import { GuideShell } from "@/components/guide/guide-shell";
import { GuideChat } from "@/components/guide/guide-chat";

export const dynamic = "force-dynamic";

/** Sin acceso, cada página muestra su pantalla de solicitud. Con acceso, sidebar + contenido. */
export default async function GuideLayout({ children }: { children: React.ReactNode }) {
  const { supabase, access } = await getGuideAccess();
  if (!canRead(access)) return <>{children}</>;

  const [{ data: countries }, { data: topics }, { data: clues }] = await Promise.all([
    supabase.from("guide_countries").select("*").order("name_es"),
    supabase.from("guide_topics").select("*").order("sort"),
    supabase.from("guide_clues").select("topic_slug, country_code, image_url, visual"),
  ]);
  const counts: Record<string, Set<string>> = {};
  const ready: Record<string, string[]> = {};
  for (const c of clues ?? []) {
    (counts[c.topic_slug] ??= new Set()).add(c.country_code);
    // Un tema está listo en un país cuando tiene al menos una pista con imagen.
    if (c.image_url || c.visual) {
      const list = (ready[c.country_code] ??= []);
      if (!list.includes(c.topic_slug)) list.push(c.topic_slug);
    }
  }

  return (
    <GuideProvider
      countries={(countries ?? []) as GuideCountry[]}
      topics={(topics ?? []) as GuideTopic[]}
      clueCounts={Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v.size]))}
      isAdmin={access === "admin"}
      ready={ready}
    >
      <GuideShell>{children}</GuideShell>
      {access === "admin" && <GuideChat />}
    </GuideProvider>
  );
}
