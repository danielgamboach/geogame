import { DAILY_POOL, WEEKLY_POOL, getTop } from "@/data/tops";
import { todayIn, weekStartIn } from "@/lib/game/dates";
import { getTz } from "@/lib/tz";
import { createClient } from "@/lib/supabase/server";

export type Challenge = { id: number; mode: "daily" | "weekly"; starts_on: string; top_slug: string };

export async function getCurrentChallenge(mode: "daily" | "weekly"): Promise<Challenge | null> {
  const [supabase, tz] = await Promise.all([createClient(), getTz()]);
  const startsOn = mode === "daily" ? todayIn(tz) : weekStartIn(tz);
  const { data, error } = await supabase.rpc("ensure_challenge", {
    p_mode: mode,
    p_starts_on: startsOn,
    p_candidates: mode === "daily" ? DAILY_POOL : WEEKLY_POOL,
  });
  if (error || !data || !getTop((data as Challenge).top_slug)) return null;
  return data as Challenge;
}

export async function getChallenge(id: number): Promise<Challenge | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("challenges").select("*").eq("id", id).single();
  return (data as Challenge) ?? null;
}

export async function listPastChallenges(): Promise<Challenge[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("challenges")
    .select("*")
    .order("starts_on", { ascending: false })
    .limit(120);
  const tz = await getTz();
  const today = todayIn(tz);
  const week = weekStartIn(tz);
  return ((data as Challenge[]) ?? []).filter((c) =>
    c.mode === "daily" ? c.starts_on < today : c.starts_on < week
  );
}
