"use client";

import { useEffect, useState } from "react";
import { msUntilNextUTCDay } from "@/lib/game/dates";

export function Countdown() {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    setMs(msUntilNextUTCDay());
    const id = setInterval(() => setMs(msUntilNextUTCDay()), 1000);
    return () => clearInterval(id);
  }, []);
  if (ms === null) return <span className="font-mono">--:--:--</span>;
  const s = Math.floor(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return <span className="font-mono tabular-nums">{pad(Math.floor(s / 3600))}:{pad(Math.floor((s % 3600) / 60))}:{pad(s % 60)}</span>;
}
