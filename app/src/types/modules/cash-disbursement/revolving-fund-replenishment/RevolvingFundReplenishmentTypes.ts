import type { TransactionAttachment } from "@/app/src/types/shared/transaction-setup/TransactionAttachmentTypes";
import type { useRevolvingFundReplenishmentActionPage } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund-replenishment/useRevolvingFundReplenishmentActionPage";
import type { useRevolvingFundReplenishmentOverviewPage } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund-replenishment/useRevolvingFundReplenishmentOverviewPage";

export type RevolvingFundReplenishmentStatus = "Draft" | "For Approval" | "Posted" | "Disapproved" | "Cancelled" | "Closed";
export type RevolvingFundReplenishmentFormStatus = "Open" | RevolvingFundReplenishmentStatus;
export type RevolvingFundReplenishmentActionMode = "add" | "edit" | "view";
export type RevolvingFundReplenishmentActionTab = "details" | "attachments";
export type RevolvingFundReplenishmentConfirmationAction = "save" | "draft" | "approve" | "disapprove" | "cancel";
export type RevolvingFundReplenishmentActionPageState = ReturnType<typeof useRevolvingFundReplenishmentActionPage>;
export type RevolvingFundReplenishmentOpenSupplierDrawerHandler = (rowId: string) => void;
export type RevolvingFundReplenishmentOpenResponsibilityCenterDrawerHandler = (rowId: string) => void;

export type RevolvingFundReplenishmentEntrySectionProps = {
  canAddSupplierName?: boolean;
  page: RevolvingFundReplenishmentActionPageState;
  onOpenSupplierDrawer?: RevolvingFundReplenishmentOpenSupplierDrawerHandler;
  onOpenResponsibilityCenterDrawer?: RevolvingFundReplenishmentOpenResponsibilityCenterDrawerHandler;
};
export type RevolvingFundReplenishmentDetailEntryTableProps = RevolvingFundReplenishmentEntrySectionProps & {
  title?: import("react").ReactNode;
  employeeOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  onEmployeeLookupOpen?: () => void;
  onEmployeeSearchChange?: (search: string) => void;
  canAddSupplierName?: boolean;
  supplierOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
  responsibilityCenterOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  canAddResponsibilityCenter?: boolean;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
};
export type RevolvingFundReplenishmentEntryTabsProps = {
  activeTab: RevolvingFundReplenishmentEntryTab;
  onTabChange: (tab: RevolvingFundReplenishmentEntryTab) => void;
};
export type RevolvingFundReplenishmentOverviewPageState = ReturnType<typeof useRevolvingFundReplenishmentOverviewPage>;
export type RevolvingFundReplenishmentEntryTab = "accounting" | "summary";

export type RevolvingFundReplenishmentVoucherDetail = {
  date?: string;
  disbursementType?: string;
  particulars?: string;
  remarks?: string;
  supplierCode?: string;
  supplierName?: string;
  amount?: string | number;
  netAmount?: string | number;
  vatType?: string;
  vatPercent?: string | number;
  vatAmount?: string | number;
  ewtCode?: string;
  ewtPercent?: string | number;
  ewtAmount?: string | number;
  disburseAmount?: string | number;
  responsibilityCenterCode?: string;
  responsibilityCenterName?: string;
};

export type RevolvingFundReplenishmentEntry = {
  id: string;
  revolvingFundNo: string;
  revolvingFundDate: string;
  employeeCode?: string;
  employee: string;
  amount: string;
  supplierCode?: string;
  supplierName?: string;
  particulars?: string;
  disbursementType?: string;
  netAmount?: string;
  vatType?: string;
  vatPercent?: string;
  vatAmount?: string;
  ewtCode?: string;
  ewtPercent?: string;
  ewtAmount?: string;
  disburseAmount?: string;
  responsibilityCenter?: string;
  responsibilityCenterCode?: string;
  responsibilityCenterName?: string;
  remarks?: string;
  voucherDetails?: RevolvingFundReplenishmentVoucherDetail[];
};

export type RevolvingFundReplenishmentEntryColumnId =
  | "revolvingFundNo"
  | "revolvingFundDate"
  | "employeeCode"
  | "employee"
  | "amount"
  | "responsibilityCenterCode"
  | "responsibilityCenter";

