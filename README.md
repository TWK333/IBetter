# IBetter

IBetter is a Malaysian invoicing workspace built with Next.js, TypeScript and PostgreSQL. Enter an invoice through guided questions or the form, check the preview, then save it or download a PDF, Word or Excel file. The library supports search, status filters and batch downloads.

## Development

Use Node.js 20 and npm. Install the locked dependencies and generate the Prisma client.

```sh
npm ci
npm run prisma:generate
```

For a fresh checkout, copy `.env.example` to `.env.local`. Preserve existing environment files. Set `AUTH_SECRET` to a unique value generated with `openssl rand -base64 32`. Set `AUTH_URL` to the application origin.

- For a local demo, explicitly leave `DATABASE_URL` empty and run `npm run dev`. All demo credentials share one in-memory account. Use synthetic data only.
- For persistent accounts, supply a PostgreSQL `DATABASE_URL` to both Prisma and Next.js. Prisma CLI reads `.env` or exported shell variables. Next.js also reads `.env.local`. Make sure they point to the same database. Run `npx prisma migrate deploy`, start `npm run dev`, and create an account at [/register](http://localhost:3000/register).
- Google sign-in uses `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Text and photo extraction use `OPENAI_API_KEY`. These are optional for manual entry.
- The optional seed creates an isolated fixture user with no password. Newly registered users start with an empty library.

## Upgrade notes

Back up your database and review the migration history before deploying. The migration in `prisma/migrations/20261215000100_scope_invoice_keys` scopes SSM registration, company TIN and invoice number uniqueness to the account. It also indexes invoice order by account, issue date and ID. Run `npx prisma migrate deploy` against the target before starting the updated application. A database still on the original pre-auth schema with existing invoices needs an ownership backfill before the older required-user migration.

An unavailable configured database now surfaces an error. Only an empty development connection string selects the demo. Production requires PostgreSQL. The Compose stack runs migrations on startup and expects `AUTH_SECRET` in the shell or Compose environment. The bundled database credentials are for local testing.

The editor stores unsaved new invoices under `__ibi_draft_invoice:<userId>__` in the browser. The original unscoped key is left untouched because it has no owner information. Save any older unfinished work before upgrading. A saved invoice opens from the server. Use **Save invoice** to persist changes before leaving it. Downloading also saves the invoice.

## Maintaining the app

| Concern                     | Where to change it                                                                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Sessions and account access | `middleware.ts` checks the JWT. `lib/auth` handles sign-in. `lib/db/index.ts` supplies the current account to repositories on each operation.                                                          |
| Library and reports         | `lib/db/repository.ts` selects summaries for lists. The library pages 20 records at a time and calculates count and value across the entire filter. Analytics still processes one summary per invoice. |
| Invoice math                | `lib/invoice/computeTotals.ts` rounds net amounts and SST to sen before adding. The server recomputes totals. Keep Excel formulas and the workbook test aligned.                                       |
| Reporting                   | `lib/analytics-metrics` counts sent, overdue and paid invoices as issued. Paid figures group by issue date. The library includes all statuses, including drafts and cancellations.                     |
| Editing                     | `app/invoice/generator/page.tsx` resolves the account and invoice. `Editor.tsx` and `stores/useInvoiceDraftStore.ts` manage the live draft.                                                            |
| Visual design               | `lib/palette.ts` supplies Tailwind, CSS variables, PDF and Office colors. `app/layout.tsx` loads local Manrope and DM Sans. `public/penang.svg` is the original shopfront illustration.                |
| Downloads                   | `lib/exporters` contains the renderer registry and ZIP assembly. A batch can contain up to 50 invoices.                                                                                                |

## Verification

```sh
npm test
npm run type-check
npm run lint
npm run build
```

For the repository tests, point `TEST_DATABASE_URL` at a disposable PostgreSQL database. The tests create and remove two accounts and their fixtures.

```sh
DATABASE_URL="$TEST_DATABASE_URL" npx prisma migrate deploy
npm run test:db
```

For a browser smoke test, register a new account, create a discounted invoice, set its status to Sent and save. Reopen it, download each format, and confirm one row remains. Check mobile preview, filtering, and that another account cannot open that invoice.

## Analytics — 1-3-2 scheme (IBetter system tier = `11`)

Centralised in `lib/analytics/pageIds.ts`.

| Page                            | pageId  |
| ------------------------------- | ------- |
| Dashboard                       | 1100101 |
| Invoice List                    | 1100201 |
| InvoiceGenerator · Conversation | 1100301 |
| InvoiceGenerator · Form         | 1100302 |
| Invoice Preview & Export        | 1100401 |
| Not Found                       | 1109901 |
| Error Boundary                  | 1109902 |

`buttonId = pageId + 3-digit sequence` (e.g. `1100301001`).

Enable browser tracking with `NEXT_PUBLIC_ANALYTICS_ENABLED=true`. See `lib/analytics` for the event and button IDs.

## License

Private / internal. © IBetter.
