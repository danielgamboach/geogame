"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CircleAlert, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { normalize } from "@/lib/game/match";
import { REGION_NAMES } from "@/data/regions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { GuideVariant } from "@/lib/guide";
import { VariantSelect } from "@/components/guide/variant-select";

type Country = { code: string; name_es: string; name_en: string; coverage: string | null };
type Topic = { slug: string; title: string };
type Row = {
  id: string;
  file: File;
  preview: string;
  country: string;
  region: string;
  variant: string;
  title: string;
  status: "idle" | "uploading" | "done" | "error";
  error?: string;
};

const NATIONAL = "_";

/** Adivina el país por el nombre del archivo: nombre en español/inglés o código ISO. */
function guessCountry(filename: string, countries: Country[]) {
  const base = normalize(filename.replace(/\.[^.]+$/, "").replace(/[_\-.]+/g, " "));
  let best: { code: string; len: number } | null = null;
  for (const c of countries) {
    for (const name of [c.name_es, c.name_en]) {
      const n = normalize(name);
      if (n.length > 2 && (` ${base} `).includes(` ${n} `) && (!best || n.length > best.len)) best = { code: c.code, len: n.length };
    }
  }
  if (best) return best.code;
  const tokens = filename.replace(/\.[^.]+$/, "").split(/[^A-Za-z]+/);
  const byCode = new Map(countries.map((c) => [c.code, c.code]));
  for (const t of tokens) if (t.length === 2 && byCode.has(t.toUpperCase())) return t.toUpperCase();
  return "";
}

/** Adivina la variante si el nombre trae algo después del país, p. ej. "alemania - 5 franjas.png". */
function guessVariant(filename: string) {
  const m = filename.replace(/\.[^.]+$/, "").match(/[-_]{1,2}\s*(.+)$/);
  return m && /\d|franj|linea|línea|amarill|blanc/i.test(m[1]) ? m[1].replace(/[_-]+/g, " ").trim() : "";
}

