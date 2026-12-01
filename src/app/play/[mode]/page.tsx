import { notFound } from "next/navigation";
import { getTop } from "@/data/tops";
import { getCurrentChallenge } from "@/lib/challenges";
import { getDict } from "@/lib/i18n/server";
import { createClient, getUserAndPlan } from "@/lib/supabase/server";
import type { GameResult } from "@/components/game/result-dialog";
import { canAccess } from "@/lib/access";
import { Game } from "@/components/game/game";
import { Paywall } from "@/components/site/paywall";

export const dynamic = "force-dynamic";

export default async function PlayPage({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  if (mode !== "daily" && mode !== "weekly") notFound();
  const [{ locale, t }, { user, plan }, challenge] = await Promise.all([getDict(), getUserAndPlan(), getCurrentChallenge(mode)]);
  if (!canAccess(mode, plan)) return <Paywall t={t} />;
  const top = challenge && getTop(challenge.top_slug);
  if (!challenge || !top) notFound();
  let previous: GameResult | null = null;
  if (user) {
    const { data } = await (await createClient())
      .from("plays")
      .select("score, errors, found, total, duration_ms, found_ids, reason")
      .eq("user_id", user.id)
      .eq("challenge_id", challenge.id)
      .in("mode", ["daily", "weekly"])
      .maybeSingle();
    if (data) {
      // Partidas antiguas sin respuestas guardadas: se muestran como no encontradas.
      const ids: string[] = data.found_ids ?? [];
      previous = { reason: data.reason ?? (data.found === data.total ? "perfect" : "gaveup"), found: ids, score: data.score, bonus: 0, durationMs: data.duration_ms, errors: data.errors ?? 0 };
    }
  }
  return (
    <Game top={top} mode={mode} label={mode === "daily" ? t.daily : t.weekly} challengeId={challenge.id} challengeDate={challenge.starts_on} locale={locale} t={t} userId={user?.id} previous={previous} />
  );
}
