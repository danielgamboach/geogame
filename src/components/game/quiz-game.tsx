"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Flame, RotateCcw, Trophy, X, Zap } from "lucide-react";
import type { Locale } from "@/data/types";
import type { Dict } from "@/lib/i18n/dict";
import { UN_CODES } from "@/data/un";
import { worldCountries, type WorldCountry } from "@/data/world";
import { countryInfo } from "@/data/countries";
import { normalize } from "@/lib/game/match";
import { COMBO_STEP, MAX_COMBO, MISS_PENALTY, POINTS_PER_HIT } from "@/lib/game/score";
import SHAPE_CODES from "@/data/shape-codes.json";
import { recordLocalPlay } from "@/lib/game/local";
import { formatTime } from "@/lib/game/format";
import { createClient } from "@/lib/supabase/client";
import { sfx } from "@/lib/sound";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { AnswerInput } from "./answer-input";
import { CountryShape } from "./country-shape";

export type QuizKind = "flags" | "shapes";
export type QuizLevel = "easy" | "hard";

const ROUNDS = 10;
const REVEAL_MS = 1100;

type Answer = { code: string; picked: string | null; ok: boolean };

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function nameOf(code: string, locale: Locale) {
  return countryInfo(code).name[locale];
}

export function QuizGame({ kind, locale, t, userId }: { kind: QuizKind; locale: Locale; t: Dict; userId?: string | null }) {
  const [level, setLevel] = useState<QuizLevel | null>(null);
  const [deck, setDeck] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [reveal, setReveal] = useState<Answer | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [value, setValue] = useState("");
  const [shake, setShake] = useState(0);
  const startedAt = useRef(0);
  const [duration, setDuration] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Autocompletado solo con países de la ONU (mismo universo que las preguntas).
  const options = useMemo(() => {
    const un = new Set(UN_CODES);
    return worldCountries(locale).filter((c) => un.has(c.code));
  }, [locale]);

  // Siluetas: sin atolones dispersos que no se distinguen.
  const pool = useMemo(() => (kind === "shapes" ? (SHAPE_CODES as string[]) : UN_CODES), [kind]);
  const done = level !== null && round >= ROUNDS;
  const current = deck[round];

  const choices = useMemo(() => {
    if (!current || level !== "easy") return [];
    const others = shuffle(pool.filter((c) => c !== current)).slice(0, 3);
    return shuffle([current, ...others]);
  }, [current, level, pool]);

  function start(l: QuizLevel) {
    setLevel(l);
    setDeck(shuffle(pool).slice(0, ROUNDS));
    setRound(0);
    setAnswers([]);
    setScore(0);
    setStreak(0);
    setReveal(null);
    setValue("");
    startedAt.current = Date.now();
    sfx.start();
    // Precarga las imágenes de la ronda para que no haya parpadeos.
  }

  function answer(picked: string | null) {
    if (reveal || !current) return;
    const ok = picked === current;
    const a: Answer = { code: current, picked, ok };
    const nextStreak = ok ? Math.min(streak + 1, MAX_COMBO) : 0;
    if (ok) {
      sfx.hit(nextStreak);
      setScore((s) => s + POINTS_PER_HIT * (level === "hard" ? 2 : 1) + COMBO_STEP * (nextStreak - 1));
    } else {
      sfx.miss();
      setShake((s) => s + 1);
      setScore((s) => Math.max(0, s - MISS_PENALTY));
    }
    setStreak(nextStreak);
    setReveal(a);
    setAnswers((prev) => [...prev, a]);
    setValue("");
  }

  // Avanza tras mostrar la respuesta correcta.
  useEffect(() => {
    if (!reveal) return;
    const id = setTimeout(() => {
      setReveal(null);
      setRound((r) => r + 1);
      setTimeout(() => inputRef.current?.focus(), 30);
    }, reveal.ok ? REVEAL_MS * 0.7 : REVEAL_MS * 1.4);
    return () => clearTimeout(id);
  }, [reveal]);

  // Fin de partida
  useEffect(() => {
    if (!done) return;
    const ms = Date.now() - startedAt.current;
    setDuration(ms);
    const correct = answers.filter((a) => a.ok).length;
    if (correct === ROUNDS) {
      sfx.perfect();
      import("canvas-confetti").then(({ default: confetti }) => confetti({ particleCount: 140, spread: 80, origin: { y: 0.7 } }));
    } else sfx.end();
    const slug = `${kind}-${level}`;
    recordLocalPlay({ mode: "practice", slug, score, found: correct, total: ROUNDS });
    if (userId) {
      createClient().from("plays").insert({ user_id: userId, mode: "practice", top_slug: slug, score, found: correct, total: ROUNDS, duration_ms: ms, errors: ROUNDS - correct }).then(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  // Precarga la siguiente bandera/silueta
  useEffect(() => {
    const next = deck[round + 1];
    if (!next) return;
    if (kind === "flags") new Image().src = `/flags/${next}.svg`;
    else fetch(`/shapes/${next}.json`).catch(() => {});
  }, [deck, round, kind]);

  if (!level) {
    return (
      <div className="mx-auto grid max-w-2xl gap-4 sm:grid-cols-2">
        <LevelCard title={t.easy} desc={t.easyDesc} onClick={() => start("easy")} color="success" />
        <LevelCard title={t.hard} desc={t.hardDesc} onClick={() => start("hard")} color="accent" />
      </div>
    );
  }

  if (done) {
    const correct = answers.filter((a) => a.ok).length;
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-2 rounded-2xl border bg-card p-6 text-center">
          <Trophy className="size-10 text-gold" />
          <div className="text-4xl font-black">{correct}/{ROUNDS}</div>
          <div className="font-mono text-muted-foreground">{score} pts · {formatTime(duration)}</div>
        </motion.div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {answers.map((a, i) => (
            <li key={i} className={cn("flex flex-col items-center gap-2 rounded-xl border p-2 text-center text-xs", a.ok ? "border-success/50 bg-success/10" : "border-destructive/40 bg-destructive/10")}>
              <Visual kind={kind} code={a.code} small />
              <span className="line-clamp-2 font-semibold">{nameOf(a.code, locale)}</span>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <Button size="lg" variant="accent" className="flex-1" onClick={() => start(level)}>
            <RotateCcw /> {t.playAgain}
          </Button>
          <Button size="lg" variant="secondary" onClick={() => setLevel(null)}>
            {level === "easy" ? t.hard : t.easy}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-mono font-bold">{round + 1}/{ROUNDS}</span>
        <AnimatePresence>
          {streak > 1 && (
            <motion.span key={streak} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-xs font-black text-accent-foreground">
              <Zap className="size-3" /> x{streak}
            </motion.span>
          )}
        </AnimatePresence>
        <span className="font-mono font-bold"><Trophy className="mr-1 inline size-4 text-gold" />{score}</span>
      </div>
      <Progress value={(round / ROUNDS) * 100} />

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.92, rotate: 2 }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
          className={cn(
            "relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl border bg-card p-6",
            reveal?.ok && "border-success",
            reveal && !reveal.ok && "border-destructive"
          )}
        >
          <Visual kind={kind} code={current} />
          <AnimatePresence>
            {reveal && (
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={cn(
                  "absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-center font-bold",
                  reveal.ok ? "bg-success text-success-foreground" : "bg-destructive text-white"
                )}
              >
                {reveal.ok ? <Check className="size-5 shrink-0" /> : <X className="size-5 shrink-0" />}
                {nameOf(reveal.code, locale)}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {level === "easy" ? (
        <div className="grid grid-cols-2 gap-2">
          {choices.map((code) => {
            const isRight = reveal && code === reveal.code;
            const isWrongPick = reveal && !reveal.ok && code === reveal.picked;
            return (
              <Button
                key={code}
                size="lg"
                variant="secondary"
                disabled={!!reveal && !isRight && !isWrongPick}
                onClick={() => answer(code)}
                className={cn(
                  "h-auto min-h-14 whitespace-normal py-3 text-base leading-tight",
                  isRight && "bg-success text-success-foreground disabled:opacity-100",
                  isWrongPick && "bg-destructive text-white disabled:opacity-100 animate-shake"
                )}
              >
                {nameOf(code, locale)}
              </Button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <AnswerInput
            ref={inputRef}
            value={value}
            onChange={setValue}
            options={options}
            foundIds={[]}
            placeholder={t.typeAnswer}
            shakeKey={shake}
            showFlags={kind !== "flags"}
            onPick={(o: WorldCountry) => answer(o.code)}
            onSubmitText={(text) => {
              const q = normalize(text);
              if (!q) return;
              const hit = options.find((o) => o.search.some((s) => normalize(s) === q));
              answer(hit?.code ?? "?");
            }}
          />
          <Button variant="ghost" className="self-center text-muted-foreground" onClick={() => answer(null)} disabled={!!reveal}>
            {t.skip}
          </Button>
        </div>
      )}
    </div>
  );
}

function Visual({ kind, code, small }: { kind: QuizKind; code: string; small?: boolean }) {
  if (kind === "flags") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/flags/${code}.svg`}
        alt=""
        draggable={false}
        className={cn("rounded-md object-contain shadow-lg ring-1 ring-white/10", small ? "h-10 w-auto" : "max-h-full w-full")}
      />
    );
  }
  return <CountryShape code={code} className={small ? "h-12 w-full" : "h-full w-full"} />;
}

function LevelCard({ title, desc, onClick, color }: { title: string; desc: string; onClick: () => void; color: "success" | "accent" }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group flex flex-col items-start gap-3 rounded-2xl border bg-gradient-to-br to-card p-6 text-left transition-all hover:-translate-y-1",
        color === "success" ? "from-success/20 border-success/40" : "from-accent/20 border-accent/40"
      )}
    >
      <Flame className={color === "success" ? "size-7 text-success" : "size-7 text-accent"} />
      <div className="text-2xl font-black">{title}</div>
      <div className="text-sm text-muted-foreground">{desc}</div>
    </button>
  );
}
