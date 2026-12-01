import "server-only";
import { getUserAndPlan } from "@/lib/supabase/server";

export type AccessStatus = "anon" | "none" | "pending" | "rejected" | "approved" | "admin";

/** Estado de acceso a la guía del usuario actual. */
export async function getGuideAccess() {
  const ctx = await getUserAndPlan();
  if (!ctx.user) return { ...ctx, access: "anon" as AccessStatus };
  if (ctx.profile?.role === "admin") return { ...ctx, access: "admin" as AccessStatus };
  const { data } = await ctx.supabase.from("guide_members").select("status").eq("user_id", ctx.user.id).maybeSingle();
  return { ...ctx, access: (data?.status ?? "none") as AccessStatus };
}

export const canRead = (a: AccessStatus) => a === "approved" || a === "admin";

