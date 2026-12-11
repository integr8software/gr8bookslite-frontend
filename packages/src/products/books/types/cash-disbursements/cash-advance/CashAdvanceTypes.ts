import type { CashAdvanceLimitEvaluation, CashAdvanceLimitSummary } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceLimitTypes";
import type { DisbursementAttachment } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import type { ReactNode } from "react";
import type {
  useCashAdvanceActionForm,
  useCashAdvanceTable,
} from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvance";

export type CashAdvanceActionMode = "add" | "edit" | "view";
export type CashAdvanceSubmitConfirmationAction = "save" | "draft";

export type CashAdvanceStatus = "Open" | "Draft" | "For Approval" | "Saved" | "Disapproved" | "Cancelled" | "Closed";

export type CashAdvanceEmployeeOption = {
  totalCashAdvance?: string;
  cashAdvanceBalance: string;
  cashAdvanceLimit: string;
  partyCode: string;
  partyName: string;
  defaultResponsibilityCenterName?: string;
};

/** One-line view of a Cash Advance (one Advance Recipient per request) for tables, reports and approval. */
export type CashAdvanceItem = {
  id: string;
  partyCode: string;
  partyName: string;
  disbursementTypeId?: string;
  disbursementType?: string;
  cashAdvanceBalance: string;
  cashAdvanceLimit: string;
  particulars: string;
  amount: string;
  approvedAmount?: string | null;
  responsibilityCenter: string;
};

export type CashAdvanceRowApproval = { detailId: string; approvedAmount: string };

export type CashAdvanceRowApprovalState = {
  readOnly?: boolean;
  amounts: Record<string, string>;
  errors: Record<string, string | undefined>;
  disabled: boolean;
  onChange: (detailId: string, value: string) => void;
};

export type CashAdvanceAccountingEntry = {
  id: string;
  accountCode: string;
  accountTitle: string;
  debit: string;
  credit: string;
  partyCode: string;
  partyName: string;
  particulars: string;
  responsibilityCenter: string;
};

export type CashAdvanceAccountingColumnId =
  | "partyName"
  | "accountCode"
  | "accountTitle"
  | "debit"
  | "credit"
  | "particulars";

export type CashAdvanceFormValues = {
  cashAdvanceTypeId?: string;
  expectedEventDate?: string;
  actualEventDate?: string;
  expectedEventAt?: string;
  actualEventAt?: string;
  accountCode: string;
  accountTitle: string;
  disbursementTypeId?: string;
  attachments: DisbursementAttachment[];
  costCenter: string;
  currency: string;
  documentDate: string;
  liquidationDueDate?: string;
  // Exact liquidation due instant (ISO); empty until the fund release posts for a fund-release basis.
  liquidationDueAt?: string;
  releasedAt?: string;
  dueDateBasis?: string;
  liquidationTermId?: string;
  liquidationTermName?: string;
  dateNeededAt?: string;
  exchangeRate: string;
  accountingEntries: CashAdvanceAccountingEntry[];
  // Advance Recipient: the employee accountable for the funds.
  partyCode: string;
  partyName: string;
  // Requestor: who files the request.
  requestorCode: string;
  requestorName: string;
  amount: string;
  approvedAmount?: string | null;
  particulars: string;
  responsibilityCenter: string;
  cashAdvanceBalance: string;
  cashAdvanceLimit: string;
  projectCode: string;
  projectName: string;
  paymentMethod: string;
  fromBankId: string;
  fromAccountNo: string;
  toBank: string;
  toAccountNo: string;
  projectRef?: string;
  contractNo: string;
  remarks: string;
  status: CashAdvanceStatus;
  totalAmount: string;
  transNo: string;
};

