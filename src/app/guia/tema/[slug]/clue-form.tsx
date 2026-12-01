"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus } from "lucide-react";
import { toast } from "sonner";
import type { GuideCountry } from "@/lib/guide";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VisualBuilder } from "@/components/guide/visuals/visual-builder";
import type { Visual } from "@/components/guide/visuals/types";

/** Agregar una pista a un tema (solo admin). La imagen va al bucket privado "guide". */
export function ClueForm({ topic, countries, defaultVisual }: { topic: string; countries: Pick<GuideCountry, "code" | "name_es">[]; defaultVisual?: Visual | null }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [source, setSource] = useState("");
  const [saving, setSaving] = useState(false);
  const [visual, setVisual] = useState<Visual | null>(defaultVisual ?? null);

  return (
    <form
      className="flex flex-col gap-3 rounded-2xl border border-primary/40 bg-card p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!code) return toast.error("Elige un país");
        setSaving(true);
        const supabase = createClient();
        let image = imageUrl.trim() || null;
        if (file) {
          const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
          const path = `${topic}/${code}-${Date.now()}.${ext}`;
          const { error } = await supabase.storage.from("guide").upload(path, file, { contentType: file.type });
          if (error) {
            setSaving(false);
            return toast.error("No se pudo subir la imagen: " + error.message);
          }
          image = `storage:${path}`;
        }
        const { error } = await supabase.from("guide_clues").insert({
          topic_slug: topic,
          country_code: code,
          title: title.trim() || null,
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
      <h2 className="inline-flex items-center gap-2 font-bold"><Plus className="size-4" /> Agregar pista</h2>
      <select value={code} onChange={(e) => setCode(e.target.value)} className="h-10 rounded-md border border-input bg-input/40 px-2 text-base">
        <option value="">País…</option>
        {countries.map((c) => <option key={c.code} value={c.code}>{c.name_es}</option>)}
      </select>
      <Input placeholder="Título (ej. Franjas amarillas y blancas)" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea placeholder="Descripción" value={body} onChange={(e) => setBody(e.target.value)} rows={3} className="w-full rounded-md border border-input bg-input/40 px-3 py-2 text-base outline-none focus-visible:border-ring" />
      <VisualBuilder value={visual} onChange={setVisual} />
      <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-3 py-3 text-sm text-muted-foreground hover:border-primary">
        <ImagePlus className="size-4" />
        {file ? file.name : "Subir imagen"}
        <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      {!file && <Input placeholder="…o URL de imagen" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />}
      <Input placeholder="URL de la fuente (Plonkit, GeoTips…)" value={source} onChange={(e) => setSource(e.target.value)} />
      <Button disabled={saving} className="self-start">Guardar pista</Button>
    </form>
  );
}
