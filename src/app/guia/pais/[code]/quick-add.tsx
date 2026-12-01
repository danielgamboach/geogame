"use client";

import { Plus } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { DEFAULTS } from "@/components/guide/visuals/types";
import { ClueForm } from "../../tema/[slug]/clue-form";

/** Agregar una pista a este tema desde la ficha del país (solo admin). */
export function QuickAdd({ topic, country }: { topic: string; country: { code: string; name_es: string } }) {
  return (
    <Collapsible>
      <CollapsibleTrigger asChild>
        <Button variant="outline" size="sm" className="self-start"><Plus /> Agregar</Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-3">
        <ClueForm
          topic={topic}
          countries={[country]}
          presetCountry={country.code}
          compact={!["cruces-peatonales", "lineas", "bolardos"].includes(topic)}
          defaultVisual={topic === "cruces-peatonales" ? DEFAULTS.pedestrian : topic === "lineas" ? DEFAULTS.road : topic === "bolardos" ? DEFAULTS.bollard : null}
        />
      </CollapsibleContent>
    </Collapsible>
  );
}
