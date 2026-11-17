import type { DisbursementAttachment } from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import type { ReactNode } from "react";
import type {
  useCashAdvanceActionForm,
  useCashAdvanceTable,
} from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvance";

export type CashAdvanceActionMode = "add" | "edit" | "view";
export type CashAdvanceSubmitConfirmationAction = "save" | "draft";

export type CashAdvanceStatus = "Open" | "Draft" | "For Approval" | "Saved" | "Disapproved" | "Cancelled" | "Closed";

export type CashAdvanceEmployeeOption = {
  totalCashAdvance?: string;
  cashAdvanceBalance: string;
  cashAdvanceLimit: string;
  partyCode: string;
  partyName: string;
  employeeAdvanceDisbursementTypeId?: string;
  defaultResponsibilityCenterName?: string;
};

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
  items: CashAdvanceItem[];
  accountingEntries: CashAdvanceAccountingEntry[];
  partyCode: string;
  partyName: string;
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

export type CashAdvanceFormErrors = Partial<Record<keyof CashAdvanceFormValues | "items", string>>;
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
  rowApproval?: CashAdvanceRowApprovalState;
  originalItems?: CashAdvanceItem[];
  releaseSection?: ReactNode;
  canAddDisbursementType: boolean;
  accountCode?: string;
  accountTitle?: string;
  remarks?: string;
  error?: string;
  itemError?: string;
  disbursementTypeError?: string;
  accountingRows?: CashAdvanceAccountingEntry[];
  isReadonly: boolean;
  rows: CashAdvanceItem[];
  onAccountingRowsChange?: (rows: CashAdvanceAccountingEntry[]) => void;
  onAddAccountingRows?: (count: number) => void;
  onAddRows: (count: number) => void;
  onAddDisbursementType: (rowId: string) => void;
  onOpenAccountingPartyDrawer?: (rowId: string) => void;
  onOpenAccountingResponsibilityCenterDrawer?: (rowId: string) => void;
  onOpenItemResponsibilityCenterDrawer: (rowId: string) => void;
  onOpenItemPartyDrawer: (rowId: string) => void;
  responsibilityCenterOptions?: AppAdvancedDropdownOption[];
  onRowsChange: (rows: CashAdvanceItem[]) => void;
};

export type CashAdvanceDetailEntryTableProps = {
  rowApproval?: CashAdvanceRowApprovalState;
  originalItems?: CashAdvanceItem[];
  employeeEmptyMessage?: string;
  canAddDisbursementType: boolean;
  error?: string;
  itemError?: string;
  disbursementTypeError?: string;
  employeeOptions: CashAdvanceEmployeeOption[];
  isReadonly: boolean;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  rows: CashAdvanceItem[];
  onAddRows: (count: number) => void;
  onAddDisbursementType: (rowId: string) => void;
  onOpenPartyDrawer: (rowId: string) => void;
  onOpenResponsibilityCenterDrawer: (rowId: string) => void;
  onRowsChange: (rows: CashAdvanceItem[]) => void;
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

export type CashAdvanceItemColumnsParams = {
  originalItems?: CashAdvanceItem[];
  employeeEmptyMessage?: string;
  canAddDisbursementType: boolean;
  disbursementTypeEmptyMessage: string;
  itemError?: string;
  disbursementTypeError?: string;
  disbursementTypeOptions: AppAdvancedDropdownOption[];
  employeeOptions: CashAdvanceEmployeeOption[];
  isReadonly: boolean;
  onOpenItemPartyDrawer: (rowId: string) => void;
  onAddDisbursementType: (rowId: string) => void;
  onOpenItemResponsibilityCenterDrawer: (rowId: string) => void;
  onUpdateEntry: (rowId: string, updates: Partial<CashAdvanceItem>) => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  rows: CashAdvanceItem[];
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
