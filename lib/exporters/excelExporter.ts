import ExcelJS from 'exceljs';

import { formatDateLong } from '@/lib/formatters/date';
import type { Invoice } from '@/types/invoice';

import type { ExportResult, InvoiceExporter } from './index';
import { OFFICE_COLORS, OFFICE_FONTS } from './officeTheme';

/* -------------------------------------------------------------------------- */
/* Style helpers                                                                */
/* -------------------------------------------------------------------------- */

const currencyFmt = '#,##0.00';

const headerFont: Partial<ExcelJS.Font> = {
  name: OFFICE_FONTS.heading,
  size: 18,
  bold: true,
  color: { argb: `FF${OFFICE_COLORS.primaryDeep}` },
};

const labelFont: Partial<ExcelJS.Font> = {
  name: OFFICE_FONTS.body,
  size: 8,
  color: { argb: `FF${OFFICE_COLORS.inkMuted}` },
};

const bodyFont: Partial<ExcelJS.Font> = {
  name: OFFICE_FONTS.body,
  size: 10,
  color: { argb: `FF${OFFICE_COLORS.inkBlack}` },
};

const boldBodyFont: Partial<ExcelJS.Font> = { ...bodyFont, bold: true };

const tableHeaderFont: Partial<ExcelJS.Font> = {
  name: OFFICE_FONTS.body,
  size: 9,
  bold: true,
  color: { argb: `FF${OFFICE_COLORS.inkBlack}` },
};

const tableHeaderFill: ExcelJS.FillPattern = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: `FF${OFFICE_COLORS.bgSoft}` },
};

/* -------------------------------------------------------------------------- */
/* Workbook builder                                                            */
/* -------------------------------------------------------------------------- */

