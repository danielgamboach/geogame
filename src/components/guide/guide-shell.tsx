"use client";

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { useGuide } from "./guide-context";
import { GuideSidebar } from "./guide-sidebar";
import { GuideBreadcrumb } from "./guide-breadcrumb";

/** Layout de la guía con el Sidebar de shadcn/ui (en mobile se vuelve un Sheet). */
export function GuideShell({ children }: { children: React.ReactNode }) {
  const { filtered, countries } = useGuide();
  return (
    <SidebarProvider
      // La guía rompe el contenedor del sitio y usa todo el ancho, bajo el header.
      className="-mt-4 min-h-[calc(100svh-3.5rem)] [--header-h:3.5rem]"
      style={{ width: "100vw", marginLeft: "calc(50% - 50vw)" }}
    >
      <GuideSidebar />
      <SidebarInset className="min-w-0 bg-transparent">
        <div className="sticky top-(--header-h) z-30 flex h-11 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur-md md:px-6">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <GuideBreadcrumb />
          {filtered.length !== countries.length && (
            <span className="ml-auto hidden shrink-0 text-xs text-muted-foreground sm:inline">{filtered.length} de {countries.length} países</span>
          )}
        </div>
        <div className="mx-auto w-full max-w-6xl px-4 pt-5 pb-10 md:px-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
