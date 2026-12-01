"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Flag, Flame, Shuffle, Timer, Trophy, Zap } from "lucide-react";
import { toast } from "sonner";
import type { Locale, Top } from "@/data/types";
import type { Dict } from "@/lib/i18n/dict";
import { buildIndex, matchAnswer } from "@/lib/game/match";
import { COMBO_WINDOW_MS, MAX_COMBO, MISS_PENALTY, hitPoints, timeBonus } from "@/lib/game/score";
import { readLocalPlays, recordLocalPlay } from "@/lib/game/local";
import { NextChallenge } from "./next-challenge";
import { formatTime } from "@/lib/game/format";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { AnswerInput } from "./answer-input";
import { isCountryCode, worldCountries, type WorldCountry } from "@/data/world";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { ResultDialog, type GameResult } from "./result-dialog";
import { GameTitle } from "./game-title";
import { sfx } from "@/lib/sound";

export type GameMode = "daily" | "weekly" | "practice" | "archive";

type Props = {
  top: Top;
  mode: GameMode;
  challengeId?: number;
  challengeDate?: string;
  locale: Locale;
  t: Dict;
  userId?: string | null;
  /** Etiqueta del modo (Reto diario, Práctica…). */
  label: string;
  /** Práctica: pedir otro top al azar. */
  onNext?: () => void;
  /** Reto diario/semanal ya jugado (desde la cuenta). */
  previous?: GameResult | null;
};

type Status = "ready" | "playing" | "done";

