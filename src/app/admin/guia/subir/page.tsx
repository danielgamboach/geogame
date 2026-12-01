import { requireAdmin } from "@/lib/admin";
import { BulkUpload } from "./bulk-upload";

export const dynamic = "force-dynamic";

export default async function BulkUploadPage() {
  const { supabase } = await requireAdmin();
  const [{ data: countries }, { data: topics }] = await Promise.all([
    supabase.from("guide_countries").select("code, name_es, name_en, coverage").order("name_es"),
    supabase.from("guide_topics").select("slug, title").order("sort"),
  ]);
  const { data: variants } = await supabase.from("guide_variants").select("*").order("sort");
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Subir imágenes a la guía</h1>
        <p className="text-sm text-muted-foreground">
          Arrastra todos los archivos de una carpeta. El país se adivina por el nombre del archivo
          (por ejemplo <code className="font-mono">alemania.png</code>, <code className="font-mono">germany-5.svg</code> o <code className="font-mono">DE.png</code>). Revisa la tabla y sube todo.
        </p>
      </div>
      <BulkUpload countries={countries ?? []} topics={topics ?? []} variants={variants ?? []} />
    </div>
  );
}
