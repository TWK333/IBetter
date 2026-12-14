import type { InvoiceListItem, InvoiceLike } from './type';

export const toListItem = (invoice: InvoiceLike): InvoiceListItem => ({
  id: invoice.id,
  invoiceNo: invoice.invoiceNo,
  status: invoice.status,
  clientName: invoice.client.name,
  issueDate: invoice.issueDate,
  dueDate: invoice.dueDate,
  grandTotal: invoice.totals.grandTotal,
});