export type CashAdvanceRecord = {
  cashAdvanceTypeId?: string;
  cashAdvanceTypeName?: string;
  expectedEventDate?: string;
  actualEventDate?: string;
  expectedEventAt?: string;
  actualEventAt?: string;
  approvalAmountEnabled?: boolean;
  id: string;
  transNo: string;
  documentDate: string;
  liquidationDueDate?: string;
  // Exact liquidation due instant (ISO); empty until the fund release posts for a fund-release basis.
  liquidationDueAt?: string;
  releasedAt?: string;
  dueDateBasis?: string;
  liquidationTermId?: string;
  liquidationTermName?: string;
  dateNeededAt?: string;
  partyCode: string;
  partyName: string;
  requestorCode?: string;
  requestorName?: string;
  particulars?: string;
  approvedAmount?: string | null;
  projectCode?: string;
  projectName?: string;
  paymentMethod?: string;
  fromBankId?: string;
  fromAccountNo?: string;
  toBank?: string;
  toAccountNo?: string;
  projectRef?: string;
  accountCode: string;
  accountTitle: string;
  disbursementTypeId?: string;
  costCenter: string;
  currency?: string;
  exchangeRate?: string | number;
  amount: number;
  remarks: string;
  status: CashAdvanceStatus;
  displayStatus?: string;
  hasActiveVoucherUsage?: boolean;
  /** Employee and type limit evaluation captured at submission; null for drafts and older records. */
  limitEvaluation?: CashAdvanceLimitEvaluation | null;
  liquidationProgress?: string;
  settlementStatus?: string;
  settlementOutstanding?: string | null;
  canManuallyClose?: boolean;
  formValues?: CashAdvanceFormValues;
  createdAt?: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
};

export type CashAdvanceFormErrors = Partial<Record<keyof CashAdvanceFormValues, string>>;
export type CashAdvanceFormController = ReturnType<typeof useCashAdvanceActionForm>;
export type CashAdvanceTableState = ReturnType<typeof useCashAdvanceTable>;

export type CashAdvanceReportPreviewProps = {
  isOpen: boolean;
  onClose: () => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  values: CashAdvanceFormValues;
  company?: WorkspaceCompanyRecord;
  signatories: FormSignatoryRow[];
};

export type CashAdvanceTab = "items" | "accounting";
export type CashAdvanceDetailsTab = "details" | "attachment";

export type CashAdvanceStoreState = {
  entries: CashAdvanceRecord[];
  isLoading: boolean;
  lastSyncedAt: number;
  refreshRecords: () => void;
  updateEntryStatus: (record: CashAdvanceRecord, status: CashAdvanceStatus, reason?: string) => void;
  deleteEntry?: (record: CashAdvanceRecord) => void;
};

export type CashAdvanceEntrySectionProps = {
  statusSection?: ReactNode;
  historySection?: ReactNode;
  isView?: boolean;
  recordId?: string;
  transactionNo?: string;
  releaseSection?: ReactNode;
  recipientSection: ReactNode;
  accountCode?: string;
  accountTitle?: string;
  remarks?: string;
  line: CashAdvanceItem;
};

export type CashAdvanceRecipientFieldsProps = {
  values: CashAdvanceFormValues;
  errors: CashAdvanceFormErrors;
  isReadonly: boolean;
  rowApproval?: CashAdvanceRowApprovalState;
  approvalRowId: string;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  onSelectRecipient: (employee: CashAdvanceEmployeeOption | null, previous?: CashAdvanceEmployeeOption) => void;
  onUpdateField: <Key extends keyof CashAdvanceFormValues>(key: Key, value: CashAdvanceFormValues[Key]) => void;
  onOpenRecipientDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  /** Live employee and type limit evaluation (add/edit). */
  limitSummary?: CashAdvanceLimitSummary | null;
  isLimitSummaryLoading?: boolean;
  isLimitSummaryError?: boolean;
  /** Evaluation recorded at submission (view). */
  limitEvaluation?: CashAdvanceLimitEvaluation | null;
};

export type CashAdvanceAccountingEntryTableProps = {
  employeeOptions: CashAdvanceEmployeeOption[];
  isReadonly: boolean;
  rows: CashAdvanceAccountingEntry[];
  onAddRows: (count: number) => void;
  onOpenPartyDrawer: (rowId: string) => void;
  onOpenResponsibilityCenterDrawer: (rowId: string) => void;
  onRowsChange: (rows: CashAdvanceAccountingEntry[]) => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
};

export type CashAdvanceAccountingColumnsParams = {
  employeeOptions: CashAdvanceEmployeeOption[];
  isReadonly: boolean;
  onOpenAccountingPartyDrawer: (rowId: string) => void;
  onOpenAccountingResponsibilityCenterDrawer: (rowId: string) => void;
  onUpdateEntry: (rowId: string, updates: Partial<CashAdvanceAccountingEntry>) => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
};

export type CashAdvanceWorkflowDocument = { id?: string; no?: string };