export type RevolvingFundReplenishmentAccountingEntry = {
  id: string;
  revolvingFundNo: string;
  date: string;
  supplierCode?: string;
  supplierName: string;
  particulars: string;
  accountCode: string;
  accountTitle: string;
  debit: string;
  credit: string;
  responsibilityCenterCode: string;
  responsibilityCenter: string;
  remarks?: string;
};

export type RevolvingFundReplenishmentAccountingColumnId = Exclude<keyof RevolvingFundReplenishmentAccountingEntry, "id" | "remarks">;

export type RevolvingFundReplenishmentDetailEntryColumnsParams = {
  columnLabels: Record<RevolvingFundReplenishmentEntryColumnId, string>;
  columnWidths: Record<RevolvingFundReplenishmentEntryColumnId, number>;
  page: RevolvingFundReplenishmentActionPageState;
  employeeOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  onEmployeeLookupOpen?: () => void;
  onEmployeeSearchChange?: (search: string) => void;
  canAddSupplierName?: boolean;
  supplierOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  disbursementTypeOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  vatOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  ewtOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  taxCodes?: import("@/app/src/types/shared/tax/AlphanumericTaxCodeTypes").AlphanumericTaxCode[];
  responsibilityCenterOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  canAddResponsibilityCenter?: boolean;
  onOpenSupplierDrawer?: RevolvingFundReplenishmentOpenSupplierDrawerHandler;
  onOpenResponsibilityCenterDrawer?: (rowId: string) => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
};

export type RevolvingFundReplenishmentAccountingEntryColumnsParams = {
  columnLabels: Record<RevolvingFundReplenishmentAccountingColumnId, string>;
  columnWidths: Record<RevolvingFundReplenishmentAccountingColumnId, number>;
  isReadonly?: boolean;
  onUpdateEntry?: (rowId: string, updates: Partial<RevolvingFundReplenishmentAccountingEntry>) => void;
  supplierOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  canAddSupplierName?: boolean;
  onOpenSupplierDrawer?: RevolvingFundReplenishmentOpenSupplierDrawerHandler;
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
  accountOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  responsibilityCenterOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  canAddResponsibilityCenter?: boolean;
  onOpenResponsibilityCenterDrawer?: (rowId: string) => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
};

export type RevolvingFundReplenishmentAccountingEntryTableProps = {
  rows: RevolvingFundReplenishmentAccountingEntry[];
  title?: import("react").ReactNode;
  totalCredit?: number;
  totalDebit?: number;
  variance?: number;
  isReadonly?: boolean;
  onUpdateEntry?: (rowId: string, updates: Partial<RevolvingFundReplenishmentAccountingEntry>) => void;
  supplierOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  canAddSupplierName?: boolean;
  onOpenSupplierDrawer?: RevolvingFundReplenishmentOpenSupplierDrawerHandler;
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
  accountOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  responsibilityCenterOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  canAddResponsibilityCenter?: boolean;
  onOpenResponsibilityCenterDrawer?: (rowId: string) => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
};

export type RevolvingFundReplenishmentFormValues = {
  transactionNo: string;
  documentDate: string;
  status: RevolvingFundReplenishmentFormStatus;
  partyCode: string;
  partyName: string;
  responsibilityCenter: string;
  responsibilityCenterCode: string;
  projectCode: string;
  projectName: string;
  accountCode: string;
  accountTitle: string;
  currency: string;
  exchangeRate: string;
  remarks: string;
  entries: RevolvingFundReplenishmentEntry[];
  attachments: TransactionAttachment[];
};

export type RevolvingFundReplenishmentRecord = {
  id: string;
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
  currency?: string;
  exchangeRate?: string;
  amount: number;
  disburseAmount: number;
  remarks: string;
  status: RevolvingFundReplenishmentStatus;
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
  entries?: RevolvingFundReplenishmentEntry[];
  attachments?: TransactionAttachment[];
  formValues?: RevolvingFundReplenishmentFormValues;
};

export type RevolvingFundReplenishmentFormErrors = Partial<Record<keyof RevolvingFundReplenishmentFormValues | "entries", string>>;
export type RevolvingFundReplenishmentUpdateStatusHandler = (
  record: RevolvingFundReplenishmentRecord,
  status: RevolvingFundReplenishmentStatus,
) => void;
