import type { SupabaseClient } from "@supabase/supabase-js";
import { bestStreak, streakFromDates } from "@/lib/game/local";
import { todayIn } from "@/lib/game/dates";
import { getTz } from "@/lib/tz";

export async function getUserStats(supabase: SupabaseClient, userId: string) {
  const { data } = await supabase
    .from("plays")
    .select("id, mode, top_slug, score, found, total, duration_ms, perfect, created_at, challenge_id, challenges(starts_on)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(500);
  const plays = (data ?? []) as unknown as Array<{
    id: number; mode: string; top_slug: string; score: number; found: number; total: number;
    duration_ms: number; perfect: boolean; created_at: string; challenge_id: number | null;
    challenges: { starts_on: string } | null;
  }>;
  const dailyDates = plays.filter((p) => p.mode === "daily" && p.challenges).map((p) => p.challenges!.starts_on);
  return {
    plays,
    streak: streakFromDates(dailyDates, todayIn(await getTz())),
    best: bestStreak(dailyDates),
    totalScore: plays.reduce((a, p) => a + p.score, 0),
    perfects: plays.filter((p) => p.perfect).length,
    playedChallengeIds: new Set(plays.map((p) => p.challenge_id).filter(Boolean) as number[]),
  };
}
