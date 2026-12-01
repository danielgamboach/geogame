"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, CircleCheck, CircleDashed, Globe2, Search, SlidersHorizontal, Upload } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { COVERAGE, hasCoverage } from "@/lib/guide";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGuide } from "./guide-context";
import { CountryFilters, EMPTY_FILTERS, isFiltering } from "./country-filters";
import { Flag } from "./flag";
import { TopicIcon } from "./topic-icon";

const ORDER = ["América", "Europa", "Asia", "África", "Oceanía", "Antártida", "Otros"];

/** Sidebar de la guía (shadcn/ui Sidebar): buscador, filtros, temas y países por continente. */
export function GuideSidebar() {
  const { countries, topics, clueCounts, filters, setFilters, query, setQuery, filtered, isAdmin, isReady, status, setStatus } = useGuide();
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const close = () => isMobile && setOpenMobile(false);
  const continents = useMemo(() => [...new Set(countries.map((c) => c.continent).filter(Boolean))].sort() as string[], [countries]);
  const active = Object.values(filters).filter(Boolean).length;

  const grouped = useMemo(() => {
    const m = new Map<string, typeof filtered>();
    for (const c of filtered.filter(hasCoverage)) m.set(c.continent ?? "Otros", [...(m.get(c.continent ?? "Otros") ?? []), c]);
    return [...m.entries()].sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]));
  }, [filtered]);

  return (
    <Sidebar className="top-(--header-h) h-[calc(100svh-var(--header-h))]">
      <SidebarHeader className="gap-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/guia"}>
              <Link href="/guia" onClick={close}>
                <Globe2 /> <span>Mapa y fichas</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 opacity-50" />
          <SidebarInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar país…" className="pl-8" />
        </div>
        {isAdmin && (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === "/admin/guia/subir"}>
                <Link href="/admin/guia/subir" onClick={close}><Upload /> <span>Subir imágenes</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
        {isAdmin && (
          <ToggleGroup type="single" value={status} onValueChange={(v) => setStatus((v || "all") as typeof status)} variant="outline" size="sm" className="w-full">
            <ToggleGroupItem value="all" className="flex-1 text-xs">Todos</ToggleGroupItem>
            <ToggleGroupItem value="pending" className="flex-1 text-xs">Pendientes</ToggleGroupItem>
            <ToggleGroupItem value="ready" className="flex-1 text-xs">Listos</ToggleGroupItem>
          </ToggleGroup>
        )}
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        {/* Filtros */}
        <Collapsible defaultOpen={false} className="group/filters">
          <SidebarGroup>
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger className="w-full">
                <SlidersHorizontal className="mr-2" /> Filtros
                {active > 0 && <Badge className="ml-2 h-4 px-1.5 text-[10px]">{active}</Badge>}
                <ChevronRight className="ml-auto transition-transform group-data-[state=open]/filters:rotate-90" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarGroupContent className="flex flex-col gap-3 px-2 pt-1">
                <CountryFilters value={filters} onChange={setFilters} continents={continents} />
                {isFiltering(filters) && (
                  <Button variant="ghost" size="sm" className="self-start" onClick={() => setFilters(EMPTY_FILTERS)}>
                    Limpiar filtros
                  </Button>
                )}
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>

        {/* Temas */}
        <SidebarGroup>
          <SidebarGroupLabel>Estudiar</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {topics.map((t) => {
                const href = `/guia/tema/${t.slug}`;
                return (
                  <SidebarMenuItem key={t.slug}>
                    <SidebarMenuButton asChild isActive={pathname === href} tooltip={t.title}>
                      <Link href={href} onClick={close}>
                        <TopicIcon name={t.icon} className="size-4" />
                        <span>{t.title}</span>
                      </Link>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{clueCounts[t.slug] ?? 0}</SidebarMenuBadge>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Países */}
        <SidebarGroup>
          <SidebarGroupLabel>
            Países
            <span className="ml-auto font-mono">{filtered.filter(hasCoverage).length}/{countries.filter(hasCoverage).length}</span>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {grouped.length === 0 && <p className="px-2 py-3 text-sm text-muted-foreground">Sin resultados.</p>}
              {grouped.map(([continent, list]) => (
                <Collapsible key={continent} defaultOpen={!!query || grouped.length === 1} className="group/continent" asChild>
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton>
                        <ChevronRight className="transition-transform group-data-[state=open]/continent:rotate-90" />
                        <span>{continent}</span>
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <SidebarMenuBadge>{list.length}</SidebarMenuBadge>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {list.map((c) => {
                          const href = `/guia/pais/${c.code}`;
                          return (
                            <SidebarMenuSubItem key={c.code}>
                              <SidebarMenuSubButton asChild isActive={pathname === href}>
                                <Link href={href} onClick={close}>
                                  <Flag code={c.code} className="h-3 w-4 shrink-0" />
                                  <span className="flex-1 truncate">{c.name_es}</span>
                                  {isAdmin ? (
                                    isReady(c.code) ? <CircleCheck className="size-3.5 shrink-0 text-success" /> : <CircleDashed className="size-3.5 shrink-0 text-muted-foreground" />
                                  ) : (
                                    c.coverage && <span className="size-1.5 shrink-0 rounded-full" style={{ background: COVERAGE[c.coverage].color }} />
                                  )}
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
