import { canRead, getGuideAccess } from "@/lib/guide-server";
import type { GuideCountry, GuideTopic } from "@/lib/guide";
import { GuideProvider } from "@/components/guide/guide-context";
import { GuideShell } from "@/components/guide/guide-shell";

export const dynamic = "force-dynamic";

/** Sin acceso, cada página muestra su pantalla de solicitud. Con acceso, sidebar + contenido. */
export default async function GuideLayout({ children }: { children: React.ReactNode }) {
  const { supabase, access } = await getGuideAccess();
  if (!canRead(access)) return <>{children}</>;

  const [{ data: countries }, { data: topics }, { data: clues }] = await Promise.all([
    supabase.from("guide_countries").select("*").order("name_es"),
    supabase.from("guide_topics").select("*").order("sort"),
    supabase.from("guide_clues").select("topic_slug, country_code"),
  ]);
  const counts: Record<string, Set<string>> = {};
  for (const c of clues ?? []) (counts[c.topic_slug] ??= new Set()).add(c.country_code);

  return (
    <GuideProvider
      countries={(countries ?? []) as GuideCountry[]}
      topics={(topics ?? []) as GuideTopic[]}
      clueCounts={Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v.size]))}
      isAdmin={access === "admin"}
    >
      <GuideShell>{children}</GuideShell>
    </GuideProvider>
  );
}
