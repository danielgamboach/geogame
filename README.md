# GeoGame

Trivia geográfica diaria (ES/EN). Next.js 15 + Tailwind v4 + shadcn/ui + Supabase, desplegado en Vercel.

## Modos
- **Reto diario** (`/play/daily`): mismo top para todos, cambia a las 00:00 UTC.
- **Reto semanal** (`/play/weekly`): tops difíciles, cambia cada lunes.
- **Práctica** (`/practice`): cualquier top del catálogo.
- **Archivo** (`/archive`): retos pasados.

## Agregar un top
Agrega un objeto en `src/data/tops.ts` (los países salen de `src/data/countries.ts`).
`difficulty: 3` lo manda al pool semanal; 1 y 2 al diario. Siempre cita la fuente.

## Arquitectura
- Catálogo en código (rápido, versionado). Supabase guarda `challenges` (programación),
  `plays` (partidas) y `profiles`. La función `ensure_challenge` crea el reto del periodo
  eligiendo el top usado hace más tiempo, así el archivo nunca cambia.
- Invitados juegan sin cuenta (progreso en localStorage). Con sesión (magic link) se
  guarda en la base y entran al ranking (solo cuenta el primer intento de cada reto).
- Muro de pago: `src/lib/access.ts` define qué plan necesita cada función y
  `profiles.plan` (`free` | `plus`). Hoy todo es gratis.

## Desarrollo
```bash
npm install
npm run dev
```
Variables en `.env.example`. Migraciones en `supabase/migrations`.
