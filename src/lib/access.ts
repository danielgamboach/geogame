/**
 * Control de acceso por funciones. Hoy todo es gratis; para activar el muro
 * de pago basta con cambiar `requires` de una función a "plus".
 */
export type Plan = "anon" | "free" | "plus";
export type Feature = "daily" | "weekly" | "practice" | "archive" | "leaderboard" | "save_progress";

const RULES: Record<Feature, { requires: Plan }> = {
  daily: { requires: "anon" },
  weekly: { requires: "anon" },
  practice: { requires: "anon" },
  archive: { requires: "anon" }, // candidato a "plus"
  leaderboard: { requires: "free" },
  save_progress: { requires: "free" },
};

const RANK: Record<Plan, number> = { anon: 0, free: 1, plus: 2 };

export function canAccess(feature: Feature, plan: Plan) {
  return RANK[plan] >= RANK[RULES[feature].requires];
}

export function requiredPlan(feature: Feature) {
  return RULES[feature].requires;
}
