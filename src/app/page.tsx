import { Flag, ListOrdered, Map as MapIcon } from "lucide-react";
import { getDict } from "@/lib/i18n/server";
import { ModeCard } from "@/components/site/mode-card";

export default async function Home() {
  const { t } = await getDict();
  return (
    <div className="flex flex-col gap-8 pt-6">
      <h1 className="max-w-xl text-4xl font-black tracking-tight text-balance sm:text-5xl">{t.tagline}</h1>
      <section className="grid gap-4 md:grid-cols-3">
        <ModeCard href="/tops" color="daily" icon={<ListOrdered />} title={t.topsGame} subtitle={t.topsGameDesc} footer={`${t.daily} · ${t.weekly}`} cta={t.play} featured />
        <ModeCard href="/flags" color="weekly" icon={<Flag />} title={t.flags} subtitle={t.flagsDesc} footer={`${t.easy} · ${t.hard}`} cta={t.play} featured />
        <ModeCard href="/shapes" color="practice" icon={<MapIcon />} title={t.shapes} subtitle={t.shapesDesc} footer={`${t.easy} · ${t.hard}`} cta={t.play} featured />
      </section>
    </div>
  );
}
