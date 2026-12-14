# Phase 8 · Analytics dashboard

- **Status**: Done
- **Target Release**: v0.8
- **Depends On**: Phase 3 (DB), Phase 4 (auth)

## Goals

1. Replace the placeholder Dashboard hero stats with real, queryable charts.
2. Deliver AR ageing, client TOP-10, cash-flow forecast and monthly summaries.
3. Export the monthly financial report as a PDF.

## User Stories

- **As a founder**, I want to see last-12-months revenue on one screen before a
  board meeting.
- **As a finance lead**, I need an ageing report (0-30, 31-60, 61-90, 90+) for
  overdue invoices.

## Technical Plan

- Introduce `recharts` for the chart primitives.
- Server-compute aggregates via SQL and cache for 60 seconds.
- Add `/api/analytics/monthly` and `/api/analytics/ageing` endpoints.
- Create a Dashboard "Analytics" tab with sticky quick actions.
- Reuse `@react-pdf/renderer` to emit a monthly report PDF.

## Affected Modules

- `app/page.tsx` → split into `app/(dashboard)/page.tsx` + analytics tab.
- `app/api/analytics/**`
- `lib/analytics-metrics/` (new) — pure functions for computing ageing buckets
  and moving averages. Do NOT reuse `lib/analytics/` (that one is for
  page-view tracking).

## Acceptance Criteria

- Monthly chart renders in < 300 ms for an organisation with 10k invoices.
- Ageing buckets match an auditor-supplied reference spreadsheet byte-for-byte.

## Risks & Mitigations

- **Expensive aggregates** — Mitigation: materialised views refreshed by a
  Vercel cron every 15 minutes.
- **Privacy** — Mitigation: do not persist metric results per user; keep
  aggregates keyed on `organizationId`.
