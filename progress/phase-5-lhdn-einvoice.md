# Phase 5 · LHDN e-Invoice compliance

- **Status**: Planned
- **Target Release**: v0.5
- **Depends On**: Phase 3 (DB), Phase 4 (auth)

## Goals

1. Submit invoices to the Malaysia Inland Revenue Board (LHDN) MyInvois API.
2. Persist LHDN status + UUID on each invoice (fields already reserved in
   `prisma/schema.prisma`: `lhdnUuid`, `lhdnSubmittedAt`, `lhdnStatus`).
3. Render the official QR code on the PDF output.

## User Stories

- **As a Malaysian business**, I need to comply with the LHDN e-Invoice
  mandate without leaving IBetter.
- **As a finance lead**, I want an auditable status timeline (Draft →
  Validated → Submitted → Approved / Rejected) for every invoice.

## Technical Plan

- Implement a `lib/lhdn/` module with sandbox + production endpoints,
  signed request helpers and retry logic.
- Extend the Zod validators to require `ClassificationCode` and tax-exemption
  reasons where applicable.
- Add `POST /api/invoices/[id]/lhdn:submit` and a background poller (Vercel
  cron) that updates `lhdnStatus` for `Submitted` invoices.
- Render the returned QR code as a `<qrcode>` in `InvoiceDocument.tsx`.

## Affected Modules

- `prisma/schema.prisma` (enum for LHDN status)
- `lib/lhdn/` (new)
- `lib/validators/invoice.ts`
- `lib/exporters/pdf/InvoiceDocument.tsx`
- `app/api/invoices/[id]/lhdn/route.ts` (new)
- `app/invoice/generator/components/ExportToolbar` — add "Submit to LHDN".

## Acceptance Criteria

- Submission round-trips against the LHDN sandbox in < 4 seconds.
- QR codes scanned from the PDF resolve to the LHDN verification portal.
- Retries with exponential back-off for transient failures (5xx, timeout).

## Risks & Mitigations

- **LHDN schema drift** — Mitigation: keep the Zod schema in its own file so
  the diff stays reviewable; pin the MyInvois OpenAPI version.
- **Certificate handling** — Signing private key must never hit logs. Use
  Vercel encrypted environment variables and `lib/logger.ts` redaction.
