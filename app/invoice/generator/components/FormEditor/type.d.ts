export interface FormEditorProps {
  className?: string;
}

export interface FormValues {
  companyName: string;
  companySsm: string;
  companySst: string;
  companyAddress: string;
  companyCity: string;
  companyPostcode: string;
  companyState: string;
  companyEmail: string;

  clientName: string;
  clientAddress: string;
  clientCity: string;
  clientPostcode: string;
  clientState: string;
  clientEmail: string;
  clientTin: string;

  invoiceNo: string;
  issueDate: string;
  dueDate: string;
  paymentTermDays: number;
  notes: string;
}
