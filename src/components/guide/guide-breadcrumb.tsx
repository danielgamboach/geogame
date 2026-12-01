"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useGuide } from "./guide-context";

/** Ruta actual de la guía, construida a partir de la URL. */
export function GuideBreadcrumb() {
  const pathname = usePathname();
  const { countries, topics } = useGuide();
  const parts = pathname.split("/").filter(Boolean); // ["guia", "pais", "CR", "tema", "placas"]
  const crumbs: { label: string; href?: string }[] = [{ label: "Guía", href: "/guia" }];

  if (parts[1] === "pais" && parts[2]) {
    const c = countries.find((x) => x.code === parts[2]);
    if (c?.continent) crumbs.push({ label: c.continent, href: `/guia?c=${encodeURIComponent(c.continent)}` });
    crumbs.push({ label: c?.name_es ?? parts[2], href: `/guia/pais/${parts[2]}` });
    if (parts[3] === "tema" && parts[4]) {
      crumbs.push({ label: topics.find((t) => t.slug === parts[4])?.title ?? parts[4] });
      crumbs.push({ label: "Por región" });
    }
  } else if (parts[1] === "tema" && parts[2]) {
    crumbs.push({ label: "Estudiar" });
    crumbs.push({ label: topics.find((t) => t.slug === parts[2])?.title ?? parts[2] });
  }

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <Fragment key={i}>
              {i > 0 && <BreadcrumbSeparator className={i < crumbs.length - 2 ? "hidden md:block" : undefined} />}
              <BreadcrumbItem className={i < crumbs.length - 2 ? "hidden md:inline-flex" : "min-w-0"}>
                {last || !c.href ? (
                  <BreadcrumbPage className="truncate">{c.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild><Link href={c.href}>{c.label}</Link></BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
