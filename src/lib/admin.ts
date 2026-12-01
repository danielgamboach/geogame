import { notFound } from "next/navigation";
import { getUserAndPlan } from "@/lib/supabase/server";

/** Corta con 404 si no es admin (no revela que la ruta existe). */
export async function requireAdmin() {
  const ctx = await getUserAndPlan();
  if (ctx.profile?.role !== "admin") notFound();
  return ctx;
}