export function BulkUpload({ countries, topics, variants }: { countries: Country[]; topics: Topic[]; variants: GuideVariant[] }) {
  const [catalog, setCatalog] = useState(variants);
  const [topic, setTopic] = useState(topics[0]?.slug ?? "");
  const [rows, setRows] = useState<Row[]>([]);
  const [replace, setReplace] = useState(true);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const sorted = useMemo(() => [...countries].sort((a, b) => a.name_es.localeCompare(b.name_es, "es")), [countries]);
  const name = (code: string) => countries.find((c) => c.code === code)?.name_es ?? code;

  /** El texto adivinado solo cuenta si coincide con una variante del catálogo del tema. */
  const matchVariant = (raw: string) => {
    const n = normalize(raw);
    return catalog.find((v) => v.topic_slug === topic && normalize(v.label) === n)?.label ?? "";
  };

  function addFiles(list: FileList | File[]) {
    const files = [...list].filter((f) => /^image\/(png|jpe?g|webp|svg\+xml)$/.test(f.type) || /\.(png|jpe?g|webp|svg)$/i.test(f.name));
    setRows((r) => [
      ...r,
      ...files.map((file) => ({
        id: crypto.randomUUID(),
        file,
        preview: URL.createObjectURL(file),
        country: guessCountry(file.name, countries),
        region: NATIONAL,
        variant: matchVariant(guessVariant(file.name)),
        title: "",
        status: "idle" as const,
      })),
    ]);
  }

  const update = (id: string, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const pending = rows.filter((r) => r.status !== "done");
  const missing = pending.filter((r) => !r.country).length;

  async function uploadAll() {
    if (!topic) return toast.error("Elige un tema");
    if (missing) return toast.error(`Faltan ${missing} países por asignar`);
    setBusy(true);
    const supabase = createClient();
    let ok = 0;
    // Reemplazar: borra las pistas nacionales del tema para los países que se van a subir.
    if (replace) {
      const codes = [...new Set(pending.filter((r) => r.region === NATIONAL).map((r) => r.country))];
      if (codes.length) await supabase.from("guide_clues").delete().eq("topic_slug", topic).is("region", null).in("country_code", codes);
    }
    for (const r of pending) {
      update(r.id, { status: "uploading", error: undefined });
      const ext = r.file.name.split(".").pop()?.toLowerCase() ?? "png";
      const path = `${topic}/${r.country}${r.region !== NATIONAL ? "-" + r.region : ""}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
      const up = await supabase.storage.from("guide").upload(path, r.file, { contentType: r.file.type || undefined });
      if (up.error) {
        update(r.id, { status: "error", error: up.error.message });
        continue;
      }
      const ins = await supabase.from("guide_clues").insert({
        topic_slug: topic,
        country_code: r.country,
        region: r.region === NATIONAL ? null : r.region,
        variant: r.variant.trim() || null,
        title: r.title.trim() || null,
        image_url: `storage:${path}`,
      });
      if (ins.error) update(r.id, { status: "error", error: ins.error.message });
      else {
        ok++;
        update(r.id, { status: "done" });
      }
    }
    setBusy(false);
    toast.success(`${ok} imágenes subidas`);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex min-w-56 flex-col gap-1.5">
          <Label className="text-xs text-muted-foreground">Tema</Label>
          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>{topics.map((t) => <SelectItem key={t.slug} value={t.slug}>{t.title}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <Checkbox checked={replace} onCheckedChange={(v) => setReplace(v === true)} />
          Reemplazar las imágenes que ya existan en ese tema
        </label>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
        onClick={() => input.current?.click()}
        className={cn("grid cursor-pointer place-items-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors", drag ? "border-primary bg-primary/10" : "hover:border-primary/60")}
      >
        <Upload className="size-8 text-muted-foreground" />
        <div className="font-semibold">Arrastra aquí los archivos o haz clic para elegirlos</div>
        <div className="text-xs text-muted-foreground">SVG, PNG, JPG o WEBP. Puedes seleccionar todos los de la carpeta a la vez (Ctrl/Cmd + A).</div>
        <input ref={input} type="file" multiple accept="image/svg+xml,image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files && addFiles(e.target.files)} />
      </div>

      {rows.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Badge variant="secondary">{rows.length} archivos</Badge>
            {missing > 0 && <Badge variant="outline" className="border-destructive text-destructive">{missing} sin país</Badge>}
            {rows.some((r) => r.status === "done") && <Badge variant="success">{rows.filter((r) => r.status === "done").length} subidos</Badge>}
            <div className="ml-auto flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setRows([])} disabled={busy}>Limpiar</Button>
              <Button onClick={uploadAll} disabled={busy || pending.length === 0}>
                {busy ? <Loader2 className="animate-spin" /> : <Upload />} Subir {pending.length}
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Imagen</TableHead>
                  <TableHead>Archivo</TableHead>
                  <TableHead className="min-w-48">País</TableHead>
                  <TableHead className="min-w-40">Región</TableHead>
                  <TableHead className="min-w-40">Variante</TableHead>
                  <TableHead className="min-w-40">Título</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => {
                  const regions = REGION_NAMES[r.country];
                  const locked = r.status === "done" || busy;
                  return (
                    <TableRow key={r.id} className={cn(r.status === "done" && "opacity-60")}>
                      <TableCell>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.preview} alt="" className="h-12 w-16 rounded bg-secondary/40 object-contain" />
                      </TableCell>
                      <TableCell className="max-w-48">
                        <div className="truncate font-mono text-xs" title={r.file.name}>{r.file.name}</div>
                        {r.status === "done" && <span className="inline-flex items-center gap-1 text-xs text-success"><CheckCircle2 className="size-3" /> Subido</span>}
                        {r.status === "uploading" && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Loader2 className="size-3 animate-spin" /> Subiendo</span>}
                        {r.status === "error" && <span className="inline-flex items-center gap-1 text-xs text-destructive" title={r.error}><CircleAlert className="size-3" /> Error</span>}
                      </TableCell>
                      <TableCell>
                        <Select value={r.country || undefined} onValueChange={(v) => update(r.id, { country: v, region: NATIONAL })} disabled={locked}>
                          <SelectTrigger className={cn("w-full", !r.country && "border-destructive")}>
                            <SelectValue placeholder="Elegir país…">{r.country ? name(r.country) : undefined}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {sorted.map((c) => <SelectItem key={c.code} value={c.code}>{c.name_es}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        {regions ? (
                          <Select value={r.region} onValueChange={(v) => update(r.id, { region: v })} disabled={locked}>
                            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value={NATIONAL}>Todo el país</SelectItem>
                              {Object.entries(regions).sort((a, b) => a[1].localeCompare(b[1], "es")).map(([id, n]) => <SelectItem key={id} value={id}>{n}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <VariantSelect topic={topic} variants={catalog} value={r.variant} onChange={(v) => update(r.id, { variant: v })} onCreated={(v) => setCatalog((c) => [...c, v])} disabled={locked} />
                      </TableCell>
                      <TableCell>
                        <Input value={r.title} onChange={(e) => update(r.id, { title: e.target.value })} placeholder="Opcional" disabled={locked} />
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" onClick={() => setRows((x) => x.filter((y) => y.id !== r.id))} disabled={busy} aria-label="Quitar">
                          <Trash2 />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <p className="text-xs text-muted-foreground">
            Tip: la <b>variante</b> define el color en el mapa. Usa el mismo texto para las imágenes iguales (por ejemplo, &quot;5 franjas&quot;).{" "}
            <Link href={`/guia/tema/${topic}`} className="text-primary underline">Ver el tema</Link>
          </p>
        </>
      )}
    </div>
  );
}
