"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function RequestForm() {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  return (
    <form
      className="flex w-full flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        const { error } = await supabase.from("guide_members").insert({ user_id: user!.id, note: note.trim() || null });
        setLoading(false);
        if (error) toast.error("No se pudo enviar la solicitud.");
        else {
          toast.success("Solicitud enviada");
          router.refresh();
        }
      }}
    >
      <Textarea value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={500}
        rows={3}
        placeholder="¿Quién eres? (opcional)"
        />
      <Button size="lg" disabled={loading}>Solicitar acceso</Button>
    </form>
  );
}
