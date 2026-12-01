import Link from "next/link";
import { Lock } from "lucide-react";
import type { Locale, Top } from "@/data/types";
import type { Dict } from "@/lib/i18n/dict";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TopCard({ top, href, locale, t, meta, locked }: { top: Top; href: string; locale: Locale; t: Dict; meta?: string; locked?: boolean }) {
  return (
    <Link
      href={locked ? "/login" : href}
      className={cn(
        "group flex flex-col gap-2 rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-[0_8px_30px_-12px_var(--primary)]",
        locked && "opacity-60"
      )}
    >
      <div className="flex items-center gap-2 text-xs">
        <Badge variant={top.difficulty === 3 ? "gold" : top.difficulty === 2 ? "default" : "success"}>{t.difficulty[top.difficulty]}</Badge>
        <span className="text-muted-foreground">{top.items.length} {t.items} · {top.kind === "ranked" ? t.ranked : t.set}</span>
        {locked && <Lock className="ml-auto size-4" />}
      </div>
      <div className="font-bold leading-tight group-hover:text-primary">{top.title[locale]}</div>
      <div className="text-sm text-muted-foreground">{meta ?? top.description[locale]}</div>
    </Link>
  );
}
