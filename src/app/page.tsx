import Link from "next/link";
import { ArrowRight, Archive, CalendarDays, Dumbbell, Flag, Map as MapIcon, Sun } from "lucide-react";
import { getTop, TOPS } from "@/data/tops";

import { getCurrentChallenge } from "@/lib/challenges";
import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { getUserStats } from "@/lib/stats";
import { Badge } from "@/components/ui/badge";
import { Countdown } from "@/components/site/countdown";
import { Streak } from "@/components/site/streak";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { t } = await getDict();
  const [daily, weekly, { supabase, user }] = await Promise.all([
    getCurrentChallenge("daily"),
    getCurrentChallenge("weekly"),
    getUserAndPlan(),
  ]);
  const stats = user ? await getUserStats(supabase, user.id) : null;
  const weeklyTop = weekly && getTop(weekly.top_slug);

  return (
    <div className="flex flex-col gap-8 pt-6">
      <section className="flex flex-col items-start gap-4">
        <Streak serverStreak={stats?.streak} label={t.streak} days={t.days} />
        <h1 className="max-w-xl text-4xl font-black tracking-tight text-balance sm:text-5xl">
          {t.tagline}
        </h1>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <ModeCard
          href="/play/daily"
          color="daily"
          icon={<Sun />}
          title={t.daily}
          subtitle={t.dailyDesc}
          footer={<>{t.nextIn} <Countdown /></>}
          done={!!(daily && stats?.playedChallengeIds.has(daily.id))}
          doneLabel={t.played}
          cta={t.play}
          featured
        />
        <ModeCard
          href="/play/weekly"
          color="weekly"
          icon={<CalendarDays />}
          title={t.weekly}
          subtitle={t.weeklyDesc}
          footer={weeklyTop ? t.difficulty[weeklyTop.difficulty] : undefined}
          done={!!(weekly && stats?.playedChallengeIds.has(weekly.id))}
          doneLabel={t.played}
          cta={t.play}
          featured
        />
        <ModeCard href="/flags" color="daily" icon={<Flag />} title={t.flags} subtitle={t.flagsDesc} footer={`${t.easy} · ${t.hard}`} cta={t.play} />
        <ModeCard href="/shapes" color="weekly" icon={<MapIcon />} title={t.shapes} subtitle={t.shapesDesc} footer={`${t.easy} · ${t.hard}`} cta={t.play} />
        <ModeCard href="/practice" color="practice" icon={<Dumbbell />} title={t.practice} subtitle={t.practiceDesc} footer={`${TOPS.length} tops`} cta={t.play} />
        <ModeCard href="/archive" color="archive" icon={<Archive />} title={t.archive} subtitle={t.archiveDesc} cta={t.play} />
      </section>
    </div>
  );
}

const COLORS = {
  daily: "from-daily/25 border-daily/50 [--c:var(--daily)]",
  weekly: "from-weekly/25 border-weekly/50 [--c:var(--weekly)]",
  practice: "from-practice/15 border-practice/30 [--c:var(--practice)]",
  archive: "from-archive/15 border-archive/30 [--c:var(--archive)]",
};

function ModeCard({
  href, color, icon, title, subtitle, footer, cta, featured, done, doneLabel,
}: {
  href: string; color: keyof typeof COLORS; icon: React.ReactNode; title: string; subtitle: string;
  footer?: React.ReactNode; cta: string; featured?: boolean; done?: boolean; doneLabel?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-gradient-to-br to-card p-5 transition-all hover:-translate-y-1 hover:shadow-[0_12px_40px_-16px_var(--c)]",
        featured ? "min-h-48" : "min-h-36",
        COLORS[color]
      )}
    >
      <div className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-lg bg-[var(--c)] text-primary-foreground [&_svg]:size-5">{icon}</span>
        <span className="text-sm font-bold tracking-wider uppercase text-[var(--c)]">{title}</span>
        {done && <Badge variant="success" className="ml-auto">✓ {doneLabel}</Badge>}
      </div>
      <div className={cn("font-black leading-tight text-balance", featured ? "text-2xl" : "text-lg")}>{subtitle}</div>
      <div className="mt-auto flex items-center justify-between text-sm text-muted-foreground">
        <span>{footer}</span>
        <span className="inline-flex items-center gap-1 font-semibold text-foreground transition-transform group-hover:translate-x-1">
          {cta} <ArrowRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}
