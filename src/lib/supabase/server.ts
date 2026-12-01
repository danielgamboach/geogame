import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet) => {
          try {
            toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Llamado desde un Server Component: el middleware refresca la sesión.
          }
        },
      },
    }
  );
}

export async function getUserAndPlan() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null, plan: "anon" as const };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  const active = profile?.plan === "plus" && (!profile.plan_expires_at || new Date(profile.plan_expires_at) > new Date());
  return { supabase, user, profile, plan: active ? ("plus" as const) : ("free" as const) };
}
