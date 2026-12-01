"use client";

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { useGuide } from "./guide-context";
import { GuideSidebar } from "./guide-sidebar";

/** Layout de la guía con el Sidebar de shadcn/ui (en mobile se vuelve un Sheet). */
export function GuideShell({ children }: { children: React.ReactNode }) {
  const { filtered, countries } = useGuide();
  return (
    <SidebarProvider
      // La guía rompe el contenedor del sitio y usa todo el ancho, bajo el header.
      className="min-h-0 [--header-h:4.25rem]"
      style={{ width: "100vw", marginLeft: "calc(50% - 50vw)" }}
    >
      <GuideSidebar />
      <SidebarInset className="min-w-0 bg-transparent">
        <div className="sticky top-0 z-20 flex h-11 items-center gap-2 bg-background/85 px-4 backdrop-blur md:px-6">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <span className="text-sm font-semibold">Guía</span>
          {filtered.length !== countries.length && (
            <span className="ml-auto text-xs text-muted-foreground">{filtered.length} de {countries.length} países</span>
          )}
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 pb-10 md:px-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
