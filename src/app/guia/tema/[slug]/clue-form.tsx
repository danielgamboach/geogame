"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus } from "lucide-react";
import { toast } from "sonner";
import { TOPIC_PROPS, type GuideClue, type GuideCountry, type GuideVariant } from "@/lib/guide";
import { VariantSelect } from "@/components/guide/variant-select";
import { REGION_NAMES } from "@/data/regions";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const NATIONAL = "_national";

/**
 * Agregar una pista (solo admin). Imagen SVG/PNG/JPG al bucket privado "guide".
 * Variante = código de color; región = estado/provincia.
 */
export function ClueForm({
  topic,
  countries,
  presetCountry,
  compact,
  variants = [],
  clue,
  onSaved,
}: {
  topic: string;
  countries: Pick<GuideCountry, "code" | "name_es">[];
  presetCountry?: string;
  compact?: boolean;
  variants?: GuideVariant[];
  /** Si viene, el formulario edita esta pista en vez de crear una. */
  clue?: GuideClue;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [code, setCode] = useState(presetCountry ?? clue?.country_code ?? "");
  const [region, setRegion] = useState(clue?.region ?? NATIONAL);
  const [title, setTitle] = useState(clue?.title ?? "");
  const [variant, setVariant] = useState(clue?.variant ?? "");
  const [body, setBody] = useState(clue?.body ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [source, setSource] = useState(clue?.source_url ?? "");
  const [props, setProps] = useState<Record<string, string>>(clue?.props ?? {});
  const topicProps = TOPIC_PROPS[topic] ?? [];
  const [saving, setSaving] = useState(false);
  const regions = REGION_NAMES[code];
  const [catalog, setCatalog] = useState(variants);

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
        const fields = {
          region: region === NATIONAL ? null : region,
          title: title.trim() || null,
          variant: variant.trim() || null,
          body: body.trim() || null,
          source_url: source.trim() || null,
          ...(topicProps.length ? { props } : {}),
        };
        const { error } = clue
          ? // Al editar, la imagen solo cambia si se sube o pega una nueva.
            await supabase.from("guide_clues").update(image ? { ...fields, image_url: image } : fields).eq("id", clue.id)
          : await supabase.from("guide_clues").insert({ ...fields, topic_slug: topic, country_code: code, image_url: image });
        setSaving(false);
        if (error) return toast.error(error.message);
        toast.success(clue ? "Pista actualizada" : "Pista agregada");
        if (clue) {
          onSaved?.();
          router.refresh();
          return;
        }
        setTitle("");
        setBody("");
        setFile(null);
        setImageUrl("");
        router.refresh();
      }}
    >
      {!clue && <h2 className="inline-flex items-center gap-2 text-sm font-bold"><Plus className="size-4" /> Agregar pista</h2>}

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
          <VariantSelect topic={topic} variants={catalog} value={variant} onChange={setVariant} onCreated={(v) => setCatalog((c) => [...c, v])} />
        </div>
        {topicProps.map((p) => (
          <div key={p.key} className="flex flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">{p.label}</Label>
            <Select
              value={props[p.key] || "_none"}
              onValueChange={(v) =>
                setProps((cur) => {
                  const next = { ...cur };
                  if (v === "_none") delete next[p.key];
                  else next[p.key] = v;
                  return next;
                })
              }
            >
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="_none">Sin definir</SelectItem>
                {Object.entries(p.options).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        ))}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Título</Label>
          <Input placeholder="Ej. Franjas amarillas y blancas" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
      </div>

      <Textarea placeholder="Descripción" value={body} onChange={(e) => setBody(e.target.value)} rows={compact ? 2 : 3} />
      <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-3 py-3 text-sm text-muted-foreground hover:border-primary">
        <ImagePlus className="size-4" />
        {file ? file.name : clue?.image_url ? "Reemplazar imagen (SVG, PNG, JPG)" : "Subir imagen (SVG, PNG, JPG)"}
        <input type="file" accept="image/svg+xml,image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      {!file && <Input placeholder="…o URL de imagen" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />}
      <Input placeholder="URL de la fuente (Plonkit, GeoTips…)" value={source} onChange={(e) => setSource(e.target.value)} />
      <div className="flex items-center gap-2">
        <Button disabled={saving}>{clue ? "Guardar cambios" : "Guardar pista"}</Button>
        {clue && (
          <Button
            type="button"
            variant="ghost"
            className="ml-auto text-destructive"
            disabled={saving}
            onClick={async () => {
              if (!confirm("¿Eliminar esta pista?")) return;
              const { error } = await createClient().from("guide_clues").delete().eq("id", clue.id);
              if (error) return toast.error(error.message);
              toast.success("Pista eliminada");
              onSaved?.();
              router.refresh();
            }}
          >
            Eliminar
          </Button>
        )}
      </div>
    </form>
  );
}
