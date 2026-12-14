# Phase 6 · Mobile & tablet responsive

- **Status**: Done
- **Target Release**: v0.6
- **Depends On**: Phase 1 (desktop-first UI)

## Goals

1. Full parity for tablet (768–1279 px) and mobile (<768 px) viewports.
2. Touch-first affordances on the generator (44×44 minimum hit areas).
3. Keyboard-friendly inputs (type, inputmode, autocomplete).

## User Stories

- **As a travelling operator**, I want to issue an invoice from my phone in
  under two minutes.
- **As a tablet user**, I want to keep the live preview visible without
  collapsing it behind a drawer.

## Technical Plan

- Introduce a `<PreviewDrawer>` wrapper that renders `InvoicePreview` inline
  on desktop and in a side drawer on tablet/mobile.
- Replace the 2-column Generator grid with a stacked layout below `lg`.
- Convert LineItems desktop table into a mobile card list.
- Swipe gestures: left/right to move between conversation questions.

## Affected Modules

- `app/invoice/generator/layout.tsx`, `page.tsx`
- `app/invoice/generator/components/InvoicePreview`
- `app/invoice/generator/components/LineItemsEditor`
- `app/invoices/page.tsx` — table → card list < 640 px.

## Acceptance Criteria

- Lighthouse Mobile score ≥ 95 for Dashboard, Invoices list and Generator.
- No horizontal scrolling at 320 px width.
- Tap targets ≥ 44 × 44 px on generator primary actions.

## Risks & Mitigations

- **RHF re-renders on small screens** — Mitigation: debounce persist calls,
  memoise sections, profile with React DevTools on a throttled device.
