"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Miniatura que al hacer clic abre la imagen en grande sobre un overlay; clic afuera o Esc para salir. */
export function Zoomable({ children, big, caption, className }: { children: React.ReactNode; big: React.ReactNode; caption?: string | null; className?: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Ver en grande"
        className={cn("cursor-zoom-in", className)}
        onClick={(e) => {
          // Las tarjetas suelen ser links: abrir la imagen sin navegar.
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      >
        {children}
      </button>
      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal
            className="fixed inset-0 z-50 flex animate-in flex-col items-center justify-center gap-3 bg-black/85 p-4 fade-in backdrop-blur-sm sm:p-10"
            onClick={() => setOpen(false)}
          >
            <button type="button" aria-label="Cerrar" className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20" onClick={() => setOpen(false)}>
              <X className="size-5" />
            </button>
            <div className="relative h-[min(80dvh,900px)] w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              {big}
            </div>
            {caption && (
              <p className="max-w-xl text-center text-sm text-white/80" onClick={(e) => e.stopPropagation()}>
                {caption}
              </p>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
