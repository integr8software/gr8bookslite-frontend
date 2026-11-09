import type { JournalVoucherLineColumnIds } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import type { Tax } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

export type JournalVoucherStatus = "Draft" | "For Approval" | "Disapproved" | "Posted" | "Cancelled";

export type JournalVoucherPaymentSourceUsage = {
  id: string;
  status: string;
  availableAmount: number;
  cashAdvanceNo?: string;
  cvId: string | null;
  dvId: string | null;
  sources: Array<{ source: "CV" | "DV"; voucherNo: string }>;
};

export type JournalVoucherAuditEvent = {
  id: string;
  action: string;
  actorName: string;
  description: string;
  createdAt: string;
};

export type JournalVoucherLine = {
  id: string;
  lineNumber: number;
  accountCode: string;
  accountTitle: string;
  particulars: string;
  partyCode: string;
  partyName: string;
  responsibilityCenter: string;
  refNo: string;
  vatType: string;
  atcCode: string;
  debit: number;
  credit: number;
};

export type JournalVoucherMaintenanceType = {
  id: string;
  source: "SERVICE" | "COLLECTION" | "DISBURSEMENT";
  name: string;
  accountId: string;
  accountCode: string;
  accountTitle: string;
};

export type JournalVoucherSourceDetail = {
  detailId?: string;
  date?: string;
  partyId?: string;
  partyCode?: string;
  responsibilityCenterId?: string;
  id?: string;
  source: "CV" | "DV" | "JV";
  voucherNo: string;
  maintenanceTypeId: string;
  maintenanceTypeSource: string;
  maintenanceTypeName: string;
  accountCode: string;
  accountTitle: string;
  particulars: string;
  grossAmount?: number;
  partyName?: string;
  vatType?: string;
  vatPercent?: number;
  netOfVat?: number;
  vatAmount?: number;
  atc?: string;
  atcTreatment?: string;
  atcPercent?: number;
  atcAmount?: number;
  netPayableAmount?: number;
  responsibilityCenter?: string;
  referenceNo?: string;
  debit: number;
  credit: number;
};

export type JournalVoucherRecord = {
  cvId?: string | null;
  dvId?: string | null;
  branchUnitId?: number;
  id: string;
  transactionNo: string;
  temporaryId?: string | null;
  attachments?: TransactionAttachment[];
  documentDate: string;
  remarks: string;
  currencyType: string;
  currencyRate: number;
  status: JournalVoucherStatus;
  lines: JournalVoucherLine[];
  sourceDetails: JournalVoucherSourceDetail[];
  totalCredit?: number;
  totalDebit?: number;
  createdBy?: string | null;
  createdAt: string;
  updatedBy?: string | null;
  submittedBy?: string | null;
  submittedAt?: string | null;
  postedBy?: string | null;
  postedAt?: string | null;
  disapprovedBy?: string | null;
  disapprovedAt?: string | null;
  cancelledBy?: string | null;
  cancelledAt?: string | null;
  updatedAt: string;
};

export type JournalVoucherStatistics = {
  cancelledVouchers: number;
  disapprovedVouchers: number;
  draftVouchers: number;
  forApprovalVouchers: number;
  postedVouchers: number;
  totalVouchers: number;
};

export type JournalVoucherFormValues = Omit<JournalVoucherRecord, "id" | "createdAt" | "updatedAt">;

export type JournalVoucherLineField = keyof JournalVoucherLine;

export type JournalVoucherFormErrors = Partial<Record<keyof JournalVoucherFormValues | "balance", string>> & {
  lineErrors?: Record<string, Partial<Record<keyof JournalVoucherLine, string>>>;
};

export type JournalVoucherActionMode = "add" | "edit" | "view";

export type JournalVoucherLineColumnId = (typeof JournalVoucherLineColumnIds)[number];

export type JournalVoucherLookupAccount = {
  accountCode: string;
  accountNature: string;
  accountTitle: string;
  accountType: string;
  id: string;
  status: string;
};

export type JournalVoucherLookupParty = {
  defaultTaxTreatment?: string;
  defaultPurchaseFwtTaxSourceKey?: string;
  defaultPurchaseEwtTaxSourceKey?: string;
  defaultPurchaseInputVatTaxSourceKey?: string;
  defaultSalesCwtTaxSourceKey?: string;
  defaultSalesOutputVatTaxSourceKey?: string;
  id: string;
  name: string;
  partyCodeNo: string;
  partyTypes: string[];
  status: string;
};

export type JournalVoucherLookupResponsibilityCenter = {
  code: string;
  id: string;
  name: string;
  status: string;
  typeName: string;
};

export type JournalVoucherLookupTax = Tax;

export type JournalVoucherLookups = {
  accounts: JournalVoucherLookupAccount[];
  parties: JournalVoucherLookupParty[];
  responsibilityCenters: JournalVoucherLookupResponsibilityCenter[];
  taxCodes: JournalVoucherLookupTax[];
};

export type JournalVoucherWorkflowDocument = { id?: string; no?: string };

export type JournalVoucherLinkedReferenceOptions = {
  referenceText: string;
  sourceCashAdvanceNo?: string;
  sourceDocument?: { type: "CV" | "DV" | "JV"; id?: string };
  receiptType?: "OR" | "AR" | "CR";
  receiptId?: string;
  currentDocumentNo?: string;
  rows: ModuleReferenceRow[];
};
