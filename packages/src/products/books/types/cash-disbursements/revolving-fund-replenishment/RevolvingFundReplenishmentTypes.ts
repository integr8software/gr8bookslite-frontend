import type { ReactNode } from "react";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { useRevolvingFundReplenishmentActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/revolving-fund-replenishment/useRevolvingFundReplenishmentActionPage";
import type { useRevolvingFundReplenishmentOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/revolving-fund-replenishment/useRevolvingFundReplenishmentOverviewPage";

export type RevolvingFundReplenishmentStatus = "Draft" | "For Approval" | "Approved" | "Disapproved" | "Cancelled" | "Closed";
export type RevolvingFundReplenishmentFormStatus = "Open" | RevolvingFundReplenishmentStatus;
export type RevolvingFundReplenishmentActionMode = "add" | "edit" | "view";
export type RevolvingFundReplenishmentActionTab = "details" | "attachments";
export type RevolvingFundReplenishmentConfirmationAction =
  | "save"
  | "draft"
  | "approve"
  | "disapprove"
  | "undoApproval"
  | "undoDisapproval"
  | "undoApprove"
  | "undoDisapprove"
  | "returnDraft"
  | "uncancel"
  | "cancel"
  | "deleteDraft";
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
  title?: ReactNode;
  isReadonly?: boolean;
  employeeOptions?: AppAdvancedDropdownOption[];
  onEmployeeLookupOpen?: () => void;
  onEmployeeSearchChange?: (search: string) => void;
  canAddSupplierName?: boolean;
  supplierOptions?: AppAdvancedDropdownOption[];
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
  responsibilityCenterOptions?: AppAdvancedDropdownOption[];
  canAddResponsibilityCenter?: boolean;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
};
export type RevolvingFundReplenishmentOverviewPageState = ReturnType<typeof useRevolvingFundReplenishmentOverviewPage>;
export type RevolvingFundReplenishmentEntryTab = "summary" | "accounting";

export type RevolvingFundReplenishmentVoucherDetail = {
  vatTypeId?: string | null;
  ewtId?: string | null;
  disbursementTypeId?: string;
  disbursementAccountId?: string;
  accountCodeSnapshot?: string;
  accountTitleSnapshot?: string;
  supplierPartyId?: string;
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
  atcTreatment?: AtcTreatment;
  ewtPercent?: string | number;
  ewtAmount?: string | number;
  disburseAmount?: string | number;
  responsibilityCenterCode?: string;
  responsibilityCenterName?: string;
};

export type RevolvingFundReplenishmentEntry = {
  vatTypeId?: string | null;
  ewtId?: string | null;
  id: string;
  disbursementTypeId?: string;
  disbursementAccountId?: string;
  accountCodeSnapshot?: string;
  accountTitleSnapshot?: string;
  custodianPartyId?: string;
  supplierPartyId?: string;
  revolvingFundNo: string;
  revolvingFundId?: string;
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
  atcTreatment?: AtcTreatment;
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
  | "particulars"
  | "grossAmount"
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
  atcTreatment?: AtcTreatment;
  debit: string;
  credit: string;
  responsibilityCenterCode: string;
  responsibilityCenter: string;
  remarks?: string;
};

export type RevolvingFundReplenishmentAccountingColumnId = Exclude<keyof RevolvingFundReplenishmentAccountingEntry, "id" | "remarks" | "atcTreatment" | "responsibilityCenter" | "responsibilityCenterCode">;

export type RevolvingFundReplenishmentDetailEntryColumnsParams = {
  columnLabels: Record<RevolvingFundReplenishmentEntryColumnId, string>;
  columnWidths: Record<RevolvingFundReplenishmentEntryColumnId, number>;
  page: RevolvingFundReplenishmentActionPageState;
  employeeOptions?: AppAdvancedDropdownOption[];
  onEmployeeLookupOpen?: () => void;
  onEmployeeSearchChange?: (search: string) => void;
  canAddSupplierName?: boolean;
  supplierOptions?: AppAdvancedDropdownOption[];
  disbursementTypeOptions?: AppAdvancedDropdownOption[];
  vatOptions?: AppAdvancedDropdownOption[];
  ewtOptions?: AppAdvancedDropdownOption[];
  taxCodes?: AlphanumericTaxCode[];
  responsibilityCenterOptions?: AppAdvancedDropdownOption[];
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
  supplierOptions?: AppAdvancedDropdownOption[];
  canAddSupplierName?: boolean;
  onOpenSupplierDrawer?: RevolvingFundReplenishmentOpenSupplierDrawerHandler;
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
  accountOptions?: AppAdvancedDropdownOption[];
  responsibilityCenterOptions?: AppAdvancedDropdownOption[];
  canAddResponsibilityCenter?: boolean;
  onOpenResponsibilityCenterDrawer?: (rowId: string) => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
};

export type RevolvingFundReplenishmentAccountingEntryTableProps = {
  rows: RevolvingFundReplenishmentAccountingEntry[];
  title?: ReactNode;
  totalCredit?: number;
  totalDebit?: number;
  variance?: number;
  isReadonly?: boolean;
  onUpdateEntry?: (rowId: string, updates: Partial<RevolvingFundReplenishmentAccountingEntry>) => void;
  supplierOptions?: AppAdvancedDropdownOption[];
  canAddSupplierName?: boolean;
  onOpenSupplierDrawer?: RevolvingFundReplenishmentOpenSupplierDrawerHandler;
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
  accountOptions?: AppAdvancedDropdownOption[];
  responsibilityCenterOptions?: AppAdvancedDropdownOption[];
  canAddResponsibilityCenter?: boolean;
  onOpenResponsibilityCenterDrawer?: (rowId: string) => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
};

export type RevolvingFundReplenishmentFormValues = {
  /** Fund this replenishment restores (decision 2026-11-28); its custodian is the party. */
  fundId: string;
  fundCode: string;
  fundName: string;
  transactionNo: string;
  documentDate: string;
  status: RevolvingFundReplenishmentFormStatus;
  partyCode: string;
  partyId?: string;
  partyName: string;
  responsibilityCenter: string;
  responsibilityCenterCode: string;
  projectId?: string;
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
  fundId?: string;
  fundCode?: string;
  fundName?: string;
  /** Set when the replenishment is fully paid and received. */
  closedAt?: string | null;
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
  reason?: string,
) => void;

export type RevolvingFundReplenishmentWorkflowDocument = { id?: string; no?: string };
