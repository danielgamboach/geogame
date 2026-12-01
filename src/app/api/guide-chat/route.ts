import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { getGuideAccess } from "@/lib/guide-server";
import { COVERAGE, DRIVING, GENS, TOPIC_PROPS } from "@/lib/guide";

export const maxDuration = 120;

type Supabase = Awaited<ReturnType<typeof getGuideAccess>>["supabase"];

const SYSTEM = `Eres el asistente de edición de la guía privada de GeoGuessr de GeoGame. Hablas español, breve y directo.
El admin te pide cambios en lenguaje natural ("agrega a Rusia que los bolardos tienen...", "cambia la variante de...") y tú los aplicas con las herramientas.

Datos:
- Países (guide_countries): code ISO-2, name_es, coverage (${Object.keys(COVERAGE).join("|")}), driving_side (${Object.keys(DRIVING).join("|")}), camera_gens (${Object.keys(GENS).join(", ")}), tld, languages[], alphabet[], confusables[] (códigos ISO-2), notes.
- Pistas (guide_clues): una por país y tema (topic_slug), con variant (código de color del catálogo del tema), title, body (descripción en español), image_url, source_url, region (opcional, para países con regiones), props (propiedades extra por tema: ${Object.entries(TOPIC_PROPS).map(([t, ps]) => `${t}: ` + ps.map((p) => `${p.key} (${Object.keys(p.options).join("|")})`).join(", ")).join("; ")}). Al editar props envía el objeto completo.

Reglas:
- Antes de editar, ubica lo existente (get_country / list_clues). Si ya hay una pista del mismo tema y variante, actualízala en vez de duplicar.
- Usa una variante existente del catálogo del tema (list_variants). Si ninguna encaja, usa la más cercana o "Otro diseño" y dilo.
- Si el mensaje trae una imagen subida (image_path), asígnala a la pista que corresponda.
- Si la página actual es de un país o tema, asume ese contexto cuando el usuario no lo diga.
- Borrar solo si te lo piden explícitamente.
- Al terminar, resume en una o dos líneas qué cambiaste. No uses guiones largos.`;

const obj = (properties: Record<string, unknown>, required: string[] = []) => ({
  type: "object" as const,
  properties,
  required,
  additionalProperties: false,
});
const str = (description: string) => ({ type: "string", description });
const strNull = (description: string) => ({ type: ["string", "null"], description });

const TOOLS: Anthropic.Beta.BetaTool[] = [
  { name: "find_countries", description: "Busca países por nombre (español o inglés) o código.", input_schema: obj({ query: str("Texto a buscar") }, ["query"]) },
  { name: "get_country", description: "Ficha completa de un país.", input_schema: obj({ code: str("ISO-2") }, ["code"]) },
  {
    name: "update_country",
    description: "Actualiza campos de la ficha de un país. Solo envía los campos a cambiar.",
    input_schema: obj(
      {
        code: str("ISO-2"),
        fields: obj({
          coverage: { type: "string", enum: Object.keys(COVERAGE) },
          driving_side: { type: "string", enum: Object.keys(DRIVING) },
          camera_gens: { type: "array", items: { type: "string", enum: Object.keys(GENS) } },
          tld: { type: "string" },
          languages: { type: "array", items: { type: "string" } },
          alphabet: { type: "array", items: { type: "string" } },
          confusables: { type: "array", items: { type: "string" } },
          notes: { type: ["string", "null"] },
        }),
      },
      ["code", "fields"]
    ),
  },
  { name: "list_topics", description: "Lista los temas (slug y título).", input_schema: obj({}) },
  { name: "list_variants", description: "Catálogo de variantes (códigos de color) de un tema.", input_schema: obj({ topic: str("topic_slug") }, ["topic"]) },
  {
    name: "list_clues",
    description: "Pistas existentes de un país, opcionalmente de un tema.",
    input_schema: obj({ code: str("ISO-2"), topic: str("topic_slug opcional") }, ["code"]),
  },
  {
    name: "add_clue",
    description: "Crea una pista nueva.",
    input_schema: obj(
      {
        code: str("ISO-2"),
        topic: str("topic_slug"),
        variant: strNull("Etiqueta de variante del catálogo"),
        title: strNull("Título corto opcional"),
        body: strNull("Descripción en español"),
        region: strNull("Id de región, solo si aplica"),
        source_url: strNull("URL de la fuente"),
        image_path: strNull("Ruta de una imagen subida en el chat"),
        props: { type: "object", additionalProperties: { type: "string" }, description: "Propiedades extra del tema (ver sistema)" },
      },
      ["code", "topic"]
    ),
  },
  {
    name: "update_clue",
    description: "Edita una pista existente. Solo envía los campos a cambiar.",
    input_schema: obj(
      {
        id: { type: "integer" },
        variant: strNull("Etiqueta de variante"),
        title: strNull("Título"),
        body: strNull("Descripción"),
        region: strNull("Región"),
        source_url: strNull("Fuente"),
        image_path: strNull("Ruta de imagen subida en el chat"),
        props: { type: "object", additionalProperties: { type: "string" }, description: "Propiedades extra del tema (ver sistema)" },
      },
      ["id"]
    ),
  },
  { name: "delete_clue", description: "Borra una pista. Solo si el usuario lo pidió.", input_schema: obj({ id: { type: "integer" } }, ["id"]) },
];

