import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { ModuleFileAttachment } from "@gr8books/frontend/shared/types/module/ModuleFileAttachmentTypes";

export type SalesInvoiceActionMode = "add" | "edit" | "view";

export type SalesInvoiceStatus = "Active" | "Posted" | "Cancelled" | "Closed" | "Draft" | "Disapproved" | "Pending";

export type ApiSalesInvoiceStatus = SalesInvoiceStatus | "Approved";

export type SalesInvoiceLineItem = {
  id: string;
  itemId?: string;
  /** Discount Maintenance record copied from the source SO line; resolves the Sales Discount account. */
  discountMaintenanceId?: string;
  // "Percentage" computes the amount from discountRate; "Fixed" (default, older lines) uses the typed amount.
  discountValueType?: "Percentage" | "Fixed";
  discountRate?: string;
  amountDue: string;
  barcode: string;
  discount: string;
  ewtAmount: string;
  ewtType: string;
  itemCode: string;
  name: string;
  price: string;
  quantity: string;
  refNo: string;
  sourceDeliveryReceiptLineId?: string;
  resCenter: string;
  returnQuantity: string;
  totalSales: string;
  uom: string;
  vatable: string;
  vatAmount: string;
  vatInc: string;
  vatRate: string;
  vatType: string;
  withEwt: string;
};

export type SalesInvoiceAccountEntry = {
  id: string;
  accountCode: string;
  accountTitle: string;
  debit: string;
  credit: string;
};

export type SalesInvoiceFormValues = {
  accountEntries: SalesInvoiceAccountEntry[];
  attachments: ModuleFileAttachment[];
  address: string;
  amountDue: string;
  billToCode: string;
  billToName: string;
  branch: string;
  commAmount: string;
  commRemarks: string;
  contactNo: string;
  contactPerson: string;
  currency: string;
  defaultAccount: string;
  discount: string;
  documentDate: string;
  drNo: string;
  dueDate: string;
  ewtAmount: string;
  exchangeRate: string;
  grNo: string;
  icrNo: string;
  invoiceNo: string;
  poNo: string;
  projectName: string;
  projectRef: string;
  referenceNo: string;
  remarks: string;
  resCenter: string;
  salesPersonnel: string;
  sjNo: string;
  soDate: string;
  soNo: string;
  status: string;
  terms: string;
  totalSales: string;
  transNo: string;
  vatAmount: string;
  vceCode: string;
  vceName: string;
  lineItems: SalesInvoiceLineItem[];
  // Set when an issued invoice is voided (kept as history if it is reactivated).
  void?: SalesInvoiceVoidInfo;
};

export type SalesInvoiceVoidInfo = {
  reason: string;
  voidedAt: string;
  voidedByUserId?: number;
  voidedByName?: string;
};

export type SalesInvoiceNumberRegisterRow = {
  id: string;
  transactionNo: string;
  invoiceDate: string;
  customerName: string;
  status: "Issued" | "Voided";
  documentStatus: string;
  issuedAt: string;
  voidedAt: string | null;
  voidedBy: string | null;
  voidReason: string | null;
};

export type SalesInvoiceNumberRegister = {
  branchUnitId: number;
  rows: SalesInvoiceNumberRegisterRow[];
  gaps: string[];
};

export type SalesInvoiceRecord = {
  id: string;
  approvedAt?: string | null;
  amount: number;
  customerName: string;
  dueDate: string;
  formValues?: SalesInvoiceFormValues;
  invoiceDate: string;
  invoiceNo: string;
  referenceNo: string;
  status: SalesInvoiceStatus;
};

export type SalesInvoiceTotals = {
  discount: number;
  ewtAmount: number;
  grossAmount: number;
  lineTotal: number;
  netAmount: number;
  netOfVatAmount: number;
  vatAmount: number;
};

export type SalesInvoiceActionHeaderProps = {
  copyFromRecords: AppCopyFromRecord[];
  mode: SalesInvoiceActionMode;
  recordId?: string;
  onCopyFromDeliveryReceipt: (recordIds: string[]) => void;
  values: SalesInvoiceFormValues;
  onPreview: () => void;
  onSaveDraft: () => void;
  onSubmit: () => void;
};
