"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { GuideVariant } from "@/lib/guide";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";

const NONE = "_none";
const NEW = "_new";
const PALETTE = ["oklch(0.78 0.14 215)", "oklch(0.72 0.17 25)", "oklch(0.84 0.16 85)", "oklch(0.75 0.17 145)", "oklch(0.7 0.19 300)", "oklch(0.75 0.15 350)", "oklch(0.8 0.12 180)", "oklch(0.7 0.13 55)"];

/**
 * Selección de variante (código de color) del catálogo del tema.
 * "Nueva variante…" la crea en el catálogo para que otras pistas puedan reutilizarla.
 */
export function VariantSelect({
  topic,
  variants,
  value,
  onChange,
  onCreated,
  disabled,
}: {
  topic: string;
  variants: GuideVariant[];
  value: string;
  onChange: (v: string) => void;
  onCreated?: (v: GuideVariant) => void;
  disabled?: boolean;
}) {
  const [creating, setCreating] = useState(false);
  const [label, setLabel] = useState("");
  const list = variants.filter((v) => v.topic_slug === topic).sort((a, b) => a.sort - b.sort);

  if (creating) {
    return (
      <form
        className="flex gap-1.5"
        onSubmit={async (e) => {
          e.preventDefault();
          const l = label.trim();
          if (!l) return;
          const { data, error } = await createClient()
            .from("guide_variants")
            .insert({ topic_slug: topic, label: l, color: PALETTE[list.length % PALETTE.length], sort: (list.at(-1)?.sort ?? 0) + 10 })
            .select()
            .single();
          if (error) return toast.error(error.code === "23505" ? "Esa variante ya existe" : error.message);
          onCreated?.(data as GuideVariant);
          onChange(l);
          setCreating(false);
          setLabel("");
        }}
      >
        <Input autoFocus value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Nombre de la variante" className="h-9" />
        <Button size="sm" type="submit">Crear</Button>
        <Button size="sm" type="button" variant="ghost" onClick={() => setCreating(false)}>✕</Button>
      </form>
    );
  }

  return (
    <Select value={value || NONE} onValueChange={(v) => (v === NEW ? setCreating(true) : onChange(v === NONE ? "" : v))} disabled={disabled}>
      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>Sin variante</SelectItem>
        {list.map((v) => (
          <SelectItem key={v.id} value={v.label}>
            <span className="size-2.5 rounded-full" style={{ background: v.color }} />
            {v.label}
          </SelectItem>
        ))}
        <SelectSeparator />
        <SelectItem value={NEW}><Plus /> Nueva variante…</SelectItem>
      </SelectContent>
    </Select>
  );
}