const CLUE_COLS = "id, topic_slug, country_code, region, variant, title, body, image_url, source_url, props";

async function run(supabase: Supabase, name: string, input: Record<string, unknown>): Promise<unknown> {
  const up = (s: unknown) => String(s ?? "").trim().toUpperCase();
  switch (name) {
    case "find_countries": {
      const q = String(input.query ?? "").trim();
      const { data } = await supabase
        .from("guide_countries")
        .select("code, name_es, name_en")
        .or(`name_es.ilike.%${q}%,name_en.ilike.%${q}%,code.eq.${q.toUpperCase().slice(0, 2)}`)
        .limit(10);
      return data;
    }
    case "get_country": {
      const { data } = await supabase.from("guide_countries").select("*").eq("code", up(input.code)).maybeSingle();
      return data ?? { error: "No existe ese país" };
    }
    case "update_country": {
      const { error } = await supabase.from("guide_countries").update(input.fields as object).eq("code", up(input.code));
      return error ? { error: error.message } : { ok: true };
    }
    case "list_topics": {
      const { data } = await supabase.from("guide_topics").select("slug, title").order("sort");
      return data;
    }
    case "list_variants": {
      const { data } = await supabase.from("guide_variants").select("label").eq("topic_slug", input.topic).order("sort");
      return data?.map((v) => v.label);
    }
    case "list_clues": {
      let q = supabase.from("guide_clues").select(CLUE_COLS).eq("country_code", up(input.code));
      if (input.topic) q = q.eq("topic_slug", input.topic);
      const { data } = await q;
      return data;
    }
    case "add_clue": {
      const { data, error } = await supabase
        .from("guide_clues")
        .insert({
          country_code: up(input.code),
          topic_slug: input.topic,
          variant: input.variant ?? null,
          title: input.title ?? null,
          body: input.body ?? null,
          region: input.region ?? null,
          source_url: input.source_url ?? null,
          image_url: input.image_path ? `storage:${input.image_path}` : null,
          props: input.props ?? {},
        })
        .select("id")
        .single();
      return error ? { error: error.message } : { ok: true, id: data.id };
    }
    case "update_clue": {
      const { id, image_path, ...rest } = input;
      const patch: Record<string, unknown> = { ...rest };
      if (image_path) patch.image_url = `storage:${image_path}`;
      const { error } = await supabase.from("guide_clues").update(patch).eq("id", id);
      return error ? { error: error.message } : { ok: true };
    }
    case "delete_clue": {
      const { error } = await supabase.from("guide_clues").delete().eq("id", input.id);
      return error ? { error: error.message } : { ok: true };
    }
  }
  return { error: `Herramienta desconocida: ${name}` };
}

export async function POST(req: Request) {
  const { supabase, access } = await getGuideAccess();
  if (access !== "admin") return NextResponse.json({ error: "Solo admin" }, { status: 403 });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: "Falta ANTHROPIC_API_KEY en el servidor" }, { status: 500 });

  const body = (await req.json()) as { messages: { role: "user" | "assistant"; content: string }[]; page: string };
  const client = new Anthropic();
  const messages: Anthropic.Beta.BetaMessageParam[] = body.messages.slice(-20).map((m) => ({ role: m.role, content: m.content }));
  messages.push({ role: "system" as never, content: `Página actual: ${body.page}` } as never);
  let changed = false;

  for (let i = 0; i < 12; i++) {
    let response: Anthropic.Beta.BetaMessage;
    try {
      response = await client.beta.messages.create({
        model: "claude-opus-5-5",
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low" },
        system: SYSTEM,
        tools: TOOLS,
        messages,
      } as Anthropic.Beta.MessageCreateParamsNonStreaming);
    } catch (e) {
      const msg = e instanceof Anthropic.APIError ? `Error de la IA (${e.status}): ${e.message}` : "Error de la IA";
      return NextResponse.json({ error: msg }, { status: 502 });
    }
    if (response.stop_reason === "refusal") return NextResponse.json({ reply: "No pude procesar ese pedido.", changed });
    messages.push({ role: "assistant", content: response.content });

    const calls = response.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === "tool_use");
    if (response.stop_reason !== "tool_use" || calls.length === 0) {
      const reply = response.content.filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text").map((b) => b.text).join("\n");
      return NextResponse.json({ reply: reply || "Listo.", changed });
    }
    const results = await Promise.all(
      calls.map(async (c) => {
        const out = await run(supabase, c.name, (c.input ?? {}) as Record<string, unknown>);
        if (["update_country", "add_clue", "update_clue", "delete_clue"].includes(c.name)) changed = true;
        return { type: "tool_result" as const, tool_use_id: c.id, content: JSON.stringify(out ?? null), is_error: !!(out as { error?: string })?.error };
      })
    );
    messages.push({ role: "user", content: results });
  }
  return NextResponse.json({ reply: "Me detuve: el pedido necesitó demasiados pasos.", changed });
}
