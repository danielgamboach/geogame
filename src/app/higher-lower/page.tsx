import { getDict } from "@/lib/i18n/server";
import { getUserAndPlan } from "@/lib/supabase/server";
import { HigherLower } from "@/components/game/higher-lower";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [{ locale, t }, { user }] = await Promise.all([getDict(), getUserAndPlan()]);
  return (
    <div className="flex flex-col gap-5 pt-2">
      <div className="mx-auto w-full max-w-2xl">
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{t.hl}</h1>
        <p className="text-sm text-muted-foreground sm:text-base">{t.hlDesc}</p>
      </div>
      <HigherLower locale={locale} t={t} userId={user?.id} />
    </div>
  );
}
