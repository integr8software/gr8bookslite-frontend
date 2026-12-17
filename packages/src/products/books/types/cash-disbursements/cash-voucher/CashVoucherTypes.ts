import type { PaymentVoucherLineSource, PaymentVoucherSourceModule } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { VoucherReportPreviewFormat } from "@gr8books/frontend/shared/types/reports/ReportTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { useCashVoucherPreviewTable } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucher";
import type { useCashVoucherActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherActionPage";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import type { ReactNode } from "react";

export type CashVoucherStatus = "Open" | "Draft" | "For Approval" | "Posted" | "Disapproved" | "Cancelled" | "Closed";

export type CashVoucherLookupValues = {
  costCenter?: string;
  partyCode?: string;
  partyName?: string;
  projectCode?: string;
  projectName?: string;
};

export type CashVoucherDisplayStatus = CashVoucherStatus;
export type CashVoucherPreviewTableState = ReturnType<typeof useCashVoucherPreviewTable>;

export type CashVoucherListColumnId =
  | "voucherNo"
  | "documentDate"
  | "partyCode"
  | "partyName"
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

export type CashVoucherListColumnConfig = {
  id: CashVoucherListColumnId | "actions";
  label: string;
  width: number;
  defaultVisible: boolean;
  protected: boolean;
};

export type CashVoucherAccountingColumnId =
  | "accountCode"
  | "atcCode"
  | "accountName"
  | "partyCode"
  | "partyName"
  | "particulars"
  | "refId"
  | "responsibilityCenter"
  | "responsibilityCenterCode"
  | "vatType"
  | "debit"
  | "credit";

export type CashVoucherDetailColumnId =
  | "disbursementType"
  | "amount"
  | "grossAmount"
  | "netAmount"
  | "vatCode"
  | "vatPercent"
  | "vatAmount"
  | "atcCode"
  | "atcTreatment"
  | "atcPercent"
  | "atcAmount"
  | "disburseAmount"
  | "partyCode"
  | "partyName"
  | "particulars"
  | "responsibilityCenter"
  | "responsibilityCenterCode"
  | "refId";

export type CashVoucherEntryColumnConfig<TId extends string> = {
  id: TId;
  label: string;
  width: number;
  defaultVisible: boolean;
  protected: boolean;
};

/** Name of the Payment Type (classified Cash) the voucher is paid with. */
export type CashVoucherPaymentMethod = string;

export type CashVoucherPaymentClassification = "Cash";

export type CashVoucherType = "Vendor Payment" | "Operating Expense" | "Reimbursement" | "Capital Expenditure" | (string & {});

export type VoucherCurrency = "PHP" | "USD" | (string & {});

export type CashVoucherFormMode = "add" | "edit" | "view";

export type CashVoucherConfirmationAction =
  | "save"
  | "draft"
  | "update"
  | "approve"
  | "disapprove"
  | "returnDraft"
  | "undoApprove"
  | "undoApproval"
  | "undoDisapprove"
  | "undoDisapproval"
  | "undoCancel"
  | "cancel"
  | "deleteDraft";

export type CashVoucherConfirmationDialogConfig = {
  title: string;
  confirmLabel: string;
  cancelLabel?: string;
  description?: string;
  pendingLabel: string;
  iconTone: "save" | "update" | "approve" | "disapprove" | "undo" | "cancel";
  tone?: "question" | "success" | "danger" | "warning";
};

export type CashVoucherActionPageState = ReturnType<typeof useCashVoucherActionPage>;

export type CashVoucherPartyDropdownOption = AppAdvancedDropdownOption & {
  defaultPurchaseInputVatTaxSourceKey?: string;
  defaultPurchaseEwtTaxSourceKey?: string;
  defaultTaxTreatment?: "Gross Up" | "Inclusive" | "None";
  defaultSalesOutputVatTaxSourceKey?: string;
  defaultSalesCwtTaxSourceKey?: string;
  vatCode?: string;
  atcCode?: string;
  atcId?: string;
};

export type CashVoucherHistoryEntry = {
  id: string;
  action: string;
  actor: string;
  createdAt: string;
  description: string;
  status: CashVoucherStatus;
};

export type CashVoucherCopySource =
  | "Accounts Payable Voucher"
  | "Advances to Suppliers"
  | "Cash Advance"
  | "Petty Cash Replenishment"
  | "Revolving Fund Replenishment"
  | "Purchase Order"
  | "Purchase Journal"
  | "Receiving Report"
  | (string & {});

export type CashVoucherPaymentDetails = {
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

export type CashVoucherBankAccount = {
  id: string;
  accountCode: string;
  accountTitle: string;
  bankName: string;
  branch: string;
  accountName: string;
  accountNo: string;
};

export type CashVoucherPaymentAccount = {
  paymentType: CashVoucherPaymentMethod;
  type: CashVoucherPaymentClassification;
  status?: "Active" | "Inactive";
  accountCode?: string;
  accountTitle?: string;
  withBank?: boolean;
};

export type CashVoucherTransactionRecord = {
  id: string;
  transactionNo: string;
  payee: string;
  purpose: string;
  department: string;
  projectCode?: string;
  projectName?: string;
  requestedBy: string;
  transactionDate: string;
  paymentDueDate: string;
  amount: number;
  currency: VoucherCurrency;
  exchangeRate?: string | number;
  paymentMethod: CashVoucherPaymentMethod;
  disbursementType: CashVoucherType;
  status: CashVoucherStatus;
  costCenter: string;
  accountingEntries?: CashVoucherLineEntry[];
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
};

export type CashVoucherLineEntry = {
  id: string;
  copiedFrom?: "Cash Advance" | "Cash Advance Reimbursement" | "Fund";
  /** Available Cash Advance amount when copied (release or reimbursement); the row Amount cannot exceed it. */
  cashAdvanceAvailableAmount?: number;
  sourceDocumentId?: string;
  sourceDocumentName?: string;
  isOcrGenerated?: boolean;
  accountCode: string;
  accountName: string;
  disbursementType?: string;
  disbursementTypeId?: string;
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
  vatType?: string;
  vatTypeId?: string;
  atcId?: string;
  atcCode?: string;
  particulars: string;
  remarks?: string;
  debit: number;
  credit: number;
  taxRate: string;
  taxDetails: CashVoucherTaxDetails;
  status: "Balanced" | "Pending";
};

export type CashVoucherTaxDetails = {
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

export type CashVoucherAttachment = TransactionAttachment;

export type CashVoucherFileAttachmentFieldsProps = {
  attachments: CashVoucherAttachment[];
  isReadonly: boolean;
  inputName?: string;
  uploadTitle?: string;
  onAttachmentsChange: (attachments: CashVoucherAttachment[]) => void;
  onOcrApply?: (attachments: CashVoucherAttachment[]) => void;
};

export type CashVoucherRecord = {
  id: string;
  journalEntryNo?: string | null;
  transactionId: string;
  voucherNo: string;
  voucherDate: string;
  temporaryTransactionNo?: string | null;
  paymentMethod: CashVoucherPaymentMethod;
  disbursementType: CashVoucherType;
  currency: VoucherCurrency;
  exchangeRate?: string | number;
  costCenter: string;
  projectCode?: string;
  projectName?: string;
  partyCode: string;
  partyName: string;
  amount: number;
  disburseAmount?: number;
  taxRate: string;
  taxDetails: CashVoucherTaxDetails;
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
  paymentDetails: CashVoucherPaymentDetails;
  preparedBy: string;
  lineEntries: CashVoucherLineEntry[];
  journalEntries?: Array<{
    accountCode: string; accountTitle: string; particulars?: string | null;
    partyCode?: string | null; partyName?: string | null;
    responsibilityCenter?: string | null; responsibilityCenterId?: string | null; refNo?: string | null;
    vatType?: string | null; atcCode?: string | null;
    debit: number; credit: number;
  }>;
  attachments: CashVoucherAttachment[];
  status: CashVoucherStatus;
  history: CashVoucherHistoryEntry[];
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
};

export type CashVoucherPreviewRow = {
  transaction: CashVoucherTransactionRecord;
  voucher?: CashVoucherRecord;
};

export type CashVoucherStoreState = {
  previewRows: CashVoucherPreviewRow[];
  transactions: CashVoucherTransactionRecord[];
  vouchers: CashVoucherRecord[];
  addTransaction: (transaction: CashVoucherTransactionRecord) => void;
  updateTransaction: (transaction: CashVoucherTransactionRecord, reason?: string) => void;
  addVoucher: (voucher: CashVoucherRecord) => void;
  updateVoucher: (voucher: CashVoucherRecord, reason?: string) => void;
  deleteVoucher: (voucherId: string) => void;
  isLoading: boolean;
  lastSyncedAt: number;
  isMutating: boolean;
  refreshRecords: () => void;
};

export type CashVoucherFormValues = {
  transactionId: string;
  voucherNo: string;
  voucherDate: string;
  paymentMethod: CashVoucherPaymentMethod | "";
  disbursementType: CashVoucherType | "";
  currency: VoucherCurrency;
  exchangeRate: string;
  costCenter: string;
  projectCode: string;
  projectName: string;
  partyCode: string;
  partyName: string;
  amount: string;
  taxRate: string;
  taxDetails: CashVoucherTaxDetails;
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
  paymentDetails: CashVoucherPaymentDetails;
  preparedBy: string;
  status: CashVoucherStatus;
  lineEntries: CashVoucherLineEntry[];
  attachments: CashVoucherAttachment[];
};

export type CashVoucherEntryDraft = {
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
  taxDetails: CashVoucherTaxDetails;
};

export type CashVoucherAccountingGridSession = {
  entryDraft: CashVoucherEntryDraft;
  mode: "add" | "edit";
  values: CashVoucherFormValues;
};

export type CashVoucherFormErrors = Partial<
  Record<keyof Omit<CashVoucherFormValues, "lineEntries" | "attachments"> | "attachments" | "lineEntries" | "entryDraft", string>
>;

export type CashVoucherCopyFromRecord = {
  id: string;
  source: CashVoucherCopySource;
  sourceNo: string;
  documentDate: string;
  transactionId: string;
  partyCode: string;
  partyName: string;
  amount: string;
  remarks: string;
  templateValues: CashVoucherFormValues;
};

export type CashVoucherFieldUpdater<TValues> = <TKey extends keyof TValues>(field: TKey, value: TValues[TKey]) => void;

export type CashVoucherActionHeaderProps = {
  /** Amount the approval rule is matched against for the save confirmation. */
  approvalAmount?: number;
  copyFromRecords?: AppCopyFromRecord[];
  copyFromSources?: string[];
  isCopyFromLoading?: boolean;
  partyName?: string;
  hasApprovalSetup?: boolean;
  hasDiscardableChanges: boolean;
  mode: CashVoucherFormMode;
  isSubmitting?: boolean;
  returnLink?: string;
  /** Extra view-mode header actions, such as the cash release menu. */
  viewActions?: ReactNode;
  transaction?: CashVoucherTransactionRecord;
  voucher?: CashVoucherRecord;
  pendingSubmitStatus: CashVoucherStatus | null;
  onBack?: () => void;
  onDiscard?: () => void;
  onCancelSubmit: () => void;
  onConfirmSubmit: () => void;
  onCopyFrom?: (recordIds: string[]) => void;
  onCopyFromRefresh?: () => Promise<unknown> | void;
  onCopyFromOpen?: () => Promise<unknown> | void;
  onPreview?: (format: VoucherReportPreviewFormat) => void;
  onSaveDraft?: () => void;
  onSubmit?: () => void;
  onUpdateStatus?: (status: CashVoucherStatus, reason?: string) => void;
};

export type CashVoucherDetailsFormProps = {
  /** The account this voucher credits; defaults to Cash Voucher Settings. */
  cashAccountCode?: string;
  cashAccountOptions?: AppAdvancedDropdownOption[];
  onCashAccountChange?: (accountCode: string) => void;
  canAddPartyName: boolean;
  canAddProjectName: boolean;
  errors: CashVoucherFormErrors;
  currencyOptions: AppAdvancedDropdownOption[];
  isExchangeRateLoading: boolean;
  isReadonly: boolean;
  isTransactionNumberReadonly: boolean;
  values: CashVoucherFormValues;
  onOpenPartyNameDrawer: () => void;
  onOpenProjectNameDrawer: () => void;
  onPartyChange: (partyCode: string, partyName: string) => void;
  onCurrencyChange: (currencyCode: string) => void;
  onUpdateField: CashVoucherFieldUpdater<CashVoucherFormValues>;
};

export type CashVoucherReportPreviewProps = {
  isOpen: boolean;
  values: CashVoucherFormValues;
  onClose: () => void;
};

export type CashVoucherPdfText = string | Array<string | { text: string; bold?: boolean }>;

export type CashVoucherGeneratedAccount = {
  accountCode: string;
  accountName: string;
};

export type CashVoucherGeneratedAccountOptions = {
  cashAccount?: CashVoucherGeneratedAccount | null;
  inputVatAccount?: CashVoucherGeneratedAccount | null;
  withholdingTaxAccount?: CashVoucherGeneratedAccount | null;
};

export type CashVoucherDisbursementType = {
  accountId: string;
  accountCode: string;
  accountTitle: string;
};

export type CashVoucherDefaultAccounts = {
  defaultCashAccount: CashVoucherDisbursementType;
  creditAccount?: CashVoucherDisbursementType;
};

export type CashVoucherWorkflowDocument = { id?: string; no?: string };

export type CashVoucherLinkedReferenceOptions = {
  referenceText: string;
  isReimbursement?: boolean;
  sourceCashAdvanceNo?: string;
  sourceDocument?: { type: "CV" | "DV" | "JV"; id?: string };
  receiptType?: "OR" | "AR" | "CR";
  receiptId?: string;
  currentDocumentNo?: string;
  rows: ModuleReferenceRow[];
};
