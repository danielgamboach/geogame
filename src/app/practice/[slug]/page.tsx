import { notFound } from "next/navigation";
import { getTop } from "@/data/tops";
import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { canAccess } from "@/lib/access";
import { Game } from "@/components/game/game";
import { GameHeader } from "@/components/game/game-header";
import { Paywall } from "@/components/site/paywall";

export const dynamic = "force-dynamic";

export default async function PracticeTop({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const top = getTop(slug);
  if (!top) notFound();
  const [{ locale, t }, { user, plan }] = await Promise.all([getDict(), getUserAndPlan()]);
  if (!canAccess("practice", plan)) return <Paywall t={t} />;
  return (
    <>
      <GameHeader top={top} label={t.practice} locale={locale} t={t} />
      <Game top={top} mode="practice" locale={locale} t={t} userId={user?.id} />
    </>
  );
}
