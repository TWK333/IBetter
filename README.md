# IBetter

> **Invoices, refined.** — a Malaysian invoice studio built on Next.js 14.

IBetter lets an operator draft a Malaysian invoice in minutes through a guided
conversation (or a classic form, your call), preview the finished document
live, and export a print-ready PDF. Word and Excel are queued for Phase 2.

---

## Quick start

```bash
# 1. install
npm install

# 2. environment (optional for MVP — mock DB works out of the box)
cp .env.example .env.local

# 3. prisma client generation (harmless if no DB is configured)
npm run prisma:generate

# 4. dev server
npm run dev
# → http://localhost:3000
```

## Scripts

| Script                   | What it does                                            |
| ------------------------ | ------------------------------------------------------- |
| `npm run dev`            | Next.js dev server                                      |
| `npm run build`          | Production build                                        |
| `npm start`              | Serve the production build                              |
| `npm run lint`           | `next lint` (ESLint + Prettier + next/core-web-vitals)  |
| `npm run lint:fix`       | Auto-fix lint & format violations                       |
| `npm run type-check`     | `tsc --noEmit`                                          |
| `npm run format`         | Prettier on all files                                   |
| `npm run prisma:generate`| Generate the Prisma client                              |
| `npm run prisma:migrate` | Run dev migrations (requires `DATABASE_URL`)            |

## Tech stack

| Layer      | Choice                                                                     |
| ---------- | -------------------------------------------------------------------------- |
| Framework  | Next.js 14 App Router · React 18 · TypeScript 5                            |
| Styling    | Tailwind CSS 3 · CSS variables · component-scoped `ibi-` prefix            |
| State      | Zustand (with `persist` to `__ibi_*__` localStorage namespace)             |
| Forms      | React Hook Form + Zod (shared validator module)                            |
| Data       | Prisma (schema defined, DB deferred) · in-memory mock fallback             |
| PDF        | `@react-pdf/renderer` (Phase 1) · `docx` / `exceljs` (Phase 2, planned)    |
| UI atoms   | `lucide-react` · `framer-motion` · `clsx` + `tailwind-merge` · `decimal.js`|
| Hosting    | Vercel (Next-native · API routes as Serverless)                            |

## Directory map

```
IBetter/
├── app/
│   ├── page.tsx                  # Dashboard
│   ├── layout.tsx                # Root layout (fonts, TopNav, ToastHost)
│   ├── globals.css               # Tokens, typography, utilities
│   ├── not-found.tsx             # 404
│   ├── error.tsx                 # Error boundary
│   ├── invoices/
│   │   ├── page.tsx              # List page
│   │   └── components/
│   │       ├── InvoiceListTable/
│   │       ├── InvoiceStatusBadge/
│   │       └── ListFilters/
│   ├── invoice/generator/
│   │   ├── page.tsx              # Generator entry (conversation / form + preview + export)
│   │   ├── layout.tsx
│   │   └── components/
│   │       ├── ProgressRail/
│   │       ├── ModeSwitcher/
│   │       ├── ConversationFlow/
│   │       ├── FormEditor/
│   │       ├── LineItemsEditor/
│   │       ├── InvoicePreview/
│   │       └── ExportToolbar/
│   └── api/
│       ├── health/route.ts
│       └── invoices/
│           ├── route.ts          # GET / POST
│           ├── [id]/route.ts     # GET / PUT / DELETE
│           └── [id]/export/route.ts
├── components/                   # Shared UI (Button, Input, Select, Card,
│                                 #           EmptyState, Skeleton, Toast, TopNav)
├── lib/
│   ├── analytics/                # pageIds, buttonIds, useAnalytics
│   ├── api/response.ts           # ok / fail / failFromZod / safeJson
│   ├── cn.ts                     # className merger
│   ├── constants/                # app + Malaysia
│   ├── db/                       # Prisma singleton + mock fallback
│   ├── exporters/                # strategy registry + pdf / word / excel
│   ├── formatters/               # currency (MYR) · date · amount-in-words
│   ├── invoice/                  # computeTotals · seedFromDraft
│   ├── logger.ts
│   ├── storage/                  # __ibi_*__ typed, SSR-safe accessor
│   └── validators/invoice.ts     # Zod schemas (shared client + server)
├── prisma/schema.prisma          # Schema-only; real DB lands in Phase 3
├── public/                       # Static assets (kebab-case)
├── services/invoiceService.ts    # Client-side API wrapper
├── stores/                       # Zustand — draft + ui prefs
├── types/                        # Global TS types (invoice / api / global)
├── progress/                     # Roadmap & non-MVP phase documents
├── prompts/                      # Original product prompt
└── skills/                       # Design skill reference
```

---

