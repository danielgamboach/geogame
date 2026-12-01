import { TOPS } from "@/data/tops";
import { getDict } from "@/lib/i18n/server";
import { TopCard } from "@/components/site/top-card";

export default async function PracticePage() {
  const { locale, t } = await getDict();
  return (
    <div className="flex flex-col gap-6 pt-4">
      <div>
        <h1 className="text-3xl font-black tracking-tight">{t.practice}</h1>
        <p className="text-muted-foreground">{t.practiceDesc}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOPS.map((top) => (
          <TopCard key={top.slug} top={top} href={`/practice/${top.slug}`} locale={locale} t={t} />
        ))}
      </div>
    </div>
  );
}
