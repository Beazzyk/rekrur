# CLAUDE.md — Tyre Report Form

## Stack
- React 19 + Vite + TypeScript
- React Hook Form + Zod (forms & validation)
- Tailwind CSS v4
- Supabase (PostgreSQL + RLS)

## Architecture
- `src/components/` — UI components. `TireCard` is the key reusable unit (one per wheel).
- `src/lib/` — business logic: schema (Zod), validators, supabase client, submitReport.
- `src/types/` — shared TypeScript types and constants.
- `tests/` — unit tests for pure validator functions (Vitest).

## Security boundary
Supabase anon key is public (visible in client). Safety guaranteed by RLS policies:
- `reports` and `tires` tables: INSERT allowed for anon, SELECT/UPDATE/DELETE blocked.
- Never add SELECT policy for anon — this is intentional.

## Validation rules
- VIN: 17 chars, `/^[A-HJ-NPR-Z0-9]{17}$/`
- DOT: 4 digits WWYY, weeks 01–53, `/^([0-4]\d|5[0-3])(0\d|[1-9]\d)$/`
- Tyre size: `/^\d{3}\/\d{2} R\d{2}$/`
- Tread depth: warn < 3mm (yellow), danger < 1.6mm (red) — non-blocking

## After each change
1. `npm run typecheck` — no TS errors
2. `npm test` — all validators pass
3. `npm run build` — clean build