const buildWorkbook = (invoice: Invoice): ExcelJS.Workbook => {
  const { company, client, lineItems, totals } = invoice;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'IBetter';
  wb.created = new Date();

  const ws = wb.addWorksheet('Invoice', {
    properties: { defaultColWidth: 16 },
  });

  // Column widths
  ws.columns = [
    { width: 36 }, // A - Description
    { width: 10 }, // B - Qty
    { width: 14 }, // C - Unit Price
    { width: 14 }, // D - Discount
    { width: 10 }, // E - SST %
    { width: 20 }, // F - SST Amount
    { width: 19 }, // G - Total
  ];

  let row = 1;

  // --- Header section ---
  const titleCell = ws.getCell(`A${row}`);
  titleCell.value = 'TAX INVOICE';
  titleCell.font = labelFont;
  row++;

  const companyCell = ws.getCell(`A${row}`);
  companyCell.value = company.name || 'Your company';
  companyCell.font = headerFont;
  row++;

  ws.getCell(`A${row}`).value = `Invoice No. ${invoice.invoiceNo}`;
  ws.getCell(`A${row}`).font = boldBodyFont;
  ws.getCell(`C${row}`).value = `Issued: ${formatDateLong(invoice.issueDate)}`;
  ws.getCell(`C${row}`).font = { ...bodyFont, color: { argb: `FF${OFFICE_COLORS.inkMuted}` } };
  ws.getCell(`E${row}`).value = `Due: ${formatDateLong(invoice.dueDate)}`;
  ws.getCell(`E${row}`).font = { ...bodyFont, color: { argb: `FF${OFFICE_COLORS.inkMuted}` } };
  row += 2;

  // --- Parties ---
  ws.getCell(`A${row}`).value = 'BILL FROM';
  ws.getCell(`A${row}`).font = labelFont;
  ws.getCell(`D${row}`).value = 'BILL TO';
  ws.getCell(`D${row}`).font = labelFont;
  row++;

  ws.getCell(`A${row}`).value = company.name;
  ws.getCell(`A${row}`).font = boldBodyFont;
  ws.getCell(`D${row}`).value = client.name;
  ws.getCell(`D${row}`).font = boldBodyFont;
  row++;

  ws.getCell(`A${row}`).value = company.addressLine1;
  ws.getCell(`A${row}`).font = bodyFont;
  ws.getCell(`D${row}`).value = client.addressLine1;
  ws.getCell(`D${row}`).font = bodyFont;
  row++;

  ws.getCell(`A${row}`).value = [company.postcode, company.city, company.state]
    .filter(Boolean)
    .join(' · ');
  ws.getCell(`A${row}`).font = bodyFont;
  ws.getCell(`D${row}`).value = [client.postcode, client.city, client.state]
    .filter(Boolean)
    .join(' · ');
  ws.getCell(`D${row}`).font = bodyFont;
  row += 2;

  // --- Line items table ---
  const tableHeaders = [
    'Description',
    'Qty',
    'Unit Price',
    'Discount',
    'SST %',
    'SST Amount',
    'Total',
  ];
  const headerRow = ws.getRow(row);
  tableHeaders.forEach((h, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = h;
    cell.font = tableHeaderFont;
    cell.fill = tableHeaderFill;
    cell.border = {
      bottom: { style: 'medium', color: { argb: `FF${OFFICE_COLORS.inkBlack}` } },
    };
  });
  row++;

  const firstDataRow = row;
  lineItems.forEach((item) => {
    const r = ws.getRow(row);
    r.getCell(1).value = item.description || 'Item';
    r.getCell(1).font = bodyFont;

    r.getCell(2).value = Number(item.quantity);
    r.getCell(2).font = bodyFont;
    r.getCell(2).alignment = { horizontal: 'right' };

    r.getCell(3).value = Number(item.unitPrice);
    r.getCell(3).font = bodyFont;
    r.getCell(3).numFmt = currencyFmt;
    r.getCell(3).alignment = { horizontal: 'right' };

    r.getCell(4).value = Number(item.discount);
    r.getCell(5).value = item.sstRate / 100;
    // Match recalcLineItem, including the order of rounding and the zero floor.
    const net = `ROUND(MAX(0,B${row}*C${row}-ROUND(D${row},2)),2)`;
    r.getCell(6).value = { formula: `ROUND(${net}*E${row},2)`, result: Number(item.sstAmount) };
    r.getCell(7).value = { formula: `${net}+F${row}`, result: Number(item.total) };
    for (let column = 1; column <= 7; column++) {
      const cell = r.getCell(column);
      cell.font = bodyFont;
      if (column >= 4) cell.numFmt = column === 5 ? '0%' : currencyFmt;
      cell.border = { bottom: { style: 'thin', color: { argb: `FF${OFFICE_COLORS.line}` } } };
    }
    row++;
  });
  const lastDataRow = row - 1;
  const sum = (column: string) =>
    lineItems.length ? `SUM(${column}${firstDataRow}:${column}${lastDataRow})` : '0';
  row++;
  const summary = [
    ['Net subtotal', `ROUND(${sum('G')}-${sum('F')},2)`, totals.subtotal],
    ['SST', sum('F'), totals.sstAmount],
    ['GRAND TOTAL', sum('G'), totals.grandTotal],
  ] as const;
  for (const [label, formula, amount] of summary) {
    const key = ws.getCell(`F${row}`);
    const value = ws.getCell(`G${row}`);
    key.value = label;
    value.value = { formula, result: Number(amount) };
    value.numFmt = currencyFmt;
    key.font = value.font =
      label === 'GRAND TOTAL'
        ? { ...boldBodyFont, size: 12, color: { argb: `FF${OFFICE_COLORS.primaryDeep}` } }
        : bodyFont;
    row++;
  }
  row++;
  // Amount in words
  if (totals.amountInWords) {
    ws.getCell(`A${row}`).value = 'Amount in words:';
    ws.getCell(`A${row}`).font = labelFont;
    ws.getCell(`B${row}`).value = totals.amountInWords;
    ws.getCell(`B${row}`).font = { ...bodyFont, italic: true };
    ws.mergeCells(`B${row}:G${row}`);
    row += 2;
  }

  // Payment details
  if (company.bankName || company.bankAccountNo) {
    ws.getCell(`A${row}`).value = 'PAYMENT DETAILS';
    ws.getCell(`A${row}`).font = labelFont;
    row++;
    if (company.bankName) {
      ws.getCell(`A${row}`).value =
        `${company.bankName}${company.bankAccountName ? ` · ${company.bankAccountName}` : ''}`;
      ws.getCell(`A${row}`).font = bodyFont;
      row++;
    }
    if (company.bankAccountNo) {
      ws.getCell(`A${row}`).value = `Account · ${company.bankAccountNo}`;
      ws.getCell(`A${row}`).font = { ...bodyFont, color: { argb: `FF${OFFICE_COLORS.inkMuted}` } };
      row++;
    }
    row++;
  }

  // Notes
  if (invoice.notes) {
    ws.getCell(`A${row}`).value = 'NOTES';
    ws.getCell(`A${row}`).font = labelFont;
    row++;
    ws.getCell(`A${row}`).value = invoice.notes;
    ws.getCell(`A${row}`).font = { ...bodyFont, color: { argb: `FF${OFFICE_COLORS.inkGray}` } };
    ws.mergeCells(`A${row}:G${row}`);
  }

  return wb;
};

/* -------------------------------------------------------------------------- */
/* Exporter class                                                              */
/* -------------------------------------------------------------------------- */

export class ExcelInvoiceExporter implements InvoiceExporter {
  readonly format = 'excel' as const;

  async export(invoice: Invoice): Promise<ExportResult> {
    const wb = buildWorkbook(invoice);
    const buffer = (await wb.xlsx.writeBuffer()) as Buffer;

    return {
      body: Buffer.from(buffer),
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      filename: `${invoice.invoiceNo}.xlsx`,
    };
  }
}
