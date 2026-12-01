"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Archive, Dumbbell, Hourglass } from "lucide-react";
import type { Dict } from "@/lib/i18n/dict";
import { nextReset } from "@/lib/game/dates";
import { Button } from "@/components/ui/button";

/** Reto ya jugado: cuenta regresiva al siguiente y salida a archivo o práctica. */
export function NextChallenge({ mode, t }: { mode: "daily" | "weekly"; t: Dict }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const target = nextReset(mode).getTime();
    const tick = () => {
      const ms = target - Date.now();
      if (ms <= 0) return location.reload();
      setLeft(ms);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [mode]);

  const s = Math.floor((left ?? 0) / 1000);
  const d = Math.floor(s / 86400);
  const hms = [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-4 text-center">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        <Hourglass className="size-3.5" /> {mode === "daily" ? t.nextDailyIn : t.nextWeeklyIn}
      </span>
      <span className="font-mono text-3xl font-black tabular-nums">{left === null ? "--:--:--" : `${d ? `${d}d ` : ""}${hms}`}</span>
      <div className="flex w-full flex-col gap-2 sm:flex-row">
        <Button asChild size="lg" variant="coral" className="flex-1">
          <Link href="/practice"><Dumbbell /> {t.practice}</Link>
        </Button>
        <Button asChild size="lg" variant="secondary" className="flex-1">
          <Link href="/archive"><Archive /> {t.archive}</Link>
        </Button>
      </div>
    </div>
  );
}
