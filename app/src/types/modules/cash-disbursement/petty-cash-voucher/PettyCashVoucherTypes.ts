import type { ReactNode } from "react";
import type { TransactionAttachment } from "@/app/src/types/shared/transaction-setup/TransactionAttachmentTypes";
import type { usePettyCashVoucherActionPage } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherActionPage";
import type { usePettyCashVoucherOverviewPage } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherOverviewPage";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@/app/src/types/shared/tax/AlphanumericTaxCodeTypes";
import type { ModuleDataEntryClearAction } from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";

export type PettyCashVoucherStatus = "Draft" | "For Approval" | "Saved" | "Disapproved" | "Cancelled" | "Closed";
export type PettyCashVoucherFormStatus = "Open" | PettyCashVoucherStatus;
export type PettyCashVoucherActionMode = "add" | "edit" | "view";
export type PettyCashVoucherActionTab = "details" | "attachments";
export type PettyCashVoucherConfirmationAction = "save" | "draft" | "approve" | "disapprove" | "undoApprove" | "undoDisapprove" | "returnDraft" | "cancel" | "uncancelDraft" | "uncancelForApproval" | "uncancelSaved" | "uncancelDisapproved";
export type PettyCashVoucherActionPageState = ReturnType<typeof usePettyCashVoucherActionPage>;

export type PettyCashVoucherPartyResponsibilityCenterSource = {
  defaultResponsibilityCenterId?: string | null;
  defaultResponsibilityCenterName?: string | null;
  [key: string]: unknown;
};

export type PettyCashVoucherResponsibilityCenterSource = {
  centerId?: unknown;
  code?: unknown;
  id?: unknown;
  label?: unknown;
  name?: unknown;
  value?: unknown;
};

export type PettyCashVoucherOpenDisbursementTypeDrawerHandler = (rowId: string) => void;
export type PettyCashVoucherOpenResponsibilityCenterDrawerHandler = (rowId: string) => void;
export type PettyCashVoucherOpenSupplierDrawerHandler = (rowId: string) => void;
export type PettyCashVoucherEntrySectionProps = {
  page: PettyCashVoucherActionPageState;
  canAddDisbursementType: boolean;
  canAddResponsibilityCenter: boolean;
  canAddSupplier: boolean;
  onOpenDisbursementTypeDrawer?: PettyCashVoucherOpenDisbursementTypeDrawerHandler;
  onOpenResponsibilityCenterDrawer?: PettyCashVoucherOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: PettyCashVoucherOpenSupplierDrawerHandler;
};
export type PettyCashVoucherItemUpdater = (entryId: string, updates: Partial<PettyCashVoucherItem>) => void;
export type PettyCashVoucherItemColumnsParams = {
  hasItemErrors: boolean;
  columnLabels: Record<PettyCashVoucherItemColumnId, string>;
  columnWidths: Record<PettyCashVoucherItemColumnId, number>;
  disbursementTypeOptions: AppAdvancedDropdownOption[];
  ewtOptions: AppAdvancedDropdownOption[];
  isReadonly: boolean;
  canAddDisbursementType: boolean;
  canAddResponsibilityCenter: boolean;
  canAddSupplier: boolean;
  onDisbursementTypeLookupOpen?: () => void;
  onDisbursementTypeSearchChange?: (search: string) => void;
  onOpenDisbursementTypeDrawer?: PettyCashVoucherOpenDisbursementTypeDrawerHandler;
  onOpenResponsibilityCenterDrawer?: PettyCashVoucherOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: PettyCashVoucherOpenSupplierDrawerHandler;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
  onTaxLookupOpen?: () => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  supplierOptions: AppAdvancedDropdownOption[];
  taxCodes: AlphanumericTaxCode[];
  updateItem: PettyCashVoucherItemUpdater;
  vatOptions: AppAdvancedDropdownOption[];
};
export type PettyCashVoucherDetailEntryTableProps = {
  disbursementTypeOptions: AppAdvancedDropdownOption[];
  ewtOptions: AppAdvancedDropdownOption[];
  errors: PettyCashVoucherFormErrors;
  isReadonly: boolean;
  items: PettyCashVoucherItem[];
  canAddDisbursementType: boolean;
  canAddResponsibilityCenter: boolean;
  canAddSupplier: boolean;
  onAddItems: (count: number) => void;
  onClearItems: (action: ModuleDataEntryClearAction) => void;
  onDuplicateItem: (rowId: string) => void;
  onInsertItem: (rowId: string, position: "above" | "below") => void;
  onMoveItem: (fromRowId: string, toRowId: string) => void;
  onRemoveItem: (rowId: string) => void;
  onUpdateItems: (items: PettyCashVoucherItem[]) => void;
  onUpdateItem: PettyCashVoucherItemUpdater;
  onOpenDisbursementTypeDrawer?: PettyCashVoucherOpenDisbursementTypeDrawerHandler;
  onOpenResponsibilityCenterDrawer?: PettyCashVoucherOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: PettyCashVoucherOpenSupplierDrawerHandler;
  onDisbursementTypeLookupOpen?: () => void;
  onDisbursementTypeSearchChange?: (search: string) => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
  onTaxLookupOpen?: () => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  remarks: string;
  supplierOptions: AppAdvancedDropdownOption[];
  totals: PettyCashVoucherActionPageState["totals"];
  taxCodes: AlphanumericTaxCode[];
  title: ReactNode;
  vatOptions: AppAdvancedDropdownOption[];
};
export type PettyCashVoucherAccountingEntryTableProps = {
  rows: PettyCashVoucherAccountingEntry[];
  title: ReactNode;
  totalCredit: number;
  totalDebit: number;
  variance: number;
};
export type PettyCashVoucherOverviewPageState = ReturnType<typeof usePettyCashVoucherOverviewPage>;
export type PettyCashVoucherEntryTab = "items" | "accounting";

