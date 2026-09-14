import type { TransactionAttachment } from "@/app/src/types/shared/transaction-setup/TransactionAttachmentTypes";
import type { usePettyCashReplenishmentActionPage } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentActionPage";
import type { usePettyCashReplenishmentOverviewPage } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentOverviewPage";

export type PettyCashReplenishmentStatus = "Draft" | "For Approval" | "Posted" | "Disapproved" | "Cancelled" | "Closed";
export type PettyCashReplenishmentFormStatus = "Open" | PettyCashReplenishmentStatus;
export type PettyCashReplenishmentActionMode = "add" | "edit" | "view";
export type PettyCashReplenishmentActionTab = "details" | "attachments";
export type PettyCashReplenishmentConfirmationAction = "save" | "draft" | "approve" | "disapprove" | "cancel";
export type PettyCashReplenishmentActionPageState = ReturnType<typeof usePettyCashReplenishmentActionPage>;
export type PettyCashReplenishmentOpenSupplierDrawerHandler = (rowId: string) => void;
export type PettyCashReplenishmentOpenResponsibilityCenterDrawerHandler = (rowId: string) => void;

export type PettyCashReplenishmentEntrySectionProps = {
  page: PettyCashReplenishmentActionPageState;
  onOpenSupplierDrawer?: PettyCashReplenishmentOpenSupplierDrawerHandler;
  onOpenResponsibilityCenterDrawer?: PettyCashReplenishmentOpenResponsibilityCenterDrawerHandler;
};
export type PettyCashReplenishmentDetailEntryTableProps = PettyCashReplenishmentEntrySectionProps & {
  title?: import("react").ReactNode;
};
export type PettyCashReplenishmentEntryTabsProps = {
  activeTab: PettyCashReplenishmentEntryTab;
  onTabChange: (tab: PettyCashReplenishmentEntryTab) => void;
};
export type PettyCashReplenishmentOverviewPageState = ReturnType<typeof usePettyCashReplenishmentOverviewPage>;
export type PettyCashReplenishmentEntryTab = "vouchers" | "accounting";

export type PettyCashReplenishmentEntry = {
  id: string;
  pettyCashDate: string;
  pettyCashNo: string;
  supplierCode: string;
  supplierName: string;
  particulars: string;
  disbursementType?: string;
  amount: string;
  netAmount: string;
  vatType: string;
  vatPercent: string;
  vatAmount: string;
  ewtCode: string;
  ewtPercent: string;
  ewtAmount: string;
  disburseAmount: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
  remarks?: string;
};

export type PettyCashReplenishmentEntryColumnId = Exclude<keyof PettyCashReplenishmentEntry, "id" | "remarks">;

export type PettyCashReplenishmentAccountingEntry = {
  id: string;
  pettyCashNo: string;
  date: string;
  employeeCode: string;
  employeeName: string;
  accountCode: string;
  accountTitle: string;
  debit: string;
  credit: string;
  particulars: string;
  remarks?: string;
};

export type PettyCashReplenishmentAccountingColumnId = Exclude<keyof PettyCashReplenishmentAccountingEntry, "id" | "remarks">;

export type PettyCashReplenishmentDetailEntryColumnsParams = {
  columnLabels: Record<PettyCashReplenishmentEntryColumnId, string>;
  columnWidths: Record<PettyCashReplenishmentEntryColumnId, number>;
  page: PettyCashReplenishmentActionPageState;
  supplierOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  disbursementTypeOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  vatOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  ewtOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  taxCodes?: import("@/app/src/types/shared/tax/AlphanumericTaxCodeTypes").AlphanumericTaxCode[];
  responsibilityCenterOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  onOpenSupplierDrawer?: PettyCashReplenishmentOpenSupplierDrawerHandler;
  onOpenResponsibilityCenterDrawer?: (rowId: string) => void;
};

export type PettyCashReplenishmentAccountingEntryColumnsParams = {
  columnLabels: Record<PettyCashReplenishmentAccountingColumnId, string>;
  columnWidths: Record<PettyCashReplenishmentAccountingColumnId, number>;
  isReadonly?: boolean;
  employeeOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  onUpdateEntry?: (rowId: string, updates: Partial<PettyCashReplenishmentAccountingEntry>) => void;
};

export type PettyCashReplenishmentAccountingEntryTableProps = {
  rows: PettyCashReplenishmentAccountingEntry[];
  title?: import("react").ReactNode;
  totalCredit?: number;
  totalDebit?: number;
  variance?: number;
  isReadonly?: boolean;
  employeeOptions?: import("@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes").AppAdvancedDropdownOption[];
  onUpdateEntry?: (rowId: string, updates: Partial<PettyCashReplenishmentAccountingEntry>) => void;
};

export type PettyCashReplenishmentFormValues = {
  transactionNo: string;
  documentDate: string;
  status: PettyCashReplenishmentFormStatus;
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
  entries: PettyCashReplenishmentEntry[];
  attachments: TransactionAttachment[];
};

export type PettyCashReplenishmentRecord = {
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
  status: PettyCashReplenishmentStatus;
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
  entries?: PettyCashReplenishmentEntry[];
  attachments?: TransactionAttachment[];
  formValues?: PettyCashReplenishmentFormValues;
};

export type PettyCashReplenishmentFormErrors = Partial<Record<keyof PettyCashReplenishmentFormValues | "entries", string>>;
export type PettyCashReplenishmentUpdateStatusHandler = (
  record: PettyCashReplenishmentRecord,
  status: PettyCashReplenishmentStatus,
) => void;
