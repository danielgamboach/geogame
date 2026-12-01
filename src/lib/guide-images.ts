import type { SupabaseClient } from "@supabase/supabase-js";
import type { GuideClue } from "./guide";

/** Las imágenes subidas se guardan como "storage:<ruta>" en el bucket privado; aquí se firman por 1 hora. */
export async function withSignedImages(supabase: SupabaseClient, clues: GuideClue[]) {
  const paths = clues.map((c) => c.image_url).filter((u): u is string => !!u?.startsWith("storage:")).map((u) => u.slice(8));
  if (paths.length === 0) return clues;
  const { data } = await supabase.storage.from("guide").createSignedUrls(paths, 3600);
  const signed = new Map((data ?? []).map((d) => [d.path, d.signedUrl]));
  return clues.map((c) => (c.image_url?.startsWith("storage:") ? { ...c, image_url: signed.get(c.image_url.slice(8)) ?? null } : c));
}
