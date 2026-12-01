import { canRead, getGuideAccess } from "@/lib/guide-server";
import { GuideExplorer } from "@/components/guide/guide-explorer";
import { AccessGate } from "./access-gate";

export const dynamic = "force-dynamic";
export const metadata = { title: "Guía · GeoGame" };

export default async function GuidePage() {
  const { access } = await getGuideAccess();
  if (!canRead(access)) return <AccessGate access={access} />;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Guía de GeoGuessr</h1>
        <p className="text-sm text-muted-foreground">Basada en Plonkit, GeoTips y GeoHints. Usa el panel de la izquierda para buscar y filtrar.</p>
      </div>
      <GuideExplorer />
    </div>
  );
}
