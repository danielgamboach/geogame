import type { Top, TopItem } from "@/data/types";

/** minúsculas, sin tildes, sin signos ni artículos iniciales. */
export function normalize(input: string) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/^(the|el|la|los|las|isla de|isla|rio|monte|mount|mt|lago|lake|oceano|ocean|republica de|republic of) /, "")
    .trim();
}

export type AnswerIndex = Map<string, string>;

/** Mapa normalizado -> id del item, con todos los idiomas y alias. */
export function buildIndex(top: Top): AnswerIndex {
  const index: AnswerIndex = new Map();
  for (const item of top.items) {
    for (const v of answersFor(item)) {
      const key = normalize(v);
      if (key && !index.has(key)) index.set(key, item.id);
    }
  }
  return index;
}

function answersFor(item: TopItem) {
  return [item.name.es, item.name.en, ...(item.aliases ?? [])];
}

export function matchAnswer(index: AnswerIndex, raw: string): string | undefined {
  return index.get(normalize(raw));
}
