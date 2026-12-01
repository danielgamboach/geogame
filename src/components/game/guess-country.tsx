"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Flame, Lightbulb, PartyPopper, RotateCcw, Share2 } from "lucide-react";
import { toast } from "sonner";
import type { Locale } from "@/data/types";
import type { Dict } from "@/lib/i18n/dict";
import { UN_CODES } from "@/data/un";
import STATS from "@/data/country-stats.json";
import { countryInfo } from "@/data/countries";
import { worldCountries } from "@/data/world";
import { normalize } from "@/lib/game/match";
import { recordLocalPlay } from "@/lib/game/local";
import { createClient } from "@/lib/supabase/client";
import { sfx } from "@/lib/sound";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnswerInput } from "./answer-input";
import { CountryShape } from "./country-shape";

const MAX_TRIES = 6;
type Stats = Record<string, { lat: number; lng: number; region: string; subregion: string }>;
const S = STATS as Stats;
const MAX_KM = 20015; // media circunferencia terrestre

type Guess = { code: string; km: number; bearing: number; pct: number };

const rad = (d: number) => (d * Math.PI) / 180;

function distanceKm(a: string, b: string) {
  const [p1, p2] = [rad(S[a].lat), rad(S[b].lat)];
  const dl = rad(S[b].lng - S[a].lng);
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

function bearing(a: string, b: string) {
  const [p1, p2] = [rad(S[a].lat), rad(S[b].lat)];
  const dl = rad(S[b].lng - S[a].lng);
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function square(pct: number) {
  return pct === 100 ? "🟩" : pct >= 80 ? "🟨" : pct >= 50 ? "🟧" : "⬛";
}

export function GuessCountry({ locale, t, userId }: { locale: Locale; t: Dict; userId?: string | null }) {
  const [target, setTarget] = useState<string | null>(null);
  const [guesses, setGuesses] = useState<Guess[]>([]);
  const [value, setValue] = useState("");
  const [shake, setShake] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const startedAt = useRef(0);

  const options = useMemo(() => {
    const un = new Set(UN_CODES);
    return worldCountries(locale).filter((c) => un.has(c.code));
  }, [locale]);

  const won = guesses.some((g) => g.km === 0);
  const over = won || guesses.length >= MAX_TRIES;

  function start() {
    setTarget(UN_CODES[Math.floor(Math.random() * UN_CODES.length)]);
    setGuesses([]);
    setValue("");
    startedAt.current = Date.now();
    sfx.start();
  }

  function submit(code: string | undefined) {
    if (!target || over) return;
    if (!code) {
      setShake((s) => s + 1);
      sfx.miss();
      return;
    }
    if (guesses.some((g) => g.code === code)) {
      sfx.dup();
      toast(t.already, { duration: 1200 });
      setValue("");
      return;
    }
    const km = code === target ? 0 : Math.round(distanceKm(code, target));
    const g: Guess = { code, km, bearing: bearing(code, target), pct: Math.round(100 - (km / MAX_KM) * 100) };
    const next = [...guesses, g];
    setGuesses(next);
    setValue("");
    const isWin = km === 0;
    if (isWin) {
      sfx.perfect();
      import("canvas-confetti").then(({ default: c }) => c({ particleCount: 140, spread: 80, origin: { y: 0.6 } }));
    } else if (next.length >= MAX_TRIES) sfx.end();
    else sfx.hit(Math.max(1, Math.ceil(g.pct / 20)));

    if (isWin || next.length >= MAX_TRIES) {
      const score = isWin ? (MAX_TRIES + 1 - next.length) * 100 : 0;
      recordLocalPlay({ mode: "practice", slug: "guess-country", score, found: isWin ? 1 : 0, total: 1 });
      if (userId) {
        createClient()
          .from("plays")
          .insert({ user_id: userId, mode: "practice", top_slug: "guess-country", score, found: isWin ? 1 : 0, total: 1, duration_ms: Date.now() - startedAt.current, errors: next.length - (isWin ? 1 : 0) })
          .then(() => {});
      }
    }
  }

  function share() {
    const grid = guesses.map((g) => square(g.pct)).join("");
    const text = `GeoGame · ${t.guess} ${won ? guesses.length : "X"}/${MAX_TRIES}\n${grid}\n${location.origin}/guess`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else navigator.clipboard.writeText(text).then(() => toast.success(t.copied));
  }

  if (!target) {
    return (
      <div className="mx-auto flex max-w-md flex-col gap-4 py-4">
        <ol className="flex flex-col gap-2 rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
          <li>1. {t.guessRule1}</li>
          <li>2. {t.guessRule2}</li>
          <li>3. {t.guessRule3}</li>
        </ol>
        <Button size="lg" variant="accent" className="h-14 text-lg" onClick={start}>
          <Flame /> {t.start}
        </Button>
      </div>
    );
  }

  const fmtKm = (km: number) => new Intl.NumberFormat(locale === "es" ? "es-CR" : "en-US").format(km);
  const misses = guesses.filter((g) => g.km > 0).length;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      {/* Pistas progresivas */}
      <div className="flex flex-wrap gap-2 text-sm">
        <Hint show={misses >= 3 || over} label={t.hintRegion} value={regionName(S[target].subregion, locale)} />
        {(misses >= 5 || over) && (
          <div className="grid w-full place-items-center rounded-2xl border bg-card p-4">
            <CountryShape code={target} className="h-32 w-full" />
          </div>
        )}
      </div>

      <ol className="flex flex-col gap-2">
        {Array.from({ length: MAX_TRIES }).map((_, i) => {
          const g = guesses[i];
          return (
            <li key={i} className={cn("flex h-12 items-center gap-2 rounded-lg border px-3 text-sm", g ? (g.km === 0 ? "border-success bg-success/15" : "bg-card") : "border-dashed bg-card/30")}>
              {g ? (
                <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="flex w-full items-center gap-2">
                  <span className="text-xl leading-none">{options.find((o) => o.code === g.code)?.emoji}</span>
                  <span className="flex-1 truncate font-semibold">{countryInfo(g.code).name[locale]}</span>
                  <span className="w-20 text-right font-mono text-xs">{fmtKm(g.km)} km</span>
                  <span className="grid size-7 place-items-center">
                    {g.km === 0 ? <PartyPopper className="size-5 text-success" /> : <ArrowUp className="size-5 text-primary" style={{ transform: `rotate(${g.bearing}deg)` }} />}
                  </span>
                  <span className={cn("w-11 text-right font-mono text-xs font-bold", g.pct >= 80 ? "text-success" : g.pct >= 50 ? "text-gold" : "text-muted-foreground")}>{g.pct}%</span>
                </motion.div>
              ) : (
                <span className="text-muted-foreground/50">{i + 1}</span>
              )}
            </li>
          );
        })}
      </ol>

      {over ? (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-5 text-center">
          <div className="text-sm text-muted-foreground">{won ? t.guessWin : t.guessLose}</div>
          <div className="flex items-center gap-3 text-2xl font-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/flags/${target}.svg`} alt="" className="h-8 rounded shadow" />
            {countryInfo(target).name[locale]}
          </div>
          <div className="text-xl tracking-widest">{guesses.map((g) => square(g.pct)).join("")}</div>
          <div className="grid w-full grid-cols-2 gap-2">
            <Button size="lg" variant="secondary" onClick={share}><Share2 /> {t.share}</Button>
            <Button size="lg" variant="accent" onClick={start}><RotateCcw /> {t.playAgain}</Button>
          </div>
        </motion.div>
      ) : (
        <AnswerInput
          ref={inputRef}
          value={value}
          onChange={setValue}
          options={options}
          foundIds={guesses.map((g) => g.code)}
          placeholder={t.guessPlaceholder}
          shakeKey={shake}
          onPick={(o) => submit(o.code)}
          onSubmitText={(text) => {
            const q = normalize(text);
            if (!q) return;
            submit(options.find((o) => o.search.some((s) => normalize(s) === q))?.code);
          }}
        />
      )}
      <p className="text-center text-xs text-muted-foreground">{MAX_TRIES - guesses.length} {t.triesLeft}</p>
    </div>
  );
}

function Hint({ show, label, value }: { show: boolean; label: string; value: string }) {
  return (
    <div className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1.5", show ? "border-gold/50 bg-gold/10" : "opacity-50")}>
      <Lightbulb className={cn("size-4", show ? "text-gold" : "text-muted-foreground")} />
      <span className="text-muted-foreground">{label}:</span>
      <AnimatePresence mode="wait">
        <motion.b key={String(show)} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{show ? value : "???"}</motion.b>
      </AnimatePresence>
    </div>
  );
}

const REGIONS_ES: Record<string, string> = {
  "Northern Africa": "Norte de África", "Western Africa": "África Occidental", "Middle Africa": "África Central",
  "Eastern Africa": "África Oriental", "Southern Africa": "África Austral", "Northern America": "América del Norte",
  "North America": "América del Norte", "Central America": "Centroamérica", Caribbean: "Caribe", "South America": "Sudamérica",
  "Central Asia": "Asia Central", "Eastern Asia": "Asia Oriental", "South-Eastern Asia": "Sudeste Asiático",
  "Southern Asia": "Asia Meridional", "Western Asia": "Asia Occidental", "Eastern Europe": "Europa del Este",
  "Northern Europe": "Europa del Norte", "Southern Europe": "Europa del Sur", "Western Europe": "Europa Occidental",
  "Central Europe": "Europa Central", "Southeast Europe": "Sudeste de Europa", "Australia and New Zealand": "Australia y Nueva Zelanda",
  Melanesia: "Melanesia", Micronesia: "Micronesia", Polynesia: "Polinesia",
};

function regionName(sub: string, locale: Locale) {
  return locale === "es" ? REGIONS_ES[sub] ?? sub : sub;
}
