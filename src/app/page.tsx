import { ArrowUpDown, Users, Crosshair, Flag, ListOrdered, Map as MapIcon } from "lucide-react";
import { getDict } from "@/lib/i18n/server";
import { GameTile } from "@/components/site/game-tile";

export default async function Home() {
  const { t } = await getDict();
  return (
    <div className="flex flex-col gap-6 pt-4 sm:gap-8 sm:pt-6">
      <h1 className="text-3xl font-black tracking-tight sm:text-5xl">{t.chooseGame}</h1>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        <GameTile href="/tops" color="daily" icon={<ListOrdered />} title={t.topsGame} />
        <GameTile href="/flags" color="weekly" icon={<Flag />} title={t.flags} />
        <GameTile href="/shapes" color="practice" icon={<MapIcon />} title={t.shapes} />
        <GameTile href="/higher-lower" color="accent" icon={<ArrowUpDown />} title={t.hl} />
        <GameTile href="/population" color="daily" icon={<Users />} title={t.pop} />
        <GameTile href="/guess" color="archive" icon={<Crosshair />} title={t.guess} />
      </section>
    </div>
  );
}
