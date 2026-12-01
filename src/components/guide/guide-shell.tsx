"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { PanelLeft } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useGuide } from "./guide-context";
import { GuideSidebar } from "./guide-sidebar";

/** Layout de la guía: sidebar fijo en desktop, panel deslizable en mobile. */
export function GuideShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { filtered, countries } = useGuide();
  const pathname = usePathname();
  return (
    <div
      className="relative flex gap-6"
      // Ocupa más ancho que el contenedor del sitio (max-w-5xl), hasta 1400px.
      style={{ width: "min(100vw - 2rem, 1400px)", marginLeft: "calc(50% - min(50vw - 1rem, 700px))" }}
    >
      <aside className="sticky top-2 hidden h-[calc(100dvh-1rem)] w-72 shrink-0 overflow-hidden rounded-2xl border bg-card/60 lg:block">
        <GuideSidebar />
      </aside>

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-20 -mx-1 mb-3 flex items-center gap-2 bg-background/85 px-1 py-2 backdrop-blur lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <PanelLeft /> Países y filtros
              </Button>
            </SheetTrigger>
            <SheetContent className="p-0" onOpenAutoFocus={(e) => e.preventDefault()}>
              <SheetTitle className="sr-only">Navegación de la guía</SheetTitle>
              <GuideSidebar onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          {pathname === "/guia" && filtered.length !== countries.length && (
            <span className="text-xs text-muted-foreground">{filtered.length} de {countries.length}</span>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}
