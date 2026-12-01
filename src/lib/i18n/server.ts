import { cookies, headers } from "next/headers";
import type { Locale } from "@/data/types";
import { dict } from "./dict";

export async function getLocale(): Promise<Locale> {
  const c = (await cookies()).get("locale")?.value;
  if (c === "es" || c === "en") return c;
  const accept = (await headers()).get("accept-language") ?? "";
  return accept.toLowerCase().startsWith("en") ? "en" : "es";
}

export async function getDict() {
  const locale = await getLocale();
  return { locale, t: dict[locale] };
}
