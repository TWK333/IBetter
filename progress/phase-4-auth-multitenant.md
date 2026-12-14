# Phase 4 · Auth & multi-tenant

- **Status**: Planned
- **Target Release**: v0.4
- **Depends On**: Phase 3 (real database), Phase 1 (API routes)

## Goals

1. Introduce authentication (Email Magic Link + Google OAuth) via NextAuth.js.
2. Model organisations, memberships and roles (Owner / Editor / Viewer).
3. Enforce row-level authorisation on every API route.

## User Stories

- **As a sole proprietor**, I want my invoices to live under my own account.
- **As an accountant**, I want to invite my assistant as `Editor` so they can
  issue invoices without touching settings.
- **As an auditor**, I want a read-only view of an organisation's invoice
  history.

## Technical Plan

- Add NextAuth with `@auth/prisma-adapter`.
- Extend `schema.prisma` with `User`, `Organization`, `Membership`, `Role`.
- Wrap all `app/api/...` handlers in an `auth()` helper that yields the current
  `session.user.organizationId` and enforces role checks.
- Relate `Invoice.organizationId` and add a database constraint.
- Update `TopNav` with sign-in / sign-out, org switcher, member avatar.

## Affected Modules

- `app/(auth)/*` (new route group)
- `lib/auth/` (new)
- `prisma/schema.prisma`
- Every `app/api/**/route.ts`
- `components/TopNav`

## Acceptance Criteria

- Unauthenticated access to any `/api/invoices*` endpoint returns **401**.
- A user with role `Viewer` attempting `POST /api/invoices` receives **403**.
- Sign-in + first invoice creation happens in under 60 seconds end-to-end.

## Risks & Mitigations

- **Magic-link email deliverability** — Mitigation: use Resend in production,
  local inbox (e.g. maildev) in dev.
- **Session leakage across orgs** — Mitigation: every Prisma query must
  include `organizationId`; enforce via a thin helper wrapper with unit tests.
