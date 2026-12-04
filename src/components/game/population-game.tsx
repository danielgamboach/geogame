"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, RotateCcw, Trophy, Users } from "lucide-react";
import type { Locale } from "@/data/types";
import type { Dict } from "@/lib/i18n/dict";
import { UN_CODES } from "@/data/un";
import STATS from "@/data/country-stats.json";
import { countryInfo } from "@/data/countries";
import { recordLocalPlay } from "@/lib/game/local";
import { createClient } from "@/lib/supabase/client";
import { sfx } from "@/lib/sound";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

const S = STATS as Record<string, { pop: number | null }>;
const ROUNDS = 10;
const BEST_KEY = "geogame:pop-best";
// Valores redondos de 1.000 a 1.500 millones: el slider salta entre ellos (escala logarítmica).
const NICE = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8];
const STEPS = [3, 4, 5, 6, 7, 8, 9].flatMap((e) => NICE.map((m) => Math.round(m * 10 ** e))).filter((n) => n <= 1.5e9);
const MID = STEPS.indexOf(1e6);
const TICKS = [1e3, 1e5, 1e7, 1e9];
// Países conocidos como referencia ("parecido a…").
const REFS = ["CR", "MX", "ES", "AR", "US", "BR", "CN", "IN", "DE", "FR", "GB", "JP", "CO", "CL", "PE", "PA", "UY", "IS", "MT", "LU", "NG", "EG", "CA", "AU", "IT"];
/** Posición fraccionaria de un número dentro de STEPS, para ubicar marcas y la respuesta. */
function idxOf(n: number) {
  const l = Math.log10(n);
  if (n <= STEPS[0]) return 0;
  for (let i = 1; i < STEPS.length; i++) {
    if (n <= STEPS[i]) {
      const a = Math.log10(STEPS[i - 1]), b = Math.log10(STEPS[i]);
      return i - 1 + (l - a) / (b - a);
    }
  }
  return STEPS.length - 1;
}
const pctOf = (n: number) => (idxOf(n) / (STEPS.length - 1)) * 100;
const POOL = UN_CODES.filter((c) => (S[c]?.pop ?? 0) > 0);

/** 100 puntos si aciertas exacto; 0 si te equivocas por un factor de 10 o más. */
function points(guess: number, real: number) {
  const off = Math.abs(Math.log10(guess / real));
  return Math.round(100 * Math.max(0, 1 - off));
}