## Coding conventions (enforced via ESLint)

| Area              | Rule                                                                     |
| ----------------- | ------------------------------------------------------------------------ |
| Components & dirs | `PascalCase` — e.g. `InvoiceTable/`                                      |
| Hooks / vars / fn | `camelCase` — e.g. `useInvoiceData`                                      |
| Constants         | `UPPER_SNAKE_CASE`                                                       |
| Assets            | `kebab-case` — e.g. `logo-placeholder.svg`                               |
| Line ending       | Semicolon **required**                                                   |
| Max file size     | **≤ 500 lines** per file                                                 |
| Class prefix      | All components expose `className`; class names start with `ibi-`         |
| Page container    | Page root must carry `${page}-container` (e.g. `dashboard-container`)    |
| Fonts             | Injected only in `app/layout.tsx` via `next/font` — never per-component. |
| Errors            | No `try/catch` in product code; use `console.error` / `logger.error`.    |

### Component five-piece suite

Every feature module directory must contain:

```
ComponentName/
├── index.tsx       # UI skeleton
├── _hooks.ts       # state, effects, API
├── _util.ts        # pure helpers
├── _config.ts      # static config, analytics IDs
└── type.d.ts       # TS types
```

`_hooks.ts` / `_util.ts` are optional when the component is trivial, but the
naming is always reserved.

---

## Analytics — 1-3-2 scheme (IBetter system tier = `11`)

Centralised in `lib/analytics/pageIds.ts`.

| Page                              | pageId   |
| --------------------------------- | -------- |
| Dashboard                         | 1100101  |
| Invoice List                      | 1100201  |
| InvoiceGenerator · Conversation   | 1100301  |
| InvoiceGenerator · Form           | 1100302  |
| Invoice Preview & Export          | 1100401  |
| Not Found                         | 1109901  |
| Error Boundary                    | 1109902  |

`buttonId = pageId + 3-digit sequence` (e.g. `1100301001`).

Selected button ids baked in today:

| ButtonId     | Action                                |
| ------------ | ------------------------------------- |
| `1100101001` | TopNav · Dashboard                    |
| `1100101002` | TopNav · Invoices                     |
| `1100101003` | TopNav · New                          |
| `1100101099` | TopNav CTA · New invoice              |
| `1100101100` | Dashboard Hero · Start a new invoice  |
| `1100101101` | Dashboard Quick action · New invoice  |
| `1100201010` | List · Filter status                  |
| `1100201020` | List · New invoice                    |
| `1100301001` | Generator · Conversation mode         |
| `1100302001` | Generator · Form mode                 |
| `1100301010` | Generator · Next                      |
| `1100301011` | Generator · Back                      |
| `1100301012` | Generator · Skip                      |
| `1100401001` | Export · PDF                          |
| `1100401002` | Export · Word (Coming soon)           |
| `1100401003` | Export · Excel (Coming soon)          |

Every `click` is dispatched through `window.dispatchEvent(new CustomEvent('ibi:analytics', ...))`,
so a real analytics SDK can subscribe without changes to product code. Toggle
the pipeline via `NEXT_PUBLIC_ANALYTICS_ENABLED=true` in `.env.local`.

---

## Storage namespace

LocalStorage / SessionStorage keys must follow `__ibi_<key>__`, e.g.
`__ibi_draft_invoice__`. All reads/writes must go through
`lib/storage/index.ts` — it handles JSON serialisation, optional TTL and SSR.

Current keys:

| Key                                | Purpose                         |
| ---------------------------------- | ------------------------------- |
| `__ibi_draft_invoice__`            | Zustand draft state persistence |
| `__ibi_user_pref__`                | Invoice list view preference    |

---

## Roadmap (non-MVP phases)

All post-MVP work lives under [`progress/`](./progress/README.md):

- Phase 2 · Word / Excel exporters
- Phase 3 · PostgreSQL + Prisma migrations
- Phase 4 · Auth & multi-tenant
- Phase 5 · LHDN e-Invoice compliance
- Phase 6 · Mobile / tablet responsive
- Phase 7 · AI-assisted entry (OCR, NLP)
- Phase 8 · Analytics dashboard
- `backlog.md` · Unranked ideas

---

## Smoke testing the MVP

```bash
npm run build && npm start &

# Health
curl http://localhost:3000/api/health

# PDF export (works against the seeded invoices)
curl -o invoice.pdf 'http://localhost:3000/api/invoices/inv_seed_002/export?format=pdf'
file invoice.pdf  # → PDF document, version 1.3

# Word / Excel return 501 with a friendly message today
curl -i 'http://localhost:3000/api/invoices/inv_seed_002/export?format=word'
```

---

## License

Private / internal. © IBetter.
