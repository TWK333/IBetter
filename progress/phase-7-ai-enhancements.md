# Phase 7 · AI-assisted entry

- **Status**: Done
- **Target Release**: v0.7
- **Depends On**: Phase 3 (DB + pgvector), Phase 4 (auth)

## Goals

1. Let users paste free-form text (email, WhatsApp thread) and have the
   invoice fields auto-filled.
2. Upload a photo of a paper invoice and OCR it into a draft.
3. Smart client autocomplete powered by pgvector similarity search.
4. SST rate suggestion based on item description.

## User Stories

- **As an operator**, I want to paste a client's brief into the draft and watch
  seller, buyer, line items and totals fill themselves.
- **As an operator taking over from a legacy system**, I want to photograph
  past invoices and migrate them into IBetter.

## Technical Plan

- Integrate the AI SDK (`ai` / `@ai-sdk/*`) with a server-only route at
  `/api/ai/extract-invoice` using structured-output JSON schema derived from
  `lib/validators/invoice.ts`.
- Upload endpoint `POST /api/ai/ocr` — pipes through a hosted Vision model
  then into the extract route.
- Client name suggestions: embed historical clients with `pgvector`, nearest
  neighbour lookup on every keystroke in the form editor (debounced).

## Affected Modules

- `app/api/ai/**/route.ts` (new)
- `app/invoice/generator/components/ConversationFlow/_hooks.ts` — accept
  "paste mode" as a pre-conversation flow.
- `app/invoice/generator/components/FormEditor/_hooks.ts` — client name
  autocomplete.
- `prisma/schema.prisma` — enable `vector` extension, add `Client.embedding`.

## Acceptance Criteria

- Extract from a 400-word email yields a fully-populated draft with ≥ 90 %
  field-level accuracy on the evaluation set.
- OCR round-trips a scanned A4 invoice in < 6 seconds.

## Risks & Mitigations

- **Hallucinations** — Mitigation: strict JSON schema validation + user
  confirmation step before persisting.
- **Cost** — Mitigation: cache embeddings, fall back to cheaper models for
  suggestions.
