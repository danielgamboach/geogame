"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Share2, Trophy } from "lucide-react";
import { toast } from "sonner";
import type { Locale, Top } from "@/data/types";
import type { Dict } from "@/lib/i18n/dict";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatTime } from "@/lib/game/format";
import { MISS_PENALTY } from "@/lib/game/score";
import type { GameMode } from "./game";

export type GameResult = { reason: "perfect" | "time" | "gaveup"; found: string[]; score: number; bonus: number; durationMs: number; errors: number };

type Row = { username: string; score: number; found: number; total: number; duration_ms: number; position: number };

export function ResultDialog({
  open, onOpenChange, result, top, mode, challengeId, challengeDate, locale, t, loggedIn,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  result: GameResult | null;
  top: Top;
  mode: GameMode;
  challengeId?: number;
  challengeDate?: string;
  locale: Locale;
  t: Dict;
  loggedIn: boolean;
}) {
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    if (!open || !challengeId) return;
    // Pequeña espera para que el insert de la partida ya esté guardado.
    const id = setTimeout(() => {
      createClient()
        .from("leaderboard")
        .select("username, score, found, total, duration_ms, position")
        .eq("challenge_id", challengeId)
        .order("position")
        .limit(10)
        .then(({ data }) => setRows((data as Row[]) ?? []));
    }, 600);
    return () => clearTimeout(id);
  }, [open, challengeId]);

  if (!result) return null;
  const total = top.items.length;
  const title = result.reason === "perfect" ? t.perfect : result.reason === "time" ? t.timeUp : t.gaveUp;

  function share() {
    const grid = top.items.map((i) => (result!.found.includes(i.id) ? "🟩" : "⬛")).join("");
    const label = mode === "daily" ? t.daily : mode === "weekly" ? t.weekly : t.practice;
    const text = `GeoGame · ${label}${challengeDate ? ` ${challengeDate}` : ""}\n${top.title[locale]}\n${grid}\n${result!.found.length}/${total} · ${result!.score} pts · ${formatTime(result!.durationMs)}\n${location.origin}`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else navigator.clipboard.writeText(text).then(() => toast.success(t.copied));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 14 }}
            className="mx-auto grid size-16 place-items-center rounded-full bg-gold text-gold-foreground"
          >
            <Trophy className="size-8" />
          </motion.div>
          <DialogTitle className="text-2xl">{title}</DialogTitle>
          <DialogDescription>{top.title[locale]}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-2 text-center">
          <Big label={t.score} value={result.score} />
          <Big label={t.found} value={`${result.found.length}/${total}`} />
          <Big label={t.timeLeft} value={formatTime(result.durationMs)} />
        </div>
        <div className="flex justify-center gap-4 text-sm">
          {result.bonus > 0 && <span className="text-success">+{result.bonus} bonus ⚡</span>}
          {result.errors > 0 && <span className="text-destructive">✕ {result.errors} {t.errors} (−{result.errors * MISS_PENALTY})</span>}
        </div>

        <div className="flex flex-wrap justify-center gap-1" aria-hidden>
          {top.items.map((i, k) => (
            <motion.span
              key={i.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15 + k * 0.04 }}
              className={result.found.includes(i.id) ? "size-4 rounded-sm bg-success" : "size-4 rounded-sm bg-muted"}
            />
          ))}
        </div>

        <Button variant="accent" size="lg" onClick={share}>
          <Share2 /> {t.share}
        </Button>

        {!loggedIn && (
          <div className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-center text-sm">
            <p>{t.saveProgressCta}</p>
            <Button asChild size="sm" className="mt-2">
              <Link href="/login">{t.signIn}</Link>
            </Button>
          </div>
        )}

        {challengeId && (
          <div>
            <h3 className="mb-2 text-sm font-bold tracking-wider text-muted-foreground uppercase">{t.leaderboard}</h3>
            {rows === null ? (
              <div className="h-20 animate-pulse rounded-lg bg-muted" />
            ) : rows.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t.noScoresYet}</p>
            ) : (
              <ol className="flex flex-col gap-1 text-sm">
                {rows.map((r, i) => (
                  <li key={i} className="flex items-center gap-2 rounded-md bg-secondary/60 px-3 py-1.5">
                    <span className="w-6 font-mono font-bold">{["🥇", "🥈", "🥉"][r.position - 1] ?? r.position}</span>
                    <span className="flex-1 truncate">{r.username}</span>
                    <span className="font-mono text-muted-foreground">{r.found}/{r.total}</span>
                    <span className="w-14 text-right font-mono font-bold">{r.score}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Big({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-lg bg-secondary/60 p-2">
      <div className="truncate text-[9px] font-semibold tracking-wide text-muted-foreground uppercase sm:text-[10px] sm:tracking-wider">{label}</div>
      <div className="font-mono text-xl font-black tabular-nums">{value}</div>
    </div>
  );
}
