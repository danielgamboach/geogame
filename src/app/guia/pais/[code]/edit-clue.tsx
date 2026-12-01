"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import type { GuideClue, GuideVariant } from "@/lib/guide";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ClueForm } from "../../tema/[slug]/clue-form";

/** Editar una pista existente (solo admin): imagen, variante, texto, fuente. */
export function EditClue({ clue, variants, countryName }: { clue: GuideClue; variants: GuideVariant[]; countryName: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="size-7 shrink-0 text-muted-foreground" aria-label="Editar pista">
          <Pencil className="size-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar pista · {countryName}</DialogTitle>
        </DialogHeader>
        <ClueForm
          topic={clue.topic_slug}
          countries={[{ code: clue.country_code, name_es: countryName }]}
          presetCountry={clue.country_code}
          variants={variants}
          clue={clue}
          onSaved={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
