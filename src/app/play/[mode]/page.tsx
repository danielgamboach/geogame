import { notFound } from "next/navigation";
import { getTop } from "@/data/tops";
import { getCurrentChallenge } from "@/lib/challenges";
import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { canAccess } from "@/lib/access";
import { Game } from "@/components/game/game";
import { GameHeader } from "@/components/game/game-header";
import { Paywall } from "@/components/site/paywall";

export const dynamic = "force-dynamic";

export default async function PlayPage({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  if (mode !== "daily" && mode !== "weekly") notFound();
  const [{ locale, t }, { user, plan }, challenge] = await Promise.all([getDict(), getUserAndPlan(), getCurrentChallenge(mode)]);
  if (!canAccess(mode, plan)) return <Paywall t={t} />;
  const top = challenge && getTop(challenge.top_slug);
  if (!challenge || !top) notFound();
  return (
    <>
      <GameHeader top={top} label={mode === "daily" ? t.daily : t.weekly} date={challenge.starts_on} locale={locale} t={t} />
      <Game top={top} mode={mode} challengeId={challenge.id} challengeDate={challenge.starts_on} locale={locale} t={t} userId={user?.id} />
    </>
  );
}
