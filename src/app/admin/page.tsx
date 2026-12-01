import Link from "next/link";
import { ExternalLink, Play } from "lucide-react";
import { DAILY_POOL, TOPS, WEEKLY_POOL } from "@/data/tops";
import { getDict } from "@/lib/i18n/server";
import { requireAdmin } from "@/lib/admin";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { supabase } = await requireAdmin();
  const { locale, t } = await getDict();
  const [{ data: challenges }, { count: players }, { count: plays }] = await Promise.all([
    supabase.from("challenges").select("mode, starts_on, top_slug").order("starts_on", { ascending: false }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("plays").select("*", { count: "exact", head: true }),
  ]);
  const { count: pendingCount } = await supabase.from("guide_members").select("*", { count: "exact", head: true }).eq("status", "pending");
  const usage = new Map<string, { n: number; last: string }>();
  for (const c of challenges ?? []) {
    const u = usage.get(c.top_slug) ?? { n: 0, last: "" };
    u.n++;
    if (c.starts_on > u.last) u.last = c.starts_on;
    usage.set(c.top_slug, u);
  }
  const today = (challenges ?? []).filter((c) => c.mode === "daily")[0];
  const week = (challenges ?? []).filter((c) => c.mode === "weekly")[0];

  return (
    <div className="flex flex-col gap-6 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-black tracking-tight">Admin</h1>
        <div className="flex flex-wrap gap-2">
        <Link href="/admin/guia/subir" className="rounded-full border bg-card px-3 py-1.5 text-sm font-semibold hover:border-primary">
          Subir imágenes a la guía
        </Link>
        <Link href="/admin/guia" className="rounded-full border bg-card px-3 py-1.5 text-sm font-semibold hover:border-primary">
          Accesos a la guía{pendingCount ? ` (${pendingCount})` : ""}
        </Link>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Tops" value={TOPS.length} />
        <Stat label={`${t.daily} / ${t.weekly}`} value={`${DAILY_POOL.length} / ${WEEKLY_POOL.length}`} />
        <Stat label="Jugadores" value={players ?? 0} />
        <Stat label="Partidas" value={plays ?? 0} />
      </div>
      <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
        {today && <span>{t.daily}: <b className="text-foreground">{today.top_slug}</b> ({today.starts_on})</span>}
        {week && <span>· {t.weekly}: <b className="text-foreground">{week.top_slug}</b> ({week.starts_on})</span>}
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-secondary/60 text-left text-xs tracking-wider text-muted-foreground uppercase">
            <tr>
              <th className="px-3 py-2">Top</th>
              <th className="px-3 py-2">Tipo</th>
              <th className="px-3 py-2">Dificultad</th>
              <th className="px-3 py-2 text-right">Respuestas</th>
              <th className="px-3 py-2 text-right">Tiempo</th>
              <th className="px-3 py-2">Pool</th>
              <th className="px-3 py-2 text-right">Usado</th>
              <th className="px-3 py-2">Última vez</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {TOPS.map((top) => {
              const u = usage.get(top.slug);
              return (
                <tr key={top.slug} className="border-t align-top hover:bg-secondary/30">
                  <td className="px-3 py-2">
                    <div className="font-semibold">{top.title[locale]}</div>
                    <div className="font-mono text-xs text-muted-foreground">{top.slug}</div>
                  </td>
                  <td className="px-3 py-2">{top.kind === "ranked" ? t.ranked : t.set}</td>
                  <td className="px-3 py-2">
                    <Badge variant={top.difficulty === 3 ? "gold" : top.difficulty === 2 ? "default" : "success"}>{t.difficulty[top.difficulty]}</Badge>
                  </td>
                  <td className="px-3 py-2 text-right font-mono">{top.items.length}</td>
                  <td className="px-3 py-2 text-right font-mono">{top.timeLimitSec}s</td>
                  <td className="px-3 py-2">{top.difficulty === 3 ? t.weekly : t.daily}</td>
                  <td className="px-3 py-2 text-right font-mono">{u?.n ?? 0}</td>
                  <td className="px-3 py-2 font-mono text-xs">{u?.last || "—"}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Link href={`/admin/play/${top.slug}`} className="text-primary" title="Jugar"><Play className="size-4" /></Link>
                      <a href={top.source.url} target="_blank" rel="noreferrer" className="text-muted-foreground" title={top.source.name}><ExternalLink className="size-4" /></a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <div className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</div>
      <div className="font-mono text-2xl font-black">{value}</div>
    </div>
  );
}
