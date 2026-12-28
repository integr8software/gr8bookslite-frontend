import type { PaymentVoucherLineSource, PaymentVoucherSourceModule } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { ReactNode } from "react";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { PaymentTypeRecord as AppPaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-setup/payment-methods/PaymentTypeTypes";
import type { VoucherReportPreviewFormat } from "@gr8books/frontend/shared/types/reports/ReportTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { useDisbursementVoucherPreviewTable } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucher";
import type { useDisbursementVoucherActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherActionPage";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

export type DisbursementVoucherStatus = "Open" | "Draft" | "For Approval" | "Posted" | "Disapproved" | "Cancelled" | "Closed";

export type DisbursementVoucherDisplayStatus = DisbursementVoucherStatus;
export type DisbursementVoucherPreviewTableState = ReturnType<typeof useDisbursementVoucherPreviewTable>;

export type DisbursementVoucherTableColumnKey =
  | "voucherNo"
  | "documentDate"
  | "partyCode"
  | "partyName"
  | "paymentType"
  | "remarks"
  | "currency"
  | "exchangeRate"
  | "amount"
  | "disburseAmount"
  | "status"
  | "createdBy"
  | "createdAt"
  | "updatedBy"
  | "updatedAt";

export type DisbursementPaymentMethod =
  "Bank Transfer" | "Check" | "Debit Memo" | "E-Wallet" | "InstaPay" | "Manager's Check" | "PESONet" | (string & {});

/** Payment Type classification. "Cash" is the only cash classification; no Payment Type name is treated as cash. */
export type DisbursementPaymentClassification = "Cash" | "Bank Transfer" | "Check" | "Debit Memo" | "Digital Wallet";

export type DisbursementType = "Vendor Payment" | "Operating Expense" | "Reimbursement" | "Capital Expenditure" | (string & {});

export type VoucherCurrency = "PHP" | "USD" | (string & {});

export type WorkflowStep = "details" | "entries" | "review";

export type DisbursementVoucherActionMode = "add" | "edit" | "view";

export type DisbursementVoucherActionPageState = ReturnType<typeof useDisbursementVoucherActionPage>;

export type DisbursementVoucherStatusFilter = "all" | Exclude<DisbursementVoucherStatus, "Open">;

export type DisbursementVoucherPartyDropdownOption = AppAdvancedDropdownOption & {
  defaultPurchaseInputVatTaxSourceKey?: string;
  defaultPurchaseEwtTaxSourceKey?: string;
  defaultTaxTreatment?: "Gross Up" | "Inclusive" | "None";
  defaultSalesOutputVatTaxSourceKey?: string;
  defaultSalesCwtTaxSourceKey?: string;
  defaultPaymentTypeId?: string;
  defaultPaymentTypeName?: string;
  defaultBank?: string;
  defaultBankAccountNo?: string;
  vatCode?: string;
  atcCode?: string;
};

export type DisbursementVoucherLookupValues = {
  costCenter?: string;
  partyCode?: string;
  partyName?: string;
  paymentMethod?: string;
  projectCode?: string;
  projectName?: string;
};

export type DisbursementVoucherHistoryEntry = {
  id: string;
  action: string;
  actor: string;
  createdAt: string;
  description: string;
  status: DisbursementVoucherStatus;
};

export type DisbursementVoucherCopySource =
  | "Accounts Payable Voucher"
  | "Advances to Suppliers"
  | "Cash Advance"
  | "Cash Advance Liquidation"
  | "Cash Advance Multiple Entry"
  | "Cash Advance Multiple Entry Liquidation"
  | "Petty Cash Voucher"
  | "Petty Cash Replenishment"
  | "Revolving Fund"
  | "Revolving Fund Replenishment"
  | "Revolving Fund Return"
  | "Purchase Order"
  | "Purchase Journal"
  | "Receiving Report"
  | (string & {});

export type DisbursementVoucherPaymentDetails = {
  bankAccountCode: string;
  bankAccountName: string;
  bankAccountNo: string;
  bankAccountTitle: string;
  bankBranch: string;
  bankName: string;
  checkDate: string;
  checkNo: string;
  checkStatus?: string;
  isMultiCheckNumber?: boolean;
  payee?: string;
  paymentReferenceNo: string;
  transferAccountName?: string;
  transferAccountNo?: string;
  transferToBank?: string;
  transferTo?: string;
};

export type DisbursementVoucherBankAccount = {
  id: string;
  accountCode: string;
  accountTitle: string;
  bankName: string;
  branch: string;
  accountName: string;
  accountNo: string;
  isDefault?: boolean;
  seriesDigits?: string;
  seriesEnd?: string;
  seriesStart?: string;
};

export type DisbursementVoucherPaymentAccount = {
  paymentType: DisbursementPaymentMethod;
  type: DisbursementPaymentClassification;
  status?: "Active" | "Inactive";
  accountCode?: string;
  accountTitle?: string;
  withBank?: boolean;
};

export type DisbursementTransactionRecord = {
  id: string;
  transactionNo: string;
  payee: string;
  purpose: string;
  department: string;
  projectName?: string;
  requestedBy: string;
  transactionDate: string;
  paymentDueDate: string;
  amount: number;
  currency: VoucherCurrency;
  exchangeRate?: string | number;
  paymentMethod: DisbursementPaymentMethod;
  disbursementType: DisbursementType;
  status: DisbursementVoucherStatus;
  costCenter: string;
  accountingEntries?: DisbursementLineEntry[];
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
};

export type DisbursementLineEntry = {
  id: string;
  copiedFrom?: "Cash Advance" | "Cash Advance Reimbursement" | "Fund";
  /** Available Cash Advance amount when copied (release or reimbursement); the row Amount cannot exceed it. */
  cashAdvanceAvailableAmount?: number;
  accountCode: string;
  accountName: string;
  disbursementType?: string;
  checkDate?: string;
  checkNo?: string;
  checkStatus?: string;
  partyCode?: string;
  partyName?: string;
  responsibilityCenter?: string;
  responsibilityCenterId?: string;
  refId?: string;
  /** Typed Copy From link of this line (refId is display text only). */
  source?: PaymentVoucherLineSource;
  requestForPaymentScheduleId?: string;
  vatType?: string;
  vatTypeId?: string;
  atcCode?: string;
  particulars: string;
  remarks?: string;
  debit: number;
  credit: number;
  taxRate: string;
  taxDetails: DisbursementTaxDetails;
  disbursementTypeId?: string;
  atcId?: string | number;
  status: "Balanced" | "Pending";
};

export type DisbursementTaxDetails = {
  code: string;
  name: string;
  responsibilityCenter: string;
  refId: string;
  vatType: string;
  grossAmount: number;
  netAmount: number;
  vatCode: string;
  vatPercent: number;
  vatAmount: number;
  atcCode: string;
  atcTreatment?: AtcTreatment;
  atcPercent: number;
  atcAmount: number;
  amount: number;
};

export type DisbursementAttachment = TransactionAttachment;

export type DisbursementVoucherFileAttachmentFieldsProps = {
  attachments: DisbursementAttachment[];
  isReadonly: boolean;
  inputName?: string;
  uploadTitle?: string;
  onAttachmentsChange: (attachments: DisbursementAttachment[]) => void;
};

export type DisbursementVoucherRecord = {
  id: string;
  branchUnitId?: number | null;
  journalEntryNo?: string | null;
  transactionId: string;
  voucherNo: string;
  temporaryTransactionNo?: string | null;
  voucherDate: string;
  paymentMethod: DisbursementPaymentMethod;
  disbursementType: DisbursementType;
  currency: VoucherCurrency;
  exchangeRate?: string | number;
  costCenter: string;
  projectCode?: string | null;
  projectName?: string;
  partyCode: string;
  partyName: string;
  amount: number;
  disburseAmount?: number;
  taxRate: string;
  taxDetails: DisbursementTaxDetails;
  remarks: string;
  /** Copy From module, derived by the backend from the line links (not stored). */
  sourceModule: PaymentVoucherSourceModule | "";
  /** Cash Advance this voucher reimburses (Cash Advance Reimbursement Copy From). */
  cashAdvanceReimbursementId?: string;
  /** Fund this voucher establishes or increases (Copy From Fund). */
  fundId?: string;
  fundSourcePurpose?: "ESTABLISHMENT" | "INCREASE";
  voucherReferenceNo: string;
  invoiceReferenceNo: string;
  paymentDueDate: string;
  paymentDetails: DisbursementVoucherPaymentDetails;
  preparedBy: string;
  lineEntries: DisbursementLineEntry[];
  journalEntries?: Array<{
    accountCode: string; accountTitle: string; particulars?: string | null;
    partyCode?: string | null; partyName?: string | null;
    responsibilityCenter?: string | null; responsibilityCenterId?: string | null; refNo?: string | null;
    vatType?: string | null; atcCode?: string | null;
    debit: number; credit: number;
  }>;
  attachments: DisbursementAttachment[];
  status: DisbursementVoucherStatus;
  history: DisbursementVoucherHistoryEntry[];
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
};

export type DisbursementVoucherPreviewRow = {
  transaction: DisbursementTransactionRecord;
  voucher?: DisbursementVoucherRecord;
};

export type DisbursementVoucherStoreState = {
  previewRows: DisbursementVoucherPreviewRow[];
  transactions: DisbursementTransactionRecord[];
  vouchers: DisbursementVoucherRecord[];
  addTransaction: (transaction: DisbursementTransactionRecord) => void;
  updateTransaction: (transaction: DisbursementTransactionRecord, reason?: string) => void;
  addVoucher: (voucher: DisbursementVoucherRecord) => void;
  updateVoucher: (voucher: DisbursementVoucherRecord, reason?: string) => void;
  deleteVoucher: (voucherId: string) => void;
  isLoading: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
  refreshRecords: () => void;
};

export type DisbursementVoucherFormValues = {
  transactionId: string;
  voucherNo: string;
  voucherDate: string;
  paymentMethod: DisbursementPaymentMethod | "";
  disbursementType: DisbursementType | "";
  currency: VoucherCurrency;
  exchangeRate: string;
  costCenter: string;
  projectCode: string;
  projectName: string;
  partyCode: string;
  partyName: string;
  amount: string;
  taxRate: string;
  taxDetails: DisbursementTaxDetails;
  remarks: string;
  /** Copy From module, derived by the backend from the line links (not stored). */
  sourceModule: PaymentVoucherSourceModule | "";
  /** Cash Advance this voucher reimburses (Cash Advance Reimbursement Copy From). */
  cashAdvanceReimbursementId?: string;
  /** Fund this voucher establishes or increases (Copy From Fund). */
  fundId?: string;
  fundSourcePurpose?: "ESTABLISHMENT" | "INCREASE";
  voucherReferenceNo: string;
  invoiceReferenceNo: string;
  paymentDueDate: string;
  paymentDetails: DisbursementVoucherPaymentDetails;
  preparedBy: string;
  status: DisbursementVoucherStatus;
  lineEntries: DisbursementLineEntry[];
  attachments: DisbursementAttachment[];
};

export type DisbursementVoucherEntryDraft = {
  accountCode: string;
  accountName: string;
  partyCode?: string;
  partyName?: string;
  responsibilityCenter?: string;
  refId?: string;
  vatType?: string;
  atcCode?: string;
  particulars?: string;
  remarks?: string;
  debit: string;
  credit: string;
  taxRate: string;
  taxDetails: DisbursementTaxDetails;
};

export type DisbursementVoucherAccountingGridSession = {
  entryDraft: DisbursementVoucherEntryDraft;
  mode: "add" | "edit";
  values: DisbursementVoucherFormValues;
};

export type DisbursementVoucherPaymentErrorField =
  "bankAccountCode" | "bankAccountNo" | "checkDate" | "checkNo" | "payee" | "transferAccountNo" | "transferToBank";

export type DisbursementVoucherFormErrors = Partial<
  Record<
    | keyof Omit<DisbursementVoucherFormValues, "lineEntries" | "attachments">
    | DisbursementVoucherPaymentErrorField
    | "attachments"
    | "lineEntries"
    | "entryDraft",
    string
  >
>;

export type DisbursementVoucherCopyFromRecord = {
  id: string;
  source: DisbursementVoucherCopySource;
  sourceNo: string;
  documentDate: string;
  transactionId: string;
  partyCode: string;
  partyName: string;
  amount: string;
  remarks: string;
  templateValues: DisbursementVoucherFormValues;
};

export type DisbursementVoucherFieldUpdater<TValues> = <TKey extends keyof TValues>(field: TKey, value: TValues[TKey]) => void;

export type DisbursementVoucherActionHeaderProps = {
  /** Amount the approval rule is matched against for the save confirmation. */
  approvalAmount?: number;
  copyFromRecords?: AppCopyFromRecord[];
  copyFromSources?: string[];
  isCopyFromLoading?: boolean;
  partyName?: string;
  hasDiscardableChanges: boolean;
  mode: DisbursementVoucherActionMode;
  isSubmitting?: boolean;
  returnLink?: string;
  /** Extra view-mode header actions, such as the check release menu. */
  viewActions?: ReactNode;
  transaction?: DisbursementTransactionRecord;
  voucher?: DisbursementVoucherRecord;
  pendingSubmitStatus: DisbursementVoucherStatus | null;
  onBack?: () => void;
  onDiscard?: () => void;
  onCancelSubmit: () => void;
  /** approveNow: the final approver chose Save and Approve. */
  onConfirmSubmit: (approveNow?: boolean) => void;
  onCopyFrom?: (recordIds: string[]) => void;
  onCopyFromRefresh?: () => Promise<unknown> | void;
  onCopyFromOpen?: () => Promise<unknown> | void;
  onPreview?: (format: VoucherReportPreviewFormat) => void;
  onSaveDraft?: () => void;
  onSubmit?: () => void;
  onSubmitForApproval?: () => void;
};

export type DisbursementVoucherDetailsFormProps = {
  bankInformation?: ReactNode;
  canAddPartyName: boolean;
  canAddPaymentType: boolean;
  canAddProjectName: boolean;
  errors: DisbursementVoucherFormErrors;
  currencyOptions: AppAdvancedDropdownOption[];
  isExchangeRateLoading: boolean;
  isCopyLocked?: boolean;
  isReadonly: boolean;
  isTransactionNumberReadonly: boolean;
  partyOptions?: AppAdvancedDropdownOption[];
  paymentTypeOptions?: AppAdvancedDropdownOption[];
  paymentTypeRecords?: AppPaymentTypeRecord[];
  projectOptions?: AppAdvancedDropdownOption[];
  values: DisbursementVoucherFormValues;
  onOpenPartyNameDrawer: () => void;
  onOpenPaymentTypeDrawer: () => void;
  onOpenProjectNameDrawer: () => void;
  onPartyChange: (partyCode: string, partyName: string) => void;
  onCurrencyChange: (currencyCode: string) => void;
  onPaymentTypeChange: (paymentMethod: string) => void;
  onUpdateField: DisbursementVoucherFieldUpdater<DisbursementVoucherFormValues>;
};

export type DisbursementVoucherPaymentFieldsProps = {
  bankAccounts: DisbursementVoucherBankAccount[];
  canAddBankAccount: boolean;
  errors: DisbursementVoucherFormErrors;
  isMultiCheckNumber: boolean;
  isReadonly: boolean;
  paymentType: string;
  paymentTypeRecord: AppPaymentTypeRecord | null;
  values: DisbursementVoucherFormValues;
  onOpenBankAccountDrawer: () => void;
  onUpdateBankAccount: (accountCode: string) => void;
  onUpdatePaymentDetails: (nextDetails: Partial<DisbursementVoucherFormValues["paymentDetails"]>) => void;
};

export type DisbursementVoucherBankInformationFieldsProps = DisbursementVoucherPaymentFieldsProps & {
  paymentTypeRecords: AppPaymentTypeRecord[];
};

export type DisbursementVoucherReportPreviewProps = {
  isOpen: boolean;
  values: DisbursementVoucherFormValues;
  onClose: () => void;
};

export type DisbursementVoucherGeneratedAccount = {
  accountCode: string;
  accountName: string;
};

export type DisbursementVoucherGeneratedAccountOptions = {
  cashAccount?: DisbursementVoucherGeneratedAccount | null;
  inputVatAccount?: DisbursementVoucherGeneratedAccount | null;
  withholdingTaxAccount?: DisbursementVoucherGeneratedAccount | null;
};

export type DisbursementVoucherLinkedReferenceOptions = {
  referenceText: string;
  isReimbursement?: boolean;
  sourceCashAdvanceNo?: string;
  sourceDocument?: { type: "CV" | "DV" | "JV"; id?: string };
  receiptType?: "OR" | "AR" | "CR";
  receiptId?: string;
  currentDocumentNo?: string;
  rows: ModuleReferenceRow[];
};

export type DisbursementVoucherWorkflowDocument = { id?: string; no?: string };
export type DisbursementVoucherReportContext = {
  companyName?: string | null;
  companyAddress?: string | null;
  companyTin?: string | null;
  companyContactNumber?: string | null;
  companyWebsite?: string | null;
  companyLogoUrl?: string | null;
  purchaseRequestReferenceNo?: string | null;
};
