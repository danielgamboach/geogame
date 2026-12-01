import type { Locale, Top } from "@/data/types";
import type { Dict } from "@/lib/i18n/dict";
import { Badge } from "@/components/ui/badge";

export function GameHeader({ top, label, date, locale, t }: { top: Top; label: string; date?: string; locale: Locale; t: Dict }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-2 pt-2 pb-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Badge variant="secondary">{label}{date ? ` · ${date}` : ""}</Badge>
        <Badge variant={top.difficulty === 3 ? "gold" : top.difficulty === 2 ? "default" : "success"}>{t.difficulty[top.difficulty]}</Badge>
        <span className="text-muted-foreground">{top.kind === "ranked" ? t.ranked : t.set}</span>
      </div>
      <h1 className="text-3xl font-black tracking-tight text-balance">{top.title[locale]}</h1>
      <p className="text-muted-foreground">{top.description[locale]}</p>
    </div>
  );
}
