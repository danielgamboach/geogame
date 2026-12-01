export type Locale = "es" | "en";
export type Localized = Record<Locale, string>;

export type TopItem = {
  /** Identificador estable (código ISO para países, slug para otros). */
  id: string;
  name: Localized;
  /** Respuestas extra aceptadas, en cualquier idioma. */
  aliases?: string[];
  /** Valor que justifica el ranking (ej. 17098246). */
  value?: number;
  /** Emoji opcional (bandera). */
  emoji?: string;
};

export type Top = {
  slug: string;
  title: Localized;
  /** Texto corto que se muestra en la tarjeta. */
  description: Localized;
  /** ranked: el orden importa y se muestra; set: sin orden. */
  kind: "ranked" | "set";
  /** 1 fácil, 2 medio, 3 difícil. Los de 3 alimentan el reto semanal. */
  difficulty: 1 | 2 | 3;
  category: "countries" | "nature" | "regions";
  unit?: Localized;
  timeLimitSec: number;
  source: { name: string; url: string; retrievedAt: string };
  items: TopItem[];
};
