"use client";

import { forwardRef, useMemo, useState } from "react";
import { Check, CornerDownLeft } from "lucide-react";
import type { WorldCountry } from "@/data/world";
import { normalize } from "@/lib/game/match";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { sfx } from "@/lib/sound";

type Props = {
  value: string;
  onChange: (v: string) => void;
  /** Envía un texto libre. */
  onSubmitText: (text: string) => void;
  /** Envía una opción elegida de la lista. */
  onPick: (option: WorldCountry) => void;
  options?: WorldCountry[];
  /** Códigos ya encontrados, se muestran marcados. */
  foundIds: string[];
  placeholder: string;
  shakeKey: number;
  /** Mostrar banderas en la lista (no en el juego de banderas: delataría la respuesta). */
  showFlags?: boolean;
};

const MAX = 6;

export const AnswerInput = forwardRef<HTMLInputElement, Props>(function AnswerInput(
  { value, onChange, onSubmitText, onPick, options, foundIds, placeholder, shakeKey, showFlags = true },
  ref
) {
  const [active, setActive] = useState(0);

  const suggestions = useMemo(() => {
    const q = normalize(value);
    if (!options || !q) return [];
    const scored: { o: WorldCountry; s: number }[] = [];
    for (const o of options) {
      let best = Infinity;
      for (const name of o.search) {
        const n = normalize(name);
        if (n === q) best = Math.min(best, 0);
        else if (n.startsWith(q)) best = Math.min(best, 1);
        else if (n.split(" ").some((w) => w.startsWith(q))) best = Math.min(best, 2);
      }
      if (best < Infinity) scored.push({ o, s: best });
    }
    return scored.sort((a, b) => a.s - b.s).slice(0, MAX).map((x) => x.o);
  }, [value, options]);

  const open = suggestions.length > 0;

  function submit() {
    if (open) onPick(suggestions[Math.min(active, suggestions.length - 1)]);
    else onSubmitText(value);
    setActive(0);
  }

  return (
    <div className="relative">
      <Input
        key={shakeKey}
        ref={ref}
        value={value}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        enterKeyHint="send"
        role="combobox"
        aria-expanded={open}
        aria-controls="answer-suggestions"
        placeholder={placeholder}
        className={cn("h-14 pr-12 text-lg font-semibold", shakeKey > 0 && "animate-shake border-destructive")}
        onChange={(e) => {
          onChange(e.target.value);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            submit();
          } else if (e.key === "ArrowDown" && open) {
            e.preventDefault();
            setActive((a) => (a + 1) % suggestions.length);
            sfx.pick();
          } else if (e.key === "ArrowUp" && open) {
            e.preventDefault();
            setActive((a) => (a - 1 + suggestions.length) % suggestions.length);
            sfx.pick();
          } else if (e.key === "Escape") {
            onChange("");
          }
        }}
      />
      <button
        type="button"
        aria-label="Enter"
        onClick={submit}
        className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
      >
        <CornerDownLeft className="size-5" />
      </button>

      {open && (
        <ul
          id="answer-suggestions"
          role="listbox"
          className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl border bg-popover shadow-2xl animate-pop"
        >
          {suggestions.map((s, i) => {
            const done = foundIds.includes(s.code);
            return (
              <li key={s.code} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  // mousedown para no perder el foco del input antes del click
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onPick(s);
                    setActive(0);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-3 text-left text-base transition-colors",
                    i === active ? "bg-primary/15 text-foreground" : "text-foreground/90",
                    done && "opacity-50"
                  )}
                >
                  {showFlags && <span className="text-2xl leading-none">{s.emoji}</span>}
                  <span className="flex-1 truncate font-semibold">{s.label}</span>
                  {done ? (
                    <Check className="size-4 text-success" />
                  ) : (
                    i === active && <CornerDownLeft className="size-4 text-muted-foreground" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
});
