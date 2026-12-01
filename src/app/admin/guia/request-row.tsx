"use client";

import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type Row = { user_id: string; status: "pending" | "approved" | "rejected"; note: string | null; requested_at: string; username: string | null };

export function RequestRow({ row }: { row: Row }) {
  const router = useRouter();
  async function decide(status: "approved" | "rejected") {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("guide_members")
      .update({ status, decided_at: new Date().toISOString(), decided_by: user!.id })
      .eq("user_id", row.user_id);
    if (error) toast.error(error.message);
    else {
      toast.success(status === "approved" ? "Acceso aprobado" : "Solicitud rechazada");
      router.refresh();
    }
  }
  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-3 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 font-semibold">
          {row.username ?? `Usuario ${row.user_id.slice(0, 8)}`}
          {row.status !== "pending" && <Badge variant={row.status === "approved" ? "success" : "secondary"}>{row.status === "approved" ? "Aprobado" : "Rechazado"}</Badge>}
        </div>
        {row.note && <p className="text-sm text-muted-foreground">“{row.note}”</p>}
        <p className="text-xs text-muted-foreground">{new Date(row.requested_at).toLocaleString("es-CR")}</p>
      </div>
      <div className="flex gap-2">
        {row.status !== "approved" && <Button size="sm" onClick={() => decide("approved")}><Check /> Aprobar</Button>}
        {row.status !== "rejected" && <Button size="sm" variant="secondary" onClick={() => decide("rejected")}><X /> {row.status === "approved" ? "Revocar" : "Rechazar"}</Button>}
      </div>
    </div>
  );
}
