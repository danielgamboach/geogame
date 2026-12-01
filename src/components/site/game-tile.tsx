import Link from "next/link";
import { cn } from "@/lib/utils";

const COLORS = {
  daily: "from-daily/30 border-daily/50 [--c:var(--daily)]",
  weekly: "from-weekly/30 border-weekly/50 [--c:var(--weekly)]",
  practice: "from-practice/25 border-practice/40 [--c:var(--practice)]",
  archive: "from-archive/25 border-archive/40 [--c:var(--archive)]",
  accent: "from-accent/30 border-accent/50 [--c:var(--accent)]",
};

/** Tarjeta de juego: solo ícono y nombre. */
export function GameTile({ href, icon, title, color, className }: { href: string; icon: React.ReactNode; title: string; color: keyof typeof COLORS; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex aspect-square flex-col items-center justify-center gap-3 rounded-3xl border bg-gradient-to-br to-card p-4 text-center transition-all active:scale-95 sm:hover:-translate-y-1 sm:hover:shadow-[0_12px_40px_-16px_var(--c)]",
        COLORS[color],
        className
      )}
    >
      <span className="grid size-14 min-[360px]:size-16 place-items-center rounded-2xl bg-[var(--c)] text-primary-foreground shadow-lg transition-transform group-hover:rotate-6 sm:size-20 [&_svg]:size-8 sm:[&_svg]:size-10">
        {icon}
      </span>
      <span className="text-base font-black leading-tight text-balance min-[360px]:text-lg sm:text-xl">{title}</span>
    </Link>
  );
}
