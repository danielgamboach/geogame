import { redirect } from "next/navigation";
import Link from "next/link";
import { getTop } from "@/data/tops";
import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { getUserStats } from "@/lib/stats";
import { ProfileForm } from "./profile-form";

export const dynamic = "force-dynamic";

export default async function MePage() {
  const [{ locale, t }, { supabase, user, profile }] = await Promise.all([getDict(), getUserAndPlan()]);
  if (!user) redirect("/login");
  const s = await getUserStats(supabase, user.id);
  const modeLabel = { daily: t.daily, weekly: t.weekly, practice: t.practice, archive: t.archive } as Record<string, string>;
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 pt-4">
      <h1 className="text-3xl font-black tracking-tight">{profile?.username ?? user.email}</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={t.streak} value={`🔥 ${s.streak}`} />
        <Stat label={t.bestStreak} value={s.best} />
        <Stat label={t.totalScore} value={s.totalScore} />
        <Stat label={t.perfects} value={s.perfects} />
      </div>
      <ProfileForm t={t} userId={user.id} username={profile?.username ?? ""} />
      <section>
        <h2 className="mb-3 text-sm font-bold tracking-wider text-muted-foreground uppercase">{t.history}</h2>
        {s.plays.length === 0 ? (
          <p className="text-muted-foreground">{t.noHistory}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {s.plays.slice(0, 50).map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2 text-sm">
                <span className="w-24 shrink-0 text-xs text-muted-foreground">{modeLabel[p.mode]}</span>
                <span className="flex-1 truncate font-semibold">{getTop(p.top_slug)?.title[locale] ?? p.top_slug}</span>
                <span className="font-mono text-muted-foreground">{p.found}/{p.total}</span>
                <span className="w-14 text-right font-mono font-bold">{p.score}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <form action="/auth/signout" method="post">
        <button className="text-sm text-muted-foreground underline">{t.signOut}</button>
      </form>
      <Link href="/" className="text-sm text-primary">← {t.home}</Link>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <div className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</div>
      <div className="font-mono text-2xl font-black">{value}</div>
    </div>
  );
}
