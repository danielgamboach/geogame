"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { COVERAGE, GENS, KIND, type GuideCountry } from "@/lib/guide";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Edición rápida de la ficha del país (solo admin; la RLS lo vuelve a comprobar). */
export function CountryEditor({ country }: { country: GuideCountry }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [c, setC] = useState(country);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof GuideCountry>(k: K, v: GuideCountry[K]) => setC((x) => ({ ...x, [k]: v }));

  if (!open) {
    return (
      <Button variant="outline" className="self-start" onClick={() => setOpen(true)}>
        <Pencil /> Editar ficha
      </Button>
    );
  }

  return (
    <form
      className="flex flex-col gap-3 rounded-2xl border border-primary/40 bg-card p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        const { error } = await createClient()
          .from("guide_countries")
          .update({
            name_es: c.name_es,
            kind: c.kind,
            continent: c.continent || null,
            subregion: c.subregion || null,
            driving_side: c.driving_side,
            coverage: c.coverage,
            camera_gens: c.camera_gens,
            tld: c.tld || null,
            languages: c.languages,
            notes: c.notes || null,
            updated_at: new Date().toISOString(),
          })
          .eq("code", c.code);
        setSaving(false);
        if (error) toast.error(error.message);
        else {
          toast.success("Guardado");
          setOpen(false);
          router.refresh();
        }
      }}
    >
      <h2 className="font-bold">Editar {country.name_es}</h2>
      <Field label="Nombre"><Input value={c.name_es} onChange={(e) => set("name_es", e.target.value)} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Cobertura">
          <Select value={c.coverage ?? ""} onChange={(v) => set("coverage", (v || null) as GuideCountry["coverage"])} options={[["", "Sin datos"], ...Object.entries(COVERAGE).map(([k, v]) => [k, v.label] as [string, string])]} />
        </Field>
        <Field label="Conducción">
          <Select value={c.driving_side ?? ""} onChange={(v) => set("driving_side", (v || null) as GuideCountry["driving_side"])} options={[["", "?"], ["right", "Derecha"], ["left", "Izquierda"]]} />
        </Field>
        <Field label="Tipo">
          <Select value={c.kind} onChange={(v) => set("kind", v as GuideCountry["kind"])} options={Object.entries(KIND)} />
        </Field>
        <Field label="Dominio"><Input value={c.tld ?? ""} onChange={(e) => set("tld", e.target.value)} /></Field>
        <Field label="Continente"><Input value={c.continent ?? ""} onChange={(e) => set("continent", e.target.value)} /></Field>
        <Field label="Subregión"><Input value={c.subregion ?? ""} onChange={(e) => set("subregion", e.target.value)} /></Field>
      </div>
      <Field label="Cámaras">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(GENS).map(([k, label]) => {
            const on = c.camera_gens.includes(k);
            return (
              <button
                key={k}
                type="button"
                onClick={() => set("camera_gens", on ? c.camera_gens.filter((g) => g !== k) : [...c.camera_gens, k])}
                className={cn("rounded-full border px-3 py-1 text-xs font-semibold", on ? "border-primary bg-primary text-primary-foreground" : "text-muted-foreground")}
              >
                {label}
              </button>
            );
          })}
        </div>
      </Field>
      <Field label="Idiomas (separados por coma)">
        <Input value={c.languages.join(", ")} onChange={(e) => set("languages", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
      </Field>
      <Field label="Notas">
        <textarea value={c.notes ?? ""} onChange={(e) => set("notes", e.target.value)} rows={4} className="w-full rounded-md border border-input bg-input/40 px-3 py-2 text-base outline-none focus-visible:border-ring" />
      </Field>
      <div className="flex gap-2">
        <Button disabled={saving}>Guardar</Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="text-xs font-semibold text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-md border border-input bg-input/40 px-2 text-base">
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}
