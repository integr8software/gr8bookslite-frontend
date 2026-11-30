import type { JournalVoucherLineColumnIds } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import type { Tax } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import type { JournalVoucherPermissions } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

export type JournalVoucherStoreState = {
  records: JournalVoucherRecord[];
  refreshRecords: () => void;
  addRecord: (record: JournalVoucherRecord) => Promise<JournalVoucherRecord>;
  updateRecord: (record: JournalVoucherRecord) => Promise<JournalVoucherRecord>;
  updateStatus: (recordId: string, status: JournalVoucherStatus) => void;
  permissions: JournalVoucherPermissions;
  statistics: JournalVoucherStatistics;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
};

export type JournalVoucherStatus = "Draft" | "For Approval" | "Disapproved" | "Posted" | "Cancelled";

export type JournalVoucherPaymentSourceUsage = {
  id: string;
  status: string;
  availableAmount: number;
  releasedAmount?: number;
  cashAdvanceBalance?: number;
  releaseDate?: string;
  cashAdvanceId?: string;
  cashAdvanceNo?: string;
  cashAdvanceStatus?: string;
  /** Posted release DV whose checks are not all released yet. */
  awaitingCheckRelease?: boolean;
  cvId: string | null;
  dvId: string | null;
  sources: Array<{ source: "CV" | "DV"; voucherNo: string }>;
};

export type JournalVoucherCashAdvanceCopyFromRecord = AppCopyFromRecord & {
  cashAdvanceId: string;
  unliquidatedBalance: string;
  status: string;
  releaseSources: Array<{ source: "CV" | "DV"; voucherId: string; voucherNo: string; releasedAmount: number; availableAmount: number; releaseDate: string }>;
  /** Release vouchers posted but not yet released (checks pending in Check Releasing). */
  unreleasedVoucherNos: string[];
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
  cashAdvanceId?: string;
  cashAdvanceNo?: string;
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
  pcfRfCountSheetId?: string | null;
  cvId?: string | null;
  dvId?: string | null;
  branchUnitId?: number;
  id: string;
  transactionNo: string;
  temporaryId?: string | null;
  attachments?: TransactionAttachment[];
  documentDate: string;
  remarks: string;
  /** Header Project Name (Project Maintenance code + name snapshot). */
  projectCode?: string;
  projectName?: string;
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
  detailErrors?: Record<string, Partial<Record<"partyName" | "transactionDetail" | "grossAmount", string>>>;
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
  /** Company Cash Advance fallback Employee Payable account for employees without an Employee Payable Disbursement Type. */
  cashAdvanceEmployeePayableAccountId: string | null;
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

export type JournalVoucherLiquidationState = "Partially Liquidated" | "Fully Liquidated" | "Over-Liquidated";

export type JournalVoucherLiquidationOutcome = "For Refund" | "For Reimbursement";

export type JournalVoucherLiquidationHistoryRow = {
  id: string;
  date: string;
  documentNo: string;
  amount: number;
  isCurrent: boolean;
};

export type JournalVoucherLiquidationSummary = {
  cashAdvanceId: string;
  cashAdvanceNo: string;
  employeeName: string;
  cashAdvanceType: string;
  cashAdvanceDate: string;
  liquidationDueDate: string;
  /** A: total released for the Cash Advance. */
  released: number;
  /** B: posted liquidation JVs other than this one. */
  previouslyLiquidated: number;
  /** C: this JV's net expenses. */
  currentLiquidation: number;
  /** B + C */
  totalLiquidated: number;
  /** max(0, A − B − C) */
  remaining: number;
  /** max(0, B + C − A) */
  overLiquidated: number;
  state: JournalVoucherLiquidationState;
  pendingOutcome: JournalVoucherLiquidationOutcome | null;
  history: JournalVoucherLiquidationHistoryRow[];
};
