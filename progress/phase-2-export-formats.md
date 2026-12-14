# Phase 2 · Export formats (Word & Excel)

- **Status**: Completed
- **Target Release**: v0.2
- **Depends On**: Phase 1 MVP (`@react-pdf/renderer` exporter, strategy registry in `lib/exporters/`)

## Goals

1. Ship `.docx` and `.xlsx` exports at parity with the current PDF output.
2. Keep the user experience in `ExportToolbar` identical — only flip the
   `available: true` flag per format.
3. Support multi-invoice batch exports (zip) from the list page.

## User Stories

- **As an operator**, I want to email a Word invoice to a client who prefers
  editing before forwarding it to their finance team.
- **As a finance lead**, I want an Excel invoice whose totals stay live so I
  can audit line-level arithmetic.
- **As an admin**, I want to batch-download all invoices issued in a given
  month as a single zip archive.

## Technical Plan

- Replace the `NotImplementedError` stub in
  `lib/exporters/wordExporter.ts` with an implementation backed by the
  [`docx`](https://www.npmjs.com/package/docx) npm package.
- Replace the `NotImplementedError` stub in
  `lib/exporters/excelExporter.ts` with an implementation backed by
  [`exceljs`](https://www.npmjs.com/package/exceljs). Preserve SST/SUM formulas.
- Introduce `lib/exporters/batch.ts` that fans out invoice ids through the
  registry, streams the outputs into an `archiver` zip and returns a single
  `Content-Type: application/zip` response.
- Extend `/api/invoices/batch-export` (new endpoint) accepting
  `{ ids: string[], format: ExportFormat }`.
- Flip `available: true` for Word / Excel in
  `app/invoice/generator/components/ExportToolbar/_config.ts`.

## Affected Modules

- `lib/exporters/wordExporter.ts`, `lib/exporters/excelExporter.ts`
- `lib/exporters/index.ts` (no interface change)
- `app/api/invoices/batch-export/route.ts` (new)
- `app/invoice/generator/components/ExportToolbar/`
- `app/invoices/page.tsx` — add multi-select & batch action.

## Acceptance Criteria

- A downloaded `.docx` opens without recovery prompts in Word 2019+, Pages and
  Google Docs with the Royal Editorial header intact.
- A downloaded `.xlsx` shows editable `SUM()` formulas for Subtotal, Discount,
  SST and Grand Total.
- Batch export of 25 invoices completes under 8 seconds on Vercel Pro and
  produces a single zip < 10 MB.
- Existing PDF tests continue to pass.

## Risks & Mitigations

- **Font rendering drift** — Word and Excel cannot embed our Playfair /
  PT Sans pair the same way React-PDF does. Mitigation: pick safe fallbacks
  (Georgia + Calibri) and lock them in `lib/exporters/officeTheme.ts`.
- **Stream memory pressure** — Large batches can OOM Serverless functions.
  Mitigation: cap batch size at 50 and stream archive chunks rather than
  buffering in memory.
