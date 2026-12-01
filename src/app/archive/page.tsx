import { getTop } from "@/data/tops";
import { listPastChallenges } from "@/lib/challenges";
import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { canAccess } from "@/lib/access";
import { TopCard } from "@/components/site/top-card";

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const [{ locale, t }, { plan }, past] = await Promise.all([getDict(), getUserAndPlan(), listPastChallenges()]);
  const locked = !canAccess("archive", plan);
  return (
    <div className="flex flex-col gap-6 pt-4">
      <div>
        <h1 className="text-3xl font-black tracking-tight">{t.archive}</h1>
        <p className="text-muted-foreground">{t.archiveDesc}</p>
      </div>
      {past.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          {locale === "es" ? "Todavía no hay retos pasados. Vuelve mañana." : "No past challenges yet. Come back tomorrow."}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {past.map((c) => {
            const top = getTop(c.top_slug);
            if (!top) return null;
            return (
              <TopCard
                key={c.id}
                top={top}
                href={`/archive/${c.id}`}
                locale={locale}
                t={t}
                locked={locked}
                meta={`${c.mode === "daily" ? t.daily : t.weekly} · ${c.starts_on}`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
