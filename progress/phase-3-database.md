# Phase 3 · PostgreSQL + Prisma migrations

- **Status**: Completed
- **Target Release**: v0.3
- **Depends On**: Phase 1 (schema-first Prisma `schema.prisma`, mock DB fallback in `lib/db`)

## Goals

1. Promote Prisma from schema-only to a real persistence layer.
2. Remove the in-memory mock fallback in production; keep it available for local
   development when `DATABASE_URL` is empty.
3. Add full-text search and indexed sort paths for the list page.

## User Stories

- **As an operator**, I want invoices I create on my laptop to still be there
  when I log in from my phone.
- **As an operator**, I want to search across invoice numbers, client names and
  notes without waiting.

## Technical Plan

- Provision a Postgres instance (Vercel Postgres / Neon / Supabase — decision
  documented in a follow-up ADR).
- Run the initial migration `prisma migrate dev --name init`.
- Implement the Prisma code path inside `lib/db/index.ts` and swap all
  `db.mock.*` usages in `app/api/...` to `db.prisma`.
- Add cursor-based pagination to `listInvoicesQuerySchema` and the route.
- Introduce `pgvector` extension scaffolding (used by Phase 7 AI), but not yet
  enabled.

## Affected Modules

- `lib/db/index.ts`, `lib/db/mock.ts` (dev-only)
- `app/api/invoices/route.ts`
- `app/api/invoices/[id]/route.ts`
- `prisma/migrations/` (new)
- `.env.example` — uncomment `DATABASE_URL`.

## Acceptance Criteria

- `npm run prisma:migrate` succeeds on a fresh database.
- `GET /api/invoices?q=aurora` returns results in < 120 ms on a seeded
  10,000-row table.
- The mock fallback is disabled automatically when `NODE_ENV=production` —
  missing `DATABASE_URL` aborts boot with a clear error message.

## Risks & Mitigations

- **Vercel cold-start latency** — Prisma connections can spike. Mitigation:
  evaluate Prisma Accelerate or `@vercel/postgres` pooled driver.
- **Migration drift** — Phase 5 (LHDN) will add fields. Mitigation: name every
  migration clearly and commit generated SQL for review.
