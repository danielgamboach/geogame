import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { QuizGame } from "@/components/game/quiz-game";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [{ locale, t }, { user }] = await Promise.all([getDict(), getUserAndPlan()]);
  return (
    <div className="flex flex-col gap-5 pt-2">
      <div className="mx-auto w-full max-w-2xl">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{t.flags}</h1>
        <p className="text-sm text-muted-foreground sm:text-base">{t.flagsDesc}</p>
      </div>
      <QuizGame kind="flags" locale={locale} t={t} userId={user?.id} />
    </div>
  );
}
