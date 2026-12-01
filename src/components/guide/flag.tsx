import { cn } from "@/lib/utils";

/** Bandera SVG si existe código ISO; si es un territorio sin código, un globo. */
export function Flag({ code, className }: { code: string; className?: string }) {
  if (!/^[A-Z]{2}$/.test(code)) return <span className={cn("inline-grid place-items-center rounded bg-muted text-xs", className)}>🌐</span>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/flags/${code}.svg`} alt="" loading="lazy" className={cn("rounded-[3px] object-cover shadow ring-1 ring-white/10", className)} />;
}
