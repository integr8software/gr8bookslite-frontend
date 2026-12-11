import type { ReactNode } from "react";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { useRevolvingFundActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/revolving-fund/useRevolvingFundActionPage";
import type { useRevolvingFundOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/revolving-fund/useRevolvingFundOverviewPage";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

export type RevolvingFundStatus = "Draft" | "For Approval" | "Approved" | "Disapproved" | "Cancelled" | "Closed";
export type RevolvingFundFormStatus = "Open" | RevolvingFundStatus;
export type RevolvingFundActionMode = "add" | "edit" | "view";
export type RevolvingFundActionTab = "details" | "attachments";
export type RevolvingFundConfirmationAction =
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
export type RevolvingFundActionPageState = ReturnType<typeof useRevolvingFundActionPage>;

export type RevolvingFundActionHeaderProps = {
  canDecideApproval?: boolean;
  /** Replenishment that already includes this voucher (blocks Undo Release). */
  replenishmentNo?: string | null;
  copyFromRecords?: AppCopyFromRecord[];
  isCopyFromApplying?: boolean;
  isCopyFromLoading?: boolean;
  onCopyFrom?: (recordIds: string[]) => Promise<unknown> | void;
  onCopyFromRefresh?: () => Promise<unknown> | void;
  onCopyFromOpen?: () => Promise<unknown> | void;
  confirmation: RevolvingFundConfirmationAction | null;
  hasApprovalSetup: boolean;
  isApprovalActionPending?: boolean;
  onConfirm: () => void;
  onConfirmationChange: (action: RevolvingFundConfirmationAction | null) => void;
  onPreview: () => void;
  page: RevolvingFundActionPageState;
  approvalRemarks?: string;
  onApprovalRemarksChange?: (remarks: string) => void;
};

export type RevolvingFundDetailsFieldsProps = {
  /** "Add Fund" in the Fund Name dropdown, for users who may add funds. */
  canAddFund?: boolean;
  onOpenFundDrawer?: () => void;
  canAddPartyName: boolean;
  canAddProjectName: boolean;
  canAddResponsibilityCenter: boolean;
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  page: RevolvingFundActionPageState;
};

export type RevolvingFundPartyResponsibilityCenterSource = {
  defaultResponsibilityCenterId?: string | null;
  defaultResponsibilityCenterName?: string | null;
  [key: string]: unknown;
};

export type RevolvingFundResponsibilityCenterSource = {
  centerId?: unknown;
  code?: unknown;
  id?: unknown;
  label?: unknown;
  name?: unknown;
  value?: unknown;
};

export type RevolvingFundOpenDisbursementTypeDrawerHandler = (rowId: string) => void;
export type RevolvingFundOpenResponsibilityCenterDrawerHandler = (rowId: string) => void;
export type RevolvingFundOpenSupplierDrawerHandler = (rowId: string) => void;
export type RevolvingFundEntrySectionProps = {
  page: RevolvingFundActionPageState;
  canAddDisbursementType: boolean;
  canAddResponsibilityCenter: boolean;
  canAddSupplier: boolean;
  onOpenDisbursementTypeDrawer?: RevolvingFundOpenDisbursementTypeDrawerHandler;
  onOpenResponsibilityCenterDrawer?: RevolvingFundOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: RevolvingFundOpenSupplierDrawerHandler;
};
export type RevolvingFundItemUpdater = (entryId: string, updates: Partial<RevolvingFundItem>) => void;
export type RevolvingFundItemColumnsParams = {
  hasItemErrors: boolean;
  columnLabels: Record<RevolvingFundItemColumnId, string>;
  columnWidths: Record<RevolvingFundItemColumnId, number>;
  disbursementTypeOptions: AppAdvancedDropdownOption[];
  ewtOptions: AppAdvancedDropdownOption[];
  isReadonly: boolean;
  canAddDisbursementType: boolean;
  canAddResponsibilityCenter: boolean;
  canAddSupplier: boolean;
  onDisbursementTypeLookupOpen?: () => void;
  onDisbursementTypeSearchChange?: (search: string) => void;
  onOpenDisbursementTypeDrawer?: RevolvingFundOpenDisbursementTypeDrawerHandler;
  onOpenResponsibilityCenterDrawer?: RevolvingFundOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: RevolvingFundOpenSupplierDrawerHandler;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (search: string) => void;
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (search: string) => void;
  onTaxLookupOpen?: () => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  supplierOptions: AppAdvancedDropdownOption[];
  taxCodes: AlphanumericTaxCode[];
  updateItem: RevolvingFundItemUpdater;
  vatOptions: AppAdvancedDropdownOption[];
};
export type RevolvingFundDetailEntryTableProps = {
  disbursementTypeOptions: AppAdvancedDropdownOption[];
  ewtOptions: AppAdvancedDropdownOption[];
  errors: RevolvingFundFormErrors;
  isReadonly: boolean;
  items: RevolvingFundItem[];
  canAddDisbursementType: boolean;
  canAddResponsibilityCenter: boolean;
  canAddSupplier: boolean;
  onAddItems: (count: number) => void;
  onClearItems: (action: ModuleDataEntryClearAction) => void;
  onDuplicateItem: (rowId: string) => void;
  onInsertItem: (rowId: string, position: "above" | "below") => void;
  onMoveItem: (fromRowId: string, toRowId: string) => void;
  onRemoveItem: (rowId: string) => void;
  onUpdateItems: (items: RevolvingFundItem[]) => void;
  onUpdateItem: RevolvingFundItemUpdater;
  onOpenDisbursementTypeDrawer?: RevolvingFundOpenDisbursementTypeDrawerHandler;
  onOpenResponsibilityCenterDrawer?: RevolvingFundOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: RevolvingFundOpenSupplierDrawerHandler;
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
  totals: RevolvingFundActionPageState["totals"];
  taxCodes: AlphanumericTaxCode[];
  title?: ReactNode;
  vatOptions: AppAdvancedDropdownOption[];
};
export type RevolvingFundAccountingEntryTableProps = {
  rows: RevolvingFundAccountingEntry[];
  title: ReactNode;
  totalCredit: number;
  totalDebit: number;
  variance: number;
};
export type RevolvingFundOverviewPageState = ReturnType<typeof useRevolvingFundOverviewPage>;
export type RevolvingFundEntryTab = "items" | "accounting";

export type RevolvingFundItem = {
  id: string;
  copyFromReference?: string;
  disbursementType: string;
  disbursementTypeId?: string;
  partyId?: string;
  accountCode?: string;
  accountTitle?: string;
  date: string;
  supplierCode: string;
  supplierName: string;
  particulars: string;
  amount: string;
  netAmount: string;
  vatPercent: string;
  vatAmount: string;
  vatTypeId?: string;
  ewtCode: string;
  atcTreatment?: AtcTreatment;
  ewtTaxId?: string;
  ewtPercent: string;
  ewtAmount: string;
  disburseAmount: string;
  type: string;
  vatType: string;
  grossAmount: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
};

export type RevolvingFundItemColumnId = Exclude<
  keyof RevolvingFundItem,
  "id" | "copyFromReference" | "partyId" | "disbursementTypeId" | "accountCode" | "accountTitle" | "vatTypeId" | "ewtTaxId"
>;

export type RevolvingFundFormValues = {
  /** Fund the voucher is paid from (decision 2026-11-28); the custodian comes from the fund. */
  fundId: string;
  fundCode: string;
  fundName: string;
  custodianName: string;
  transactionNo: string;
  documentDate: string;
  status: RevolvingFundFormStatus;
  partyCode: string;
  partyId?: string;
  partyName: string;
  responsibilityCenter: string;
  responsibilityCenterCode: string;
  currency: string;
  exchangeRate: string;
  accountCode: string;
  accountTitle: string;
  projectId?: string;
  projectCode: string;
  projectName: string;
  remarks: string;
  items: RevolvingFundItem[];
  attachments: TransactionAttachment[];
};

export type RevolvingFundAccountingEntry = {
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

export type RevolvingFundAccountingColumnId = Exclude<keyof RevolvingFundAccountingEntry, "id" | "remarks">;

export type RevolvingFundRecord = {
  id: string;
  fundId?: string;
  fundCode?: string;
  fundName?: string;
  custodianName?: string;
  /** Release Cash: when the custodian handed out the cash. Only released vouchers reduce the fund. */
  releasedAt?: string | null;
  /** Fund opening voucher (decision 2026-12-01): APP_VOUCHER adopted, EXTERNAL historical; never released again. */
  openingSource?: string | null;
  externalReferenceNo?: string | null;
  /** Fund accounting method (decision 2026-12-01): FLUCTUATING posts the journal on Release Cash. */
  fundAccountingMethod?: string | null;
  releaseJournal?: { jeno: string; status: string } | null;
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
  grossAmount: number;
  vatAmount: number;
  ewtAmount: number;
  cashReleased: number;
  amount: number;
  disburseAmount: number;
  remarks: string;
  status: RevolvingFundStatus;
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
  items?: RevolvingFundItem[];
  attachments?: TransactionAttachment[];
  formValues?: RevolvingFundFormValues;
};

export type RevolvingFundFormErrors = Partial<Record<keyof RevolvingFundFormValues | "items", string>>;
export type RevolvingFundUpdateStatusHandler = (record: RevolvingFundRecord, status: RevolvingFundStatus, reason?: string) => void;

export type RevolvingFundWorkflowDocument = { id?: string; no?: string };
