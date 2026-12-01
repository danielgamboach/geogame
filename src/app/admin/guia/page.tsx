import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { RequestRow } from "./request-row";

export const dynamic = "force-dynamic";

export default async function GuideRequests() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("guide_members")
    .select("user_id, status, note, requested_at, decided_at, profiles!guide_members_user_id_fkey(username)")
    .order("requested_at", { ascending: false });
  const rows = (data ?? []) as unknown as Array<{
    user_id: string; status: "pending" | "approved" | "rejected"; note: string | null; requested_at: string; profiles: { username: string | null } | null;
  }>;
  const pending = rows.filter((r) => r.status === "pending");
  const decided = rows.filter((r) => r.status !== "pending");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 pt-2">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Admin</Link>
      <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Accesos a la guía</h1>
      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-bold tracking-wider text-muted-foreground uppercase">Pendientes ({pending.length})</h2>
        {pending.length === 0 && <p className="text-sm text-muted-foreground">No hay solicitudes pendientes.</p>}
        {pending.map((r) => <RequestRow key={r.user_id} row={{ ...r, username: r.profiles?.username ?? null }} />)}
      </section>
      {decided.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-bold tracking-wider text-muted-foreground uppercase">Decididas</h2>
          {decided.map((r) => <RequestRow key={r.user_id} row={{ ...r, username: r.profiles?.username ?? null }} />)}
        </section>
      )}
    </div>
  );
}
