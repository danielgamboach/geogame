import { notFound } from "next/navigation";
import { getTop } from "@/data/tops";
import { getDict } from "@/lib/i18n/server";
import { requireAdmin } from "@/lib/admin";
import { Game } from "@/components/game/game";

export const dynamic = "force-dynamic";

export default async function AdminPlay({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const top = getTop(slug);
  if (!top) notFound();
  const { locale, t } = await getDict();
  // Sin userId: las partidas de prueba del admin no se guardan.
  return <Game top={top} mode="practice" label="Admin" locale={locale} t={t} />;
}
