import { TOPS } from "@/data/tops";
import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { canAccess } from "@/lib/access";
import { PracticeGame } from "@/components/game/practice-game";
import { Paywall } from "@/components/site/paywall";

export const dynamic = "force-dynamic";

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ prev?: string }> }) {
  const { prev } = await searchParams;
  const [{ locale, t }, { user, plan }] = await Promise.all([getDict(), getUserAndPlan()]);
  if (!canAccess("practice", plan)) return <Paywall t={t} />;
  const pool = TOPS.filter((x) => x.slug !== prev);
  const top = pool[Math.floor(Math.random() * pool.length)];
  return <PracticeGame top={top} locale={locale} t={t} userId={user?.id} label={t.practice} />;
}
