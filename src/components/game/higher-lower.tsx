"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUp, Flame, RotateCcw, Trophy } from "lucide-react";
import type { Locale } from "@/data/types";
import type { Dict } from "@/lib/i18n/dict";
import { UN_CODES } from "@/data/un";
import STATS from "@/data/country-stats.json";
import { countryInfo } from "@/data/countries";
import { recordLocalPlay } from "@/lib/game/local";
import { createClient } from "@/lib/supabase/client";
import { sfx } from "@/lib/sound";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Stat = "area" | "pop";
type Stats = Record<string, { area: number; pop: number | null }>;
const S = STATS as Stats;
const BEST_KEY = "geogame:hl-best";

function pick(exclude: string[]) {
  const pool = UN_CODES.filter((c) => !exclude.includes(c));
  return pool[Math.floor(Math.random() * pool.length)];
}

function valueOf(code: string, stat: Stat) {
  return (stat === "area" ? S[code].area : S[code].pop) ?? 0;
}

/** Siguiente pareja: evita empates y valores casi iguales (injustos). */
function nextPair(left: string, used: string[]): { right: string; stat: Stat } {
  for (let i = 0; i < 50; i++) {
    const stat: Stat = Math.random() < 0.5 ? "area" : "pop";
    const right = pick([left, ...used.slice(-20)]);
    const a = valueOf(left, stat);
    const b = valueOf(right, stat);
    if (a && b && Math.abs(a - b) / Math.max(a, b) > 0.03) return { right, stat };
  }
  return { right: pick([left]), stat: "area" };
}

export function HigherLower({ locale, t, userId }: { locale: Locale; t: Dict; userId?: string | null }) {
  const [left, setLeft] = useState<string | null>(null);
  const [right, setRight] = useState<string | null>(null);
  const [stat, setStat] = useState<Stat>("area");
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [reveal, setReveal] = useState<null | "ok" | "fail">(null);
  const [over, setOver] = useState(false);
  const [used, setUsed] = useState<string[]>([]);

  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(BEST_KEY) ?? 0));
    } catch {}
  }, []);

  function start() {
    const l = pick([]);
    const n = nextPair(l, []);
    setLeft(l);
    setRight(n.right);
    setStat(n.stat);
    setStreak(0);
    setUsed([l, n.right]);
    setReveal(null);
    setOver(false);
    sfx.start();
  }

  function guess(dir: "higher" | "lower") {
    if (!left || !right || reveal) return;
    const a = valueOf(left, stat);
    const b = valueOf(right, stat);
    const ok = dir === "higher" ? b > a : b < a;
    setReveal(ok ? "ok" : "fail");
    if (ok) {
      const s = streak + 1;
      sfx.hit(Math.min(1 + Math.floor(s / 3), 6));
      setTimeout(() => {
        setStreak(s);
        const n = nextPair(right, used);
        setLeft(right);
        setRight(n.right);
        setStat(n.stat);
        setUsed((u) => [...u, n.right]);
        setReveal(null);
      }, 1100);
    } else {
      sfx.miss();
      setTimeout(() => {
        sfx.end();
        setOver(true);
        if (streak > best) {
          setBest(streak);
          try {
            localStorage.setItem(BEST_KEY, String(streak));
          } catch {}
          if (streak >= 5) import("canvas-confetti").then(({ default: c }) => c({ particleCount: 120, spread: 70, origin: { y: 0.7 } }));
        }
        recordLocalPlay({ mode: "practice", slug: "higher-lower", score: streak * 100, found: streak, total: streak + 1 });
        if (userId) {
          createClient()
            .from("plays")
            .insert({ user_id: userId, mode: "practice", top_slug: "higher-lower", score: streak * 100, found: streak, total: streak + 1, duration_ms: 0, errors: 1 })
            .then(() => {});
        }
      }, 1400);
    }
  }

  if (!left || !right) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-6 text-center">
        {best > 0 && <p className="text-muted-foreground">{t.best}: <b className="font-mono text-foreground">{best}</b></p>}
        <Button size="lg" variant="accent" className="h-14 w-full text-lg" onClick={start}>
          <Flame /> {t.start}
        </Button>
      </div>
    );
  }

  const fmt = (n: number) => new Intl.NumberFormat(locale === "es" ? "es-CR" : "en-US", { notation: n >= 1e6 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);
  const unit = stat === "area" ? "km²" : t.people;
  const statLabel = stat === "area" ? t.statArea : t.statPop;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between text-sm">
        <span className="inline-flex items-center gap-1 font-mono font-bold"><Flame className="size-4 text-accent" /> {streak}</span>
        <span className="font-mono text-muted-foreground"><Trophy className="mr-1 inline size-4 text-gold" />{t.best}: {Math.max(best, streak)}</span>
      </div>

      <p className="text-center text-lg font-bold text-balance">
        {t.hlQuestion.replace("{stat}", statLabel)}
      </p>

      <div className="grid grid-cols-2 gap-3">
        <CountryCard code={left} locale={locale} value={`${fmt(valueOf(left, stat))} ${unit}`} />
        <AnimatePresence mode="popLayout">
          <motion.div key={right} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }}>
            <CountryCard
              code={right}
              locale={locale}
              value={reveal ? `${fmt(valueOf(right, stat))} ${unit}` : "?"}
              state={reveal}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {over ? (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-5 text-center">
          <div className="text-sm text-muted-foreground">{t.streak}</div>
          <div className="text-5xl font-black">{streak}</div>
          {streak > 0 && streak >= best && <div className="text-sm font-bold text-gold">{t.newBest}</div>}
          <Button size="lg" variant="accent" className="w-full" onClick={start}>
            <RotateCcw /> {t.playAgain}
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" className="h-14 text-lg" disabled={!!reveal} onClick={() => guess("higher")}>
            <ArrowUp /> {t.higher}
          </Button>
          <Button size="lg" variant="accent" className="h-14 text-lg" disabled={!!reveal} onClick={() => guess("lower")}>
            <ArrowDown /> {t.lower}
          </Button>
        </div>
      )}
      <p className="text-center text-xs text-muted-foreground">{t.hlSource}</p>
    </div>
  );
}

function CountryCard({ code, locale, value, state }: { code: string; locale: Locale; value: string; state?: "ok" | "fail" | null }) {
  return (
    <div
      className={cn(
        "flex h-full flex-col items-center gap-3 rounded-2xl border bg-card p-4 text-center transition-colors",
        state === "ok" && "border-success bg-success/10",
        state === "fail" && "border-destructive bg-destructive/10 animate-shake"
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/flags/${code}.svg`} alt="" className="aspect-[4/3] w-full rounded-md object-cover shadow-lg ring-1 ring-white/10" />
      <div className="line-clamp-2 min-h-10 font-bold leading-tight">{countryInfo(code).name[locale]}</div>
      <motion.div key={value} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-mono text-lg font-black tabular-nums">
        {value}
      </motion.div>
    </div>
  );
}
