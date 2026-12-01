import Link from "next/link";
import { Lock, CalendarDays, Sun } from "lucide-react";
import { getTop } from "@/data/tops";
import { listPastChallenges } from "@/lib/challenges";
import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { getUserStats } from "@/lib/stats";
import { canAccess } from "@/lib/access";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const [{ locale, t }, { supabase, user, plan }, past] = await Promise.all([getDict(), getUserAndPlan(), listPastChallenges()]);
  const locked = !canAccess("archive", plan);
  const played = user ? (await getUserStats(supabase, user.id)).playedChallengeIds : new Set<number>();
  return (
    <div className="flex flex-col gap-6 pt-4">
      <div>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{t.archive}</h1>
        <p className="text-muted-foreground">{t.archiveDesc}</p>
      </div>
      {past.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          {locale === "es" ? "Todavía no hay retos pasados. Vuelve mañana." : "No past challenges yet. Come back tomorrow."}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {past.map((c) => {
            const top = getTop(c.top_slug);
            if (!top) return null;
            const done = played.has(c.id);
            return (
              <Link
                key={c.id}
                href={locked ? "/login" : `/archive/${c.id}`}
                className={cn(
                  "group flex flex-col gap-2 rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/60",
                  locked && "opacity-60"
                )}
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {c.mode === "daily" ? <Sun className="size-4 text-daily" /> : <CalendarDays className="size-4 text-weekly" />}
                  {c.mode === "daily" ? t.daily : t.weekly}
                  {locked && <Lock className="ml-auto size-4" />}
                </div>
                <div className="font-mono text-lg font-bold">{c.starts_on}</div>
                <div className="flex items-center gap-2">
                  <Badge variant={top.difficulty === 3 ? "gold" : top.difficulty === 2 ? "default" : "success"}>{t.difficulty[top.difficulty]}</Badge>
                  {done && <Badge variant="success">✓ {t.played}</Badge>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
