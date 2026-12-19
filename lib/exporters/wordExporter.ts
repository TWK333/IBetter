import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

import { formatMyr } from '@/lib/formatters/currency';
import { formatDateLong } from '@/lib/formatters/date';
import type { Invoice, LineItem } from '@/types/invoice';

import type { ExportResult, InvoiceExporter } from './index';
import { OFFICE_COLORS, OFFICE_FONTS } from './officeTheme';

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

const heading = (
  text: string,
  level: (typeof HeadingLevel)[keyof typeof HeadingLevel] = HeadingLevel.HEADING_1,
): Paragraph =>
  new Paragraph({
    heading: level,
    children: [
      new TextRun({
        text,
        font: OFFICE_FONTS.heading,
        bold: true,
        color: OFFICE_COLORS.inkBlack,
      }),
    ],
  });

const label = (text: string): TextRun =>
  new TextRun({
    text,
    font: OFFICE_FONTS.body,
    size: 18,
    color: OFFICE_COLORS.inkMuted,
    allCaps: true,
  });

const bodyText = (text: string, opts?: { bold?: boolean; color?: string }): TextRun =>
  new TextRun({
    text,
    font: OFFICE_FONTS.body,
    size: 22,
    bold: opts?.bold,
    color: opts?.color ?? OFFICE_COLORS.inkBlack,
  });

const emptyLine = (): Paragraph => new Paragraph({ children: [] });

const noBorder = {
  top: { style: BorderStyle.NONE, size: 0 },
  bottom: { style: BorderStyle.NONE, size: 0 },
  left: { style: BorderStyle.NONE, size: 0 },
  right: { style: BorderStyle.NONE, size: 0 },
} as const;

const thinBorder = {
  top: { style: BorderStyle.SINGLE, size: 1, color: OFFICE_COLORS.line },
  bottom: { style: BorderStyle.SINGLE, size: 1, color: OFFICE_COLORS.line },
  left: { style: BorderStyle.NONE, size: 0 },
  right: { style: BorderStyle.NONE, size: 0 },
} as const;

/* -------------------------------------------------------------------------- */
/* Line-items table                                                            */
/* -------------------------------------------------------------------------- */

const buildLineItemsTable = (items: LineItem[]): Table => {
  const headerRow = new TableRow({
    tableHeader: true,
    children: ['Description', 'Qty', 'Unit Price', 'SST', 'Total'].map(
      (h) =>
        new TableCell({
          borders: {
            ...noBorder,
            bottom: { style: BorderStyle.SINGLE, size: 2, color: OFFICE_COLORS.inkBlack },
          },
          children: [
            new Paragraph({
              children: [label(h)],
            }),
          ],
        }),
    ),
  });

  const dataRows = items.map(
    (item) =>
      new TableRow({
        children: [
          new TableCell({
            borders: thinBorder,
            children: [new Paragraph({ children: [bodyText(item.description || 'Item')] })],
          }),
          new TableCell({
            borders: thinBorder,
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [bodyText(item.quantity)],
              }),
            ],
          }),
          new TableCell({
            borders: thinBorder,
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [bodyText(formatMyr(item.unitPrice, { withSymbol: false }))],
              }),
            ],
          }),
          new TableCell({
            borders: thinBorder,
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [bodyText(`${item.sstRate}%`)],
              }),
            ],
          }),
          new TableCell({
            borders: thinBorder,
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [bodyText(formatMyr(item.total))],
              }),
            ],
          }),
        ],
      }),
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...dataRows],
  });
};

/* -------------------------------------------------------------------------- */
/* Summary section                                                             */
/* -------------------------------------------------------------------------- */

const summaryLine = (lbl: string, value: string, bold = false): Paragraph =>
  new Paragraph({
    alignment: AlignmentType.RIGHT,
    spacing: { after: 60 },
    children: [bodyText(`${lbl}:  `, { color: OFFICE_COLORS.inkGray }), bodyText(value, { bold })],
  });

/* -------------------------------------------------------------------------- */
/* Document builder                                                            */
/* -------------------------------------------------------------------------- */

