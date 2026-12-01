import { ImageIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Espacio reservado para la imagen de una pista que aún no se sube. */
export function ImagePlaceholder({ className, label = "Sin imagen" }: { className?: string; label?: string }) {
  return (
    <div className={cn("relative grid place-items-center overflow-hidden rounded-lg", className)}>
      <Skeleton className="absolute inset-0 rounded-lg" />
      <div className="relative flex flex-col items-center gap-1 text-muted-foreground/70">
        <ImageIcon className="size-6" />
        <span className="text-[10px] font-semibold tracking-wide uppercase">{label}</span>
      </div>
    </div>
  );
}
