"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ImagePlus, Loader2, Send, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string };

/** Chat flotante de IA para editar la guía con lenguaje natural (solo admin). */
export function GuideChat() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages, busy]);

  async function send() {
    const prompt = text.trim();
    if ((!prompt && !file) || busy) return;
    setBusy(true);
    let content = prompt;
    if (file) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
      const path = `chat/${Date.now()}.${ext}`;
      const { error } = await createClient().storage.from("guide").upload(path, file, { contentType: file.type || undefined });
      if (error) {
        setBusy(false);
        return toast.error("No se pudo subir la imagen: " + error.message);
      }
      content += `\n[Imagen subida: image_path="${path}" (${file.name})]`;
    }
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setText("");
    setFile(null);
    try {
      const res = await fetch("/api/guide-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, page: pathname + location.search }),
      });
      const data = await res.json();
      setMessages([...next, { role: "assistant", content: data.reply ?? data.error ?? "Error" }]);
      if (data.changed) router.refresh();
    } catch {
      setMessages([...next, { role: "assistant", content: "No me pude conectar. Intenta de nuevo." }]);
    }
    setBusy(false);
  }

  return (
    <>
      {!open && (
        <Button size="icon" className="fixed right-4 bottom-4 z-40 size-12 rounded-full shadow-lg" onClick={() => setOpen(true)} aria-label="Asistente IA">
          <Sparkles className="size-5" />
        </Button>
      )}
      {open && (
        <div className="fixed right-4 bottom-4 z-40 flex h-[min(560px,80dvh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl">
          <div className="flex items-center gap-2 border-b px-4 py-3">
            <Sparkles className="size-4 text-primary" />
            <span className="flex-1 text-sm font-bold">Asistente de la guía</span>
            <Button variant="ghost" size="icon" className="size-7" onClick={() => setOpen(false)} aria-label="Cerrar">
              <X className="size-4" />
            </Button>
          </div>
          <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-3 text-sm">
            {messages.length === 0 && (
              <p className="text-muted-foreground">
                Pídeme cambios en la guía. Por ejemplo: “Agrega a Rusia que los postes son de concreto cuadrados” o “Cambia la variante de bolardos de Chile a Rojo y blanco”. Puedes adjuntar una imagen.
              </p>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[85%] rounded-xl px-3 py-2 whitespace-pre-wrap",
                  m.role === "user" ? "self-end bg-primary text-primary-foreground" : "self-start bg-secondary"
                )}
              >
                {m.content.replace(/\n\[Imagen subida: image_path="[^"]+" \(([^)]+)\)\]/, "\n📎 $1")}
              </div>
            ))}
            {busy && <Loader2 className="size-4 animate-spin self-start text-muted-foreground" />}
            <div ref={endRef} />
          </div>
          <form
            className="flex flex-col gap-2 border-t p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            {file && (
              <span className="inline-flex items-center gap-1 self-start rounded-md bg-secondary px-2 py-1 text-xs">
                📎 {file.name}
                <button type="button" onClick={() => setFile(null)} aria-label="Quitar"><X className="size-3" /></button>
              </span>
            )}
            <div className="flex items-end gap-2">
              <label className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-md border hover:border-primary" aria-label="Adjuntar imagen">
                <ImagePlus className="size-4" />
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              </label>
              <Textarea
                rows={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                placeholder="Escribe un cambio…"
                className="max-h-32 min-h-9 resize-none"
              />
              <Button size="icon" className="size-9 shrink-0" disabled={busy || (!text.trim() && !file)} aria-label="Enviar">
                <Send className="size-4" />
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