export type PettyCashVoucherItem = {
  id: string;
  disbursementType: string;
  expenseTypeId?: string;
  accountCode?: string;
  accountTitle?: string;
  expenseType?: string;
  date: string;
  partyId?: string;
  supplierCode: string;
  supplierName: string;
  particulars: string;
  remarks?: string;
  amount: string;
  netAmount: string;
  vatPercent: string;
  vatAmount: string;
  ewtCode: string;
  ewtPercent: string;
  ewtAmount: string;
  disburseAmount: string;
  type: string;
  vatType: string;
  grossAmount: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
};

export type PettyCashVoucherItemColumnId = Exclude<
  keyof PettyCashVoucherItem,
  "id" | "partyId" | "expenseTypeId" | "remarks" | "expenseType" | "grossAmount" | "accountCode" | "accountTitle"
>;

export type PettyCashVoucherFormValues = {
  transactionNo: string;
  documentDate: string;
  status: PettyCashVoucherFormStatus;
  partyCode: string;
  partyName: string;
  responsibilityCenter: string;
  responsibilityCenterCode: string;
  currency: string;
  exchangeRate: string;
  accountCode: string;
  accountTitle: string;
  projectCode: string;
  projectName: string;
  projectId: string;
  remarks: string;
  items: PettyCashVoucherItem[];
  attachments: TransactionAttachment[];
};

export type PettyCashVoucherAccountingEntry = {
  id: string;
  accountCode: string;
  accountTitle: string;
  debit: string;
  credit: string;
  partyCode: string;
  partyName: string;
  particulars: string;
  remarks?: string;
};

export type PettyCashVoucherAccountingColumnId = Exclude<keyof PettyCashVoucherAccountingEntry, "id" | "remarks">;

export type PettyCashVoucherRecord = {
  id: string;
  partyId?: string;
  transactionNo: string;
  documentDate: string;
  partyCode: string;
  partyName: string;
  accountCode: string;
  accountTitle: string;
  responsibilityCenter?: string;
  responsibilityCenterCode?: string;
  projectCode?: string;
  projectName?: string;
  projectId?: string;
  currency?: string;
  exchangeRate?: string;
  grossAmount: number;
  vatAmount: number;
  ewtAmount: number;
  cashReleased: number;
  amount: number;
  disburseAmount: number;
  remarks: string;
  status: PettyCashVoucherStatus;
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
  items?: PettyCashVoucherItem[];
  attachments?: TransactionAttachment[];
  formValues?: PettyCashVoucherFormValues;
};

export type PettyCashVoucherFormErrors = Partial<Record<keyof PettyCashVoucherFormValues | "items", string>>;
export type PettyCashVoucherUpdateStatusHandler = (record: PettyCashVoucherRecord, status: PettyCashVoucherStatus) => void;
