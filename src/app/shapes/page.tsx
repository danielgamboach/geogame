import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { QuizGame } from "@/components/game/quiz-game";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [{ locale, t }, { user }] = await Promise.all([getDict(), getUserAndPlan()]);
  return (
    <div className="flex flex-col gap-6 pt-4">
      <div className="mx-auto w-full max-w-2xl">
        <h1 className="text-3xl font-black tracking-tight">{t.shapes}</h1>
        <p className="text-muted-foreground">{t.shapesDesc}</p>
      </div>
      <QuizGame kind="shapes" locale={locale} t={t} userId={user?.id} />
    </div>
  );
}
