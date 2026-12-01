"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus } from "lucide-react";
import { toast } from "sonner";
import type { GuideCountry } from "@/lib/guide";
import { REGION_NAMES } from "@/data/regions";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { VisualBuilder } from "@/components/guide/visuals/visual-builder";
import type { Visual } from "@/components/guide/visuals/types";

const NATIONAL = "_national";

/**
 * Agregar una pista (solo admin). Imagen SVG/PNG al bucket privado "guide",
 * o un dibujo paramétrico. Variante = código de color; región = estado/provincia.
 */
export function ClueForm({
  topic,
  countries,
  defaultVisual,
  presetCountry,
  compact,
}: {
  topic: string;
  countries: Pick<GuideCountry, "code" | "name_es">[];
  defaultVisual?: Visual | null;
  presetCountry?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [code, setCode] = useState(presetCountry ?? "");
  const [region, setRegion] = useState(NATIONAL);
  const [title, setTitle] = useState("");
  const [variant, setVariant] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [source, setSource] = useState("");
  const [visual, setVisual] = useState<Visual | null>(defaultVisual ?? null);
  const [saving, setSaving] = useState(false);
  const regions = REGION_NAMES[code];

  return (
    <form
      className="flex flex-col gap-3 rounded-xl border bg-card p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!code) return toast.error("Elige un país");
        setSaving(true);
        const supabase = createClient();
        let image = imageUrl.trim() || null;
        if (file) {
          const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
          const path = `${topic}/${code}${region !== NATIONAL ? "-" + region : ""}-${Date.now()}.${ext}`;
          const { error } = await supabase.storage.from("guide").upload(path, file, { contentType: file.type || undefined });
          if (error) {
            setSaving(false);
            return toast.error("No se pudo subir la imagen: " + error.message);
          }
          image = `storage:${path}`;
        }
        const { error } = await supabase.from("guide_clues").insert({
          topic_slug: topic,
          country_code: code,
          region: region === NATIONAL ? null : region,
          title: title.trim() || null,
          variant: variant.trim() || null,
          body: body.trim() || null,
          image_url: image,
          source_url: source.trim() || null,
          visual,
        });
        setSaving(false);
        if (error) return toast.error(error.message);
        toast.success("Pista agregada");
        setTitle("");
        setBody("");
        setFile(null);
        setImageUrl("");
        router.refresh();
      }}
    >
      <h2 className="inline-flex items-center gap-2 text-sm font-bold"><Plus className="size-4" /> Agregar pista</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {!presetCountry && (
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">País</Label>
            <Select value={code} onValueChange={(v) => { setCode(v); setRegion(NATIONAL); }}>
              <SelectTrigger className="w-full"><SelectValue placeholder="País…" /></SelectTrigger>
              <SelectContent>
                {countries.map((c) => <SelectItem key={c.code} value={c.code}>{c.name_es}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}
        {regions && (
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">Región</Label>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={NATIONAL}>Todo el país</SelectItem>
                {Object.entries(regions).sort((a, b) => a[1].localeCompare(b[1], "es")).map(([id, n]) => <SelectItem key={id} value={id}>{n}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Variante (código de color)</Label>
          <Input placeholder="Ej. 5 franjas, Centro amarillo…" value={variant} onChange={(e) => setVariant(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Título</Label>
          <Input placeholder="Ej. Franjas amarillas y blancas" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
      </div>

      <Textarea placeholder="Descripción" value={body} onChange={(e) => setBody(e.target.value)} rows={compact ? 2 : 3} />
      {!compact && <VisualBuilder value={visual} onChange={setVisual} />}
      <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-3 py-3 text-sm text-muted-foreground hover:border-primary">
        <ImagePlus className="size-4" />
        {file ? file.name : "Subir imagen (SVG, PNG, JPG)"}
        <input type="file" accept="image/svg+xml,image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      {!file && <Input placeholder="…o URL de imagen" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />}
      <Input placeholder="URL de la fuente (Plonkit, GeoTips…)" value={source} onChange={(e) => setSource(e.target.value)} />
      <Button disabled={saving} className="self-start">Guardar pista</Button>
    </form>
  );
}
