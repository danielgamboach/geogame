"use client";

import { AnimatePresence, motion } from "motion/react";
import { HelpCircle } from "lucide-react";
import type { Locale, Top } from "@/data/types";
import type { Dict } from "@/lib/i18n/dict";
import { Badge } from "@/components/ui/badge";

/** Cabecera del juego: misteriosa hasta empezar, luego revela el top. */
export function GameTitle({ top, label, date, locale, t, revealed }: { top: Top; label: string; date?: string; locale: Locale; t: Dict; revealed: boolean }) {
  return (
    <div className="flex flex-col gap-2 pt-2">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Badge variant="secondary">{label}{date ? ` · ${date}` : ""}</Badge>
        {revealed && (
          <>
            <Badge variant={top.difficulty === 3 ? "gold" : top.difficulty === 2 ? "default" : "success"}>{t.difficulty[top.difficulty]}</Badge>
            <span className="text-muted-foreground">{top.kind === "ranked" ? t.ranked : t.set}</span>
          </>
        )}
      </div>
      <AnimatePresence mode="wait">
        {revealed ? (
          <motion.div key="t" initial={{ opacity: 0, y: 12, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.45 }}>
            <h1 className="text-2xl font-black tracking-tight text-balance sm:text-3xl">{top.title[locale]}</h1>
            <p className="text-sm text-muted-foreground sm:text-base">{top.description[locale]}</p>
          </motion.div>
        ) : (
          <motion.div key="m" exit={{ opacity: 0, scale: 0.95 }} className="flex items-center gap-4 py-2 sm:py-4">
            <span className="grid size-14 sm:size-16 shrink-0 place-items-center rounded-2xl bg-secondary text-primary animate-float">
              <HelpCircle className="size-9" />
            </span>
            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{t.mysteryTitle}</h1>
              <p className="text-sm text-muted-foreground sm:text-base">{t.mysteryDesc}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
