import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const COLORS = {
  daily: "from-daily/25 border-daily/50 [--c:var(--daily)]",
  weekly: "from-weekly/25 border-weekly/50 [--c:var(--weekly)]",
  practice: "from-practice/15 border-practice/30 [--c:var(--practice)]",
  archive: "from-archive/15 border-archive/30 [--c:var(--archive)]",
};

export function ModeCard({
  href, color, icon, title, subtitle, footer, cta, featured, done, doneLabel,
}: {
  href: string; color: keyof typeof COLORS; icon: React.ReactNode; title: string; subtitle: string;
  footer?: React.ReactNode; cta: string; featured?: boolean; done?: boolean; doneLabel?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-gradient-to-br to-card p-5 transition-all hover:-translate-y-1 hover:shadow-[0_12px_40px_-16px_var(--c)]",
        featured ? "min-h-40 sm:min-h-48" : "min-h-32 sm:min-h-36",
        COLORS[color]
      )}
    >
      <div className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-lg bg-[var(--c)] text-primary-foreground [&_svg]:size-5">{icon}</span>
        <span className="text-sm font-bold tracking-wider uppercase text-[var(--c)]">{title}</span>
        {done && <Badge variant="success" className="ml-auto">✓ {doneLabel}</Badge>}
      </div>
      <div className={cn("font-black leading-tight text-balance", featured ? "text-xl sm:text-2xl" : "text-lg")}>{subtitle}</div>
      <div className="mt-auto flex items-center justify-between text-sm text-muted-foreground">
        <span>{footer}</span>
        <span className="inline-flex items-center gap-1 font-semibold text-foreground transition-transform group-hover:translate-x-1">
          {cta} <ArrowRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}
