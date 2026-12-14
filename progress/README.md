# IBetter · Roadmap

> Single source of truth for everything that is **not** part of Phase 1 MVP.
> Each phase has its own document with goals, user stories, technical notes and
> acceptance criteria. Work should only move to `In Progress` once Phase 1 has
> been shipped and the prerequisite phase is `Done`.

## Phase 1 · MVP (current, in-repo)

Scaffolding, Dashboard, Invoices list, InvoiceGenerator (conversation + form),
live preview and PDF export — with the in-memory mock DB. See `../README.md`
for start-up instructions.

## Upcoming phases

| Phase | Doc                                               | Status   | Headline                                  |
| ----- | ------------------------------------------------- | -------- | ----------------------------------------- |
| 2     | [phase-2-export-formats.md](./phase-2-export-formats.md) | Planned  | Word / Excel exporters, batch exports     |
| 3     | [phase-3-database.md](./phase-3-database.md)     | Planned  | PostgreSQL + Prisma migrations            |
| 4     | [phase-4-auth-multitenant.md](./phase-4-auth-multitenant.md) | Planned  | NextAuth, organisations, RBAC             |
| 5     | [phase-5-lhdn-einvoice.md](./phase-5-lhdn-einvoice.md) | Planned  | Malaysia LHDN e-Invoice compliance        |
| 6     | [phase-6-mobile-responsive.md](./phase-6-mobile-responsive.md) | Planned  | Tablet & mobile adaptation                |
| 7     | [phase-7-ai-enhancements.md](./phase-7-ai-enhancements.md) | Planned  | AI-assisted entry, OCR, natural language  |
| 8     | [phase-8-analytics-dashboard.md](./phase-8-analytics-dashboard.md) | Planned  | Analytics dashboard, reports, ageing      |
| —     | [backlog.md](./backlog.md)                       | Ideas    | Unranked ideas collected from users & PM  |

## Status legend

- **Planned** · Written up, not yet scheduled for a sprint.
- **In Progress** · Actively being built.
- **Done** · Merged & deployed to production. Close-out notes in the same doc.

## Document conventions

Each phase document MUST contain:

```md
# Phase N · Title
- **Status**: Planned | In Progress | Done
- **Target Release**: vX.Y
- **Depends On**: Phase N-1 (specific artefacts)

## Goals
## User Stories
## Technical Plan
## Affected Modules
## Acceptance Criteria
## Risks & Mitigations
```

When a phase is promoted to `In Progress`, mirror the relevant TODOs into
`todo_write` or the team's ticketing system; this folder stays high-level.