function shuffle(n: number) {
  const a = [...POOL];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

export function PopulationGame({ locale, t, userId }: { locale: Locale; t: Dict; userId?: string | null }) {
  const [codes, setCodes] = useState<string[] | null>(null);
  const [round, setRound] = useState(0);
  const [log, setLog] = useState(MID);
  const [results, setResults] = useState<{ code: string; guess: number; pts: number }[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [best, setBest] = useState(0);
  const [startedAt, setStartedAt] = useState(0);

  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(BEST_KEY) ?? 0));
    } catch {}
  }, []);

  const fmt = (n: number) => new Intl.NumberFormat(locale === "es" ? "es-CR" : "en-US", { notation: n >= 1e6 ? "compact" : "standard", maximumFractionDigits: n >= 1e6 ? 1 : 0 }).format(n);
  const guess = STEPS[log];
  const num = (n: number) => n.toLocaleString("es-CR", { maximumFractionDigits: n < 10 ? 1 : 0 });
  const word = (n: number) => (locale === "es" ? (n >= 1e6 ? `${num(n / 1e6)} M` : `${num(n / 1e3)} mil`) : fmt(n));

  function start() {
    setCodes(shuffle(ROUNDS));
    setRound(0);
    setResults([]);
    setRevealed(false);
    setLog(MID);
    setStartedAt(Date.now());
    sfx.start();
  }

  function submit() {
    if (!codes || revealed) return;
    const code = codes[round];
    const pts = points(guess, S[code].pop!);
    if (pts >= 50) sfx.hit(Math.ceil(pts / 20));
    else sfx.miss();
    setResults((r) => [...r, { code, guess, pts }]);
    setRevealed(true);
  }

  function next() {
    if (round + 1 < ROUNDS) {
      setRound(round + 1);
      setRevealed(false);
      setLog(MID);
      return;
    }
    const score = results.reduce((s, r) => s + r.pts, 0);
    const found = results.filter((r) => r.pts >= 50).length;
    sfx.end();
    if (score > best) {
      setBest(score);
      try {
        localStorage.setItem(BEST_KEY, String(score));
      } catch {}
      if (score >= 600) import("canvas-confetti").then(({ default: c }) => c({ particleCount: 120, spread: 70, origin: { y: 0.7 } }));
    }
    recordLocalPlay({ mode: "practice", slug: "population", score, found, total: ROUNDS });
    if (userId) {
      createClient()
        .from("plays")
        .insert({ user_id: userId, mode: "practice", top_slug: "population", score, found, total: ROUNDS, duration_ms: Date.now() - startedAt, errors: ROUNDS - found })
        .then(() => {});
    }
    setRound(ROUNDS);
  }

  if (!codes) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-6 text-center">
        {best > 0 && (
          <p className="text-muted-foreground">
            {t.best}: <b className="font-mono text-foreground">{best}</b>
          </p>
        )}
        <Button size="lg" variant="coral" className="h-14 w-full text-lg" onClick={start}>
          <Users /> {t.start}
        </Button>
      </div>
    );
  }

  const total = results.reduce((s, r) => s + r.pts, 0);

  if (round >= ROUNDS) {
    return (
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <div className="flex flex-col items-center gap-1 rounded-2xl border bg-card p-5 text-center">
          <div className="text-sm text-muted-foreground">{t.popScore}</div>
          <div className="text-5xl font-black">
            {total}
            <span className="text-xl text-muted-foreground"> / {ROUNDS * 100}</span>
          </div>
          {total > 0 && total >= best && <div className="text-sm font-bold text-gold">{t.newBest}</div>}
        </div>
        <div className="flex flex-col divide-y rounded-2xl border bg-card">
          {results.map((r) => (
            <div key={r.code} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/flags/${r.code}.svg`} alt="" className="h-5 w-7 rounded-sm object-cover ring-1 ring-white/10" />
              <span className="flex-1 truncate font-semibold">{countryInfo(r.code).name[locale]}</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {fmt(r.guess)} → <b className="text-foreground">{fmt(S[r.code].pop!)}</b>
              </span>
              <span className={cn("w-10 text-right font-mono font-bold tabular-nums", r.pts >= 80 ? "text-success" : r.pts >= 50 ? "text-gold" : "text-destructive")}>{r.pts}</span>
            </div>
          ))}
        </div>
        <Button size="lg" variant="coral" className="w-full" onClick={start}>
          <RotateCcw /> {t.playAgain}
        </Button>
      </motion.div>
    );
  }

  const code = codes[round];
  const real = S[code].pop!;
  const last = revealed ? results[results.length - 1] : null;
  const realPct = pctOf(real);
  const ref = REFS.filter((c) => c !== code && S[c]?.pop).reduce((a, b) => (Math.abs(Math.log10(S[b].pop! / guess)) < Math.abs(Math.log10(S[a].pop! / guess)) ? b : a), REFS[0]);
  const ratio = last ? last.guess / real : 1;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-mono text-muted-foreground">
          {round + 1} / {ROUNDS}
        </span>
        <span className="font-mono font-bold">
          <Trophy className="mr-1 inline size-4 text-gold" />
          {total}
        </span>
      </div>

      <motion.div key={code} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-5 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/flags/${code}.svg`} alt="" className="aspect-[4/3] w-40 rounded-md object-cover shadow-lg ring-1 ring-white/10" />
        <div className="text-2xl font-black leading-tight">{countryInfo(code).name[locale]}</div>
        <p className="text-sm text-muted-foreground">{t.popQuestion}</p>
      </motion.div>

      <div className="flex flex-col gap-5 rounded-2xl border bg-card p-5">
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" size="icon" className="size-11 shrink-0 rounded-full text-xl" disabled={revealed || log === 0} onClick={() => setLog(log - 1)} aria-label="Menos">
            −
          </Button>
          <div className="text-center">
            <div className="font-mono text-4xl font-black tabular-nums">{word(guess)}</div>
            <div className="text-xs text-muted-foreground">
              {t.people} · {t.popLike} {countryInfo(ref).name[locale]} ({word(S[ref].pop!)})
            </div>
          </div>
          <Button variant="outline" size="icon" className="size-11 shrink-0 rounded-full text-xl" disabled={revealed || log === STEPS.length - 1} onClick={() => setLog(log + 1)} aria-label="Más">
            +
          </Button>
        </div>
        <div className="relative">
          <Slider min={0} max={STEPS.length - 1} step={1} value={[log]} onValueChange={([v]) => !revealed && setLog(v)} disabled={revealed} />
          {revealed && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${realPct}%` }}>
              <div className="size-5 rounded-full border-2 border-background bg-success shadow" />
            </motion.div>
          )}
        </div>
        <div className="relative h-4 font-mono text-[10px] text-muted-foreground">
          {TICKS.map((n) => (
            <button
              key={n}
              type="button"
              disabled={revealed}
              onClick={() => setLog(STEPS.indexOf(n))}
              className="absolute -translate-x-1/2 whitespace-nowrap hover:text-foreground first:translate-x-0 last:-translate-x-full"
              style={{ left: `${pctOf(n)}%` }}
            >
              {word(n)}
            </button>
          ))}
        </div>

        {last ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-1 text-center">
            <div className="text-sm text-muted-foreground">{t.popReal}</div>
            <div className="font-mono text-2xl font-black text-success tabular-nums">{new Intl.NumberFormat(locale === "es" ? "es-CR" : "en-US").format(real)}</div>
            <div className="text-sm">
              {ratio >= 1 ? t.popOver.replace("{x}", ratio.toFixed(ratio < 10 ? 1 : 0)) : t.popUnder.replace("{x}", (1 / ratio).toFixed(1 / ratio < 10 ? 1 : 0))} ·{" "}
              <b className={cn("font-mono", last.pts >= 80 ? "text-success" : last.pts >= 50 ? "text-gold" : "text-destructive")}>+{last.pts}</b>
            </div>
            <Button size="lg" className="mt-2 h-12 w-full" onClick={next}>
              {round + 1 < ROUNDS ? t.next : t.popFinish}
            </Button>
          </motion.div>
        ) : (
          <Button size="lg" variant="coral" className="h-12 w-full text-lg" onClick={submit}>
            <Check /> {t.popConfirm}
          </Button>
        )}
      </div>
      <p className="text-center text-xs text-muted-foreground">{t.popSource}</p>
    </div>
  );
}