const buildDocument = (invoice: Invoice): Document => {
  const { company, client, lineItems, totals } = invoice;

  return new Document({
    creator: 'IBetter',
    title: `Invoice ${invoice.invoiceNo}`,
    description: `Tax Invoice for ${client.name}`,
    sections: [
      {
        properties: {},
        children: [
          // Header
          new Paragraph({ children: [label('Tax Invoice')] }),
          heading(company.name || 'Your company'),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              bodyText(`Invoice No. ${invoice.invoiceNo}`, { bold: true }),
              bodyText(
                `  ·  Issued ${formatDateLong(invoice.issueDate)}  ·  Due ${formatDateLong(invoice.dueDate)}`,
                {
                  color: OFFICE_COLORS.inkMuted,
                },
              ),
            ],
          }),
          emptyLine(),

          // Bill from / Bill to
          new Paragraph({ children: [label('Bill from')] }),
          new Paragraph({ children: [bodyText(company.name, { bold: true })] }),
          new Paragraph({ children: [bodyText(company.addressLine1)] }),
          ...(company.addressLine2
            ? [new Paragraph({ children: [bodyText(company.addressLine2)] })]
            : []),
          new Paragraph({
            children: [
              bodyText([company.postcode, company.city, company.state].filter(Boolean).join(' · ')),
            ],
          }),
          ...(company.email
            ? [
                new Paragraph({
                  children: [bodyText(company.email, { color: OFFICE_COLORS.inkMuted })],
                }),
              ]
            : []),
          emptyLine(),

          new Paragraph({ children: [label('Bill to')] }),
          new Paragraph({ children: [bodyText(client.name, { bold: true })] }),
          new Paragraph({ children: [bodyText(client.addressLine1)] }),
          ...(client.addressLine2
            ? [new Paragraph({ children: [bodyText(client.addressLine2)] })]
            : []),
          new Paragraph({
            children: [
              bodyText([client.postcode, client.city, client.state].filter(Boolean).join(' · ')),
            ],
          }),
          ...(client.tin
            ? [
                new Paragraph({
                  children: [bodyText(`TIN · ${client.tin}`, { color: OFFICE_COLORS.inkMuted })],
                }),
              ]
            : []),
          emptyLine(),

          // Line items
          buildLineItemsTable(lineItems),
          emptyLine(),

          // Summary
          summaryLine('Net subtotal', formatMyr(totals.subtotal)),
          ...(Number(totals.totalDiscount) > 0
            ? [summaryLine('Discount included', formatMyr(totals.totalDiscount))]
            : []),
          summaryLine('SST', formatMyr(totals.sstAmount)),
          summaryLine('Grand Total', formatMyr(totals.grandTotal), true),
          emptyLine(),

          // Amount in words
          ...(totals.amountInWords
            ? [
                new Paragraph({
                  children: [label('Amount in words · '), bodyText(totals.amountInWords)],
                }),
              ]
            : []),
          emptyLine(),

          // Payment details
          ...(company.bankName || company.bankAccountNo
            ? [
                new Paragraph({ children: [label('Payment details')] }),
                ...(company.bankName
                  ? [
                      new Paragraph({
                        children: [
                          bodyText(
                            `${company.bankName}${company.bankAccountName ? ` · ${company.bankAccountName}` : ''}`,
                          ),
                        ],
                      }),
                    ]
                  : []),
                ...(company.bankAccountNo
                  ? [
                      new Paragraph({
                        children: [
                          bodyText(`Account · ${company.bankAccountNo}`, {
                            color: OFFICE_COLORS.inkMuted,
                          }),
                        ],
                      }),
                    ]
                  : []),
                emptyLine(),
              ]
            : []),

          // Notes
          ...(invoice.notes
            ? [
                new Paragraph({ children: [label('Notes')] }),
                new Paragraph({
                  children: [bodyText(invoice.notes, { color: OFFICE_COLORS.inkGray })],
                }),
              ]
            : []),

          // Footer
          emptyLine(),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [bodyText('IBetter · Invoices, refined.', { color: OFFICE_COLORS.inkMuted })],
          }),
        ],
      },
    ],
  });
};

/* -------------------------------------------------------------------------- */
/* Exporter class                                                              */
/* -------------------------------------------------------------------------- */

export class WordInvoiceExporter implements InvoiceExporter {
  readonly format = 'word' as const;

  async export(invoice: Invoice): Promise<ExportResult> {
    const doc = buildDocument(invoice);
    const buffer = await Packer.toBuffer(doc);

    return {
      body: Buffer.from(buffer),
      contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      filename: `${invoice.invoiceNo}.docx`,
    };
  }
}
