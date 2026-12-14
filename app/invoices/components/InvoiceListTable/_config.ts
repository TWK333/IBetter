export const INVOICE_LIST_COLUMNS = [
  { id: 'invoiceNo', label: 'Invoice', align: 'left' as const },
  { id: 'client', label: 'Client', align: 'left' as const },
  { id: 'issueDate', label: 'Issued', align: 'left' as const },
  { id: 'dueDate', label: 'Due', align: 'left' as const },
  { id: 'status', label: 'Status', align: 'left' as const },
  { id: 'grandTotal', label: 'Total', align: 'right' as const },
] as const;
