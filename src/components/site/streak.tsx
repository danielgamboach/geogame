"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { readLocalPlays, streakFromDates } from "@/lib/game/local";
import { todayUTC } from "@/lib/game/dates";

/** Racha: usa la del servidor si hay sesión, si no la local. */
export function Streak({ serverStreak, label, days }: { serverStreak?: number | null; label: string; days: string }) {
  const [n, setN] = useState<number | null>(serverStreak ?? null);
  useEffect(() => {
    if (serverStreak != null) return;
    const dates = readLocalPlays().filter((p) => p.mode === "daily" && p.date).map((p) => p.date!);
    setN(streakFromDates(dates, todayUTC()));
  }, [serverStreak]);
  if (n === null) return null;
  return (
    <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm font-semibold">
      <Flame className={n > 0 ? "size-4 text-accent animate-float" : "size-4 text-muted-foreground"} />
      {label}: <span className="font-mono">{n}</span> {days}
    </div>
  );
}
