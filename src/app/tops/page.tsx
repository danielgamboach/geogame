import { Archive, CalendarDays, Dumbbell, Sun } from "lucide-react";
import { getTop, TOPS } from "@/data/tops";
import { getCurrentChallenge } from "@/lib/challenges";
import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { getUserStats } from "@/lib/stats";
import { Countdown } from "@/components/site/countdown";
import { Streak } from "@/components/site/streak";
import { ModeCard } from "@/components/site/mode-card";

export const dynamic = "force-dynamic";

export default async function TopsHome() {
  const { t } = await getDict();
  const [daily, weekly, { supabase, user }] = await Promise.all([
    getCurrentChallenge("daily"),
    getCurrentChallenge("weekly"),
    getUserAndPlan(),
  ]);
  const stats = user ? await getUserStats(supabase, user.id) : null;
  const weeklyTop = weekly && getTop(weekly.top_slug);

  return (
    <div className="flex flex-col gap-6 pt-4">
      <div className="flex flex-col items-start gap-3">
        <Streak serverStreak={stats?.streak} label={t.streak} days={t.days} />
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{t.topsGame}</h1>
        <p className="text-muted-foreground">{t.topsGameDesc}</p>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        <ModeCard href="/play/daily" color="daily" icon={<Sun />} title={t.daily} subtitle={t.dailyDesc}
          footer={<>{t.nextIn} <Countdown /></>} done={!!(daily && stats?.playedChallengeIds.has(daily.id))} doneLabel={t.played} cta={t.play} featured />
        <ModeCard href="/play/weekly" color="weekly" icon={<CalendarDays />} title={t.weekly} subtitle={t.weeklyDesc}
          footer={weeklyTop ? t.difficulty[weeklyTop.difficulty] : undefined} done={!!(weekly && stats?.playedChallengeIds.has(weekly.id))} doneLabel={t.played} cta={t.play} featured />
        <ModeCard href="/practice" color="practice" icon={<Dumbbell />} title={t.practice} subtitle={t.practiceDesc} footer={`${TOPS.length} tops`} cta={t.play} />
        <ModeCard href="/archive" color="archive" icon={<Archive />} title={t.archive} subtitle={t.archiveDesc} cta={t.play} />
      </section>
    </div>
  );
}
