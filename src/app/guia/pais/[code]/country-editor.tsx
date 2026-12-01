"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { COVERAGE, GENS, KIND, type GuideCountry } from "@/lib/guide";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select as UISelect, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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
      className="flex flex-col gap-4 rounded-xl border bg-card p-4"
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
            alphabet: c.alphabet,
            confusables: c.confusables.map((x) => x.toUpperCase()),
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
        <ToggleGroup type="multiple" value={c.camera_gens} onValueChange={(v) => set("camera_gens", v)} variant="outline" size="sm" className="flex flex-wrap justify-start gap-1 *:data-[slot=toggle-group-item]:rounded-md! *:data-[slot=toggle-group-item]:border-l!">
          {Object.entries(GENS).map(([k, label]) => (
            <ToggleGroupItem key={k} value={k} className="h-7 flex-none px-2 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">{label}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>
      <Field label="Idiomas (separados por coma)">
        <Input value={c.languages.join(", ")} onChange={(e) => set("languages", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Alfabeto (separados por coma)">
          <Input value={c.alphabet.join(", ")} onChange={(e) => set("alphabet", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
        </Field>
        <Field label="Confundibles (códigos ISO, ej. SK, PL)">
          <Input value={c.confusables.join(", ")} onChange={(e) => set("confusables", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} />
        </Field>
      </div>
      <Field label="Notas">
        <Textarea value={c.notes ?? ""} onChange={(e) => set("notes", e.target.value)} rows={4} />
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
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

/** Select de shadcn/ui; el valor vacío se representa con "_" porque Radix no admite "". */
function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <UISelect value={value || "_"} onValueChange={(v) => onChange(v === "_" ? "" : v)}>
      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
      <SelectContent>
        {options.map(([v, l]) => <SelectItem key={v || "_"} value={v || "_"}>{l}</SelectItem>)}
      </SelectContent>
    </UISelect>
  );
}