export function Game({ top, mode, challengeId, challengeDate, locale, t, userId, label, onNext, previous }: Props) {
  const index = useMemo(() => buildIndex(top), [top]);
  const itemIds = useMemo(() => new Set(top.items.map((i) => i.id)), [top]);
  // Autocompletado solo en tops de países, con la lista mundial completa.
  const countryOptions = useMemo(
    () => (top.items.every((i) => isCountryCode(i.id)) ? worldCountries(locale) : undefined),
    [top, locale]
  );
  const ranked = mode === "daily" || mode === "weekly";
  const [status, setStatus] = useState<Status>(previous ? "done" : "ready");
  const [found, setFound] = useState<string[]>(previous?.found ?? []);
  const [lastHit, setLastHit] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [shake, setShake] = useState(0);
  const [score, setScore] = useState(previous?.score ?? 0);
  const [combo, setCombo] = useState(0);
  const [floating, setFloating] = useState<{ key: number; pts: number } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<GameResult | null>(previous ?? null);
  const [replayed, setReplayed] = useState(!!previous);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [errors, setErrors] = useState(previous?.errors ?? 0);
  const errorsRef = useRef(0);
  errorsRef.current = errors;
  const startedAt = useRef(0);
  const lastHitAt = useRef(0);
  const lastTick = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const foundRef = useRef<string[]>([]);
  const scoreRef = useRef(0);
  foundRef.current = found;
  scoreRef.current = score;

  // Invitado: si ya jugó este reto en este navegador, mostrar su resultado.
  useEffect(() => {
    if (!ranked || previous || userId) return;
    const p = readLocalPlays().find((x) => x.mode === mode && x.slug === top.slug && x.date === challengeDate && x.foundIds);
    if (!p) return;
    const r: GameResult = { reason: p.reason ?? "gaveup", found: p.foundIds!, score: p.score, bonus: p.bonus ?? 0, durationMs: p.durationMs ?? 0, errors: p.errors ?? 0 };
    setFound(r.found);
    setScore(r.score);
    setErrors(r.errors);
    setResult(r);
    setReplayed(true);
    setStatus("done");
  }, [ranked, previous, userId, mode, top.slug, challengeDate]);

  const limitMs = top.timeLimitSec * 1000;
  const remainingMs = Math.max(0, limitMs - elapsed);
  const total = top.items.length;

  const finish = useCallback(
    (reason: "perfect" | "time" | "gaveup", finalFound: string[], finalScore: number) => {
      const duration = Date.now() - startedAt.current;
      const bonus = reason === "perfect" ? timeBonus((limitMs - duration) / 1000) : 0;
      const totalScore = finalScore + bonus;
      setScore(totalScore);
      setStatus("done");
      const r: GameResult = { reason, found: finalFound, score: totalScore, bonus, durationMs: duration, errors: errorsRef.current };
      setResult(r);
      // Primero se ven las respuestas en el tablero, luego el diálogo.
      setTimeout(() => setDialogOpen(true), reason === "perfect" ? 900 : 2000);
      recordLocalPlay({ mode, slug: top.slug, date: challengeDate, score: totalScore, found: finalFound.length, total, foundIds: finalFound, reason, errors: errorsRef.current, durationMs: duration, bonus });
      if (reason === "perfect") sfx.perfect();
      else sfx.end();
      if (reason === "perfect") {
        import("canvas-confetti").then(({ default: confetti }) =>
          confetti({ particleCount: 140, spread: 80, origin: { y: 0.7 }, colors: ["#5fd0f0", "#ff7a5c", "#f5c542", "#a6e34a"] })
        );
      }
      if (userId) {
        createClient()
          .from("plays")
          .insert({
            user_id: userId,
            challenge_id: challengeId ?? null,
            mode,
            top_slug: top.slug,
            score: totalScore,
            errors: errorsRef.current,
            found: finalFound.length,
            total,
            duration_ms: duration,
            found_ids: finalFound,
            reason,
          })
          .then(({ error }) => {
            if (!error) toast.success(t.saved);
            else if (error.code === "23505") toast(t.alreadyPlayedRanked);
          });
      }
    },
    [challengeDate, challengeId, limitMs, mode, t, top.slug, total, userId]
  );

  // Reloj
  useEffect(() => {
    if (status !== "playing") return;
    const id = setInterval(() => {
      const e = Date.now() - startedAt.current;
      const leftS = Math.ceil((limitMs - e) / 1000);
      if (leftS <= 10 && leftS > 0 && leftS !== lastTick.current) {
        lastTick.current = leftS;
        sfx.tick();
      }
      setElapsed(e);
      if (e >= limitMs) {
        clearInterval(id);
        finish("time", foundRef.current, scoreRef.current);
      }
    }, 200);
    return () => clearInterval(id);
  }, [status, limitMs, finish]);

  function start() {
    if (ranked && status === "done") return;
    startedAt.current = Date.now();
    lastHitAt.current = 0;
    setFound([]);
    setScore(0);
    setCombo(0);
    setElapsed(0);
    setValue("");
    setResult(null);
    setDialogOpen(false);
    setErrors(0);
    setStatus("playing");
    sfx.start();
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  function miss() {
    sfx.miss();
    setErrors((e) => e + 1);
    setScore((s) => Math.max(0, s - MISS_PENALTY));
    setFloating({ key: Date.now(), pts: -MISS_PENALTY });
    setShake((s) => s + 1);
    setCombo(0);
  }

  function submitText(raw: string) {
    if (!raw.trim()) return;
    const id = matchAnswer(index, raw);
    if (id) hit(id);
    else miss();
  }

  function pick(option: WorldCountry) {
    if (itemIds.has(option.code)) hit(option.code);
    else {
      setValue("");
      miss();
    }
  }

  function hit(id: string) {
    if (found.includes(id)) {
      sfx.dup();
      toast(t.already, { duration: 1200 });
      setValue("");
      return;
    }
    const now = Date.now();
    const nextCombo = now - lastHitAt.current < COMBO_WINDOW_MS ? Math.min(combo + 1, MAX_COMBO) : 1;
    lastHitAt.current = now;
    const pts = hitPoints(nextCombo);
    const nextFound = [...found, id];
    const nextScore = score + pts;
    if (nextFound.length < total) sfx.hit(nextCombo);
    setCombo(nextCombo);
    setFound(nextFound);
    setScore(nextScore);
    setLastHit(id);
    setFloating({ key: now, pts });
    setValue("");
    if (navigator.vibrate) navigator.vibrate(15);
    if (nextFound.length === total) finish("perfect", nextFound, nextScore);
  }

  const missed = status === "done" ? top.items.filter((i) => !found.includes(i.id)).map((i) => i.id) : [];
  const ordered = top.kind === "ranked" ? top.items : orderForSet(top, found, status === "done");

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      <GameTitle top={top} label={label} date={challengeDate} locale={locale} t={t} revealed={status !== "ready"} />
      {/* HUD */}
      <div className="sticky top-14 z-20 -mx-4 flex flex-col gap-3 border-b bg-background/85 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3 text-sm">
          <Stat icon={<Timer className="size-4" />} label={t.timeLeft} value={formatTime(status === "ready" ? limitMs : remainingMs)} warn={status === "playing" && remainingMs < 15000} />
          <Stat icon={<Flag className="size-4" />} label={t.found} value={<>{found.length}/{total}{errors > 0 && <span className="ml-1.5 text-sm text-destructive">✕{errors}</span>}</>} />
          <Stat icon={<Trophy className="size-4 text-gold" />} label={t.score} value={<AnimatedNumber value={score} />} />
          <div className="relative w-16 text-right">
            <AnimatePresence>
              {combo > 1 && status === "playing" && (
                <motion.span
                  key={combo}
                  initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0 }}
                  className="inline-flex items-center gap-1 rounded-full bg-coral px-2 py-0.5 text-xs font-black text-coral-foreground"
                >
                  <Zap className="size-3" /> x{combo}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
        <Progress
          value={status === "ready" ? 100 : (remainingMs / limitMs) * 100}
          barClassName={cn("transition-[width] duration-200 ease-linear", remainingMs < 15000 && status === "playing" ? "bg-destructive" : "bg-primary")}
        />

        {status === "playing" ? (
          <div className="relative">
            <AnswerInput
              ref={inputRef}
              value={value}
              onChange={setValue}
              onSubmitText={submitText}
              onPick={pick}
              options={countryOptions}
              foundIds={found}
              placeholder={t.typeAnswer}
              shakeKey={shake}
            />
            <AnimatePresence>
              {floating && (
                <motion.span
                  key={floating.key}
                  initial={{ y: 0, opacity: 1 }}
                  animate={{ y: -36, opacity: 0 }}
                  transition={{ duration: 0.9 }}
                  onAnimationComplete={() => setFloating(null)}
                  className={cn("pointer-events-none absolute top-2 right-14 text-lg font-black", floating.pts > 0 ? "text-success" : "text-destructive")}
                >
                  {floating.pts > 0 ? "+" : ""}{floating.pts}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        ) : status === "ready" ? (
          <Button size="lg" variant="coral" className="h-14 text-lg" onClick={start}>
            <Flame /> {t.start}
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button size="lg" className="flex-1" onClick={() => setDialogOpen(true)}>
              <Trophy /> {t.result}
            </Button>
            {onNext ? (
              <Button size="lg" variant="coral" onClick={onNext}>
                <Shuffle /> {t.nextTop}
              </Button>
            ) : (
              mode === "archive" && (
                <Button size="lg" variant="secondary" onClick={start}>
                  {t.playAgain}
                </Button>
              )
            )}
          </div>
        )}
      </div>

      {/* Slots */}
      {status !== "ready" && (
      <ol className={cn("grid gap-2", total > 12 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2")}>
        {ordered.map((item, i) => {
          const isFound = found.includes(item.id);
          const isMissed = missed.includes(item.id);
          const revealed = isFound || isMissed;
          return (
            <li
              key={top.kind === "ranked" ? item.id : `slot-${i}`}
              className={cn(
                "relative flex h-12 items-center gap-3 overflow-hidden rounded-lg border px-3 text-sm transition-colors",
                isFound && "border-success/60 bg-success/10",
                isMissed && "border-destructive/40 bg-destructive/10 text-muted-foreground",
                !revealed && "border-dashed bg-card/40"
              )}
            >
              {top.kind === "ranked" && (
                <span className={cn("w-6 shrink-0 text-center font-mono text-xs font-bold", isFound ? "text-success" : "text-muted-foreground")}>
                  {i + 1}
                </span>
              )}
              <AnimatePresence mode="popLayout">
                {revealed ? (
                  <motion.span
                    key="name"
                    initial={isFound ? { y: 16, opacity: 0, scale: 0.9 } : { opacity: 0 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 28 }}
                    className="flex min-w-0 flex-1 items-center gap-2 font-semibold"
                  >
                    {item.emoji && <span className="text-lg leading-none">{item.emoji}</span>}
                    <span className="truncate">{item.name[locale]}</span>
                    {item.value !== undefined && top.unit && (
                      <span className="ml-auto shrink-0 font-mono text-xs font-normal text-muted-foreground">
                        {formatValue(item.value, locale)} {top.unit[locale]}
                      </span>
                    )}
                  </motion.span>
                ) : (
                  <span key="empty" className="h-2 w-16 rounded-full bg-muted" />
                )}
              </AnimatePresence>
              {lastHit === item.id && isFound && (
                <motion.span
                  key={`flash-${item.id}`}
                  initial={{ opacity: 0.6 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                  className="pointer-events-none absolute inset-0 bg-success"
                />
              )}
            </li>
          );
        })}
      </ol>
      )}

      {status === "playing" && (
        <Button variant="ghost" className="self-center text-muted-foreground" onClick={() => finish("gaveup", found, score)}>
          {t.giveUp}
        </Button>
      )}

      {status === "done" && ranked && (
        <>
          {replayed && <p className="text-center text-sm text-muted-foreground">{t.alreadyDone}</p>}
          <NextChallenge mode={mode} t={t} />
        </>
      )}

      {status === "done" && (
      <p className="text-center text-xs text-muted-foreground">
        {t.source}:{" "}
        <Link href={top.source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {top.source.name}
        </Link>
      </p>
      )}

      <ResultDialog
        open={dialogOpen && !!result}
        onOpenChange={setDialogOpen}
        result={result}
        top={top}
        mode={mode}
        challengeId={challengeId}
        challengeDate={challengeDate}
        locale={locale}
        t={t}
        loggedIn={!!userId}
      />
    </div>
  );
}

function orderForSet(top: Top, found: string[], reveal: boolean) {
  const byId = new Map(top.items.map((i) => [i.id, i]));
  const foundItems = found.map((id) => byId.get(id)!);
  const rest = top.items.filter((i) => !found.includes(i.id));
  // Antes de terminar, los slots vacíos no deben delatar el orden ni los nombres.
  return reveal ? [...foundItems, ...rest] : [...foundItems, ...rest.map((i, k) => ({ ...i, id: `hidden-${k}` }))];
}

function Stat({ icon, label, value, warn }: { icon: React.ReactNode; label: string; value: React.ReactNode; warn?: boolean }) {
  return (
    <div className="flex flex-col">
      <span className="flex items-center gap-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
        {icon}
        {label}
      </span>
      <span className={cn("font-mono text-base font-bold tabular-nums sm:text-lg", warn && "animate-pulse text-destructive")}>{value}</span>
    </div>
  );
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    const from = display;
    if (from === value) return;
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 400);
      setDisplay(Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{display}</>;
}


function formatValue(v: number, locale: Locale) {
  return new Intl.NumberFormat(locale === "es" ? "es-CR" : "en-US", { maximumFractionDigits: 2 }).format(v);
}
