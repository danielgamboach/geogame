import { notFound } from "next/navigation";
import { getTop } from "@/data/tops";
import { getChallenge } from "@/lib/challenges";
import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { canAccess } from "@/lib/access";
import { Game } from "@/components/game/game";
import { GameHeader } from "@/components/game/game-header";
import { Paywall } from "@/components/site/paywall";

export default async function ArchiveGame({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const challenge = await getChallenge(Number(id));
  const top = challenge && getTop(challenge.top_slug);
  if (!challenge || !top) notFound();
  const [{ locale, t }, { user, plan }] = await Promise.all([getDict(), getUserAndPlan()]);
  if (!canAccess("archive", plan)) return <Paywall t={t} />;
  return (
    <>
      <GameHeader top={top} label={t.archive} date={challenge.starts_on} locale={locale} t={t} />
      <Game top={top} mode="archive" challengeId={challenge.id} challengeDate={challenge.starts_on} locale={locale} t={t} userId={user?.id} />
    </>
  );
}
