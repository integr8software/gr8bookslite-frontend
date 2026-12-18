import type { ReactNode } from "react";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { usePettyCashVoucherActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/petty-cash-voucher/usePettyCashVoucherActionPage";
import type { usePettyCashVoucherOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/petty-cash-voucher/usePettyCashVoucherOverviewPage";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

export type PettyCashVoucherStatus = "Draft" | "For Approval" | "Approved" | "Disapproved" | "Cancelled" | "Closed";
export type PettyCashVoucherListColumnId = keyof PettyCashVoucherRecord | "actions";
export type PettyCashVoucherListColumnConfig = {
  id: PettyCashVoucherListColumnId;
  label: string;
  width: number;
  defaultVisible: boolean;
  protected: boolean;
};
export type PettyCashVoucherEntryColumnConfig<TId extends string> = {
  id: TId;
  label: string;
  width: number;
  defaultVisible: boolean;
  protected: boolean;
};
export type PettyCashVoucherFormStatus = "Open" | PettyCashVoucherStatus;
export type PettyCashVoucherFormMode = "add" | "edit" | "view";
export type PettyCashVoucherConfirmationAction =
  | "save"
  | "draft"
  | "saveRelease"
  | "approve"
  | "disapprove"
  | "returnDraft"
  | "uncancel"
  | "undoApproval"
  | "undoDisapproval"
  | "cancel"
  | "deleteDraft";
export type PettyCashVoucherConfirmationDialogConfig = {
  title: string;
  confirmLabel: string;
};
export type PettyCashVoucherActionPageState = ReturnType<typeof usePettyCashVoucherActionPage>;
export type PettyCashVoucherActionHandlersParams = {
  ewtOptions: AppAdvancedDropdownOption[];
  page: PettyCashVoucherActionPageState;
  responsibilityCenters: ResponsibilityCenter[];
  taxCodes: AlphanumericTaxCode[];
  vatOptions: AppAdvancedDropdownOption[];
};
export type PettyCashVoucherActionHeaderProps = {
  canDecideApproval?: boolean;
  /** Replenishment that already includes this voucher (blocks Undo Release). */
  replenishmentNo?: string | null;
  copyFromRecords?: AppCopyFromRecord[];
  isCopyFromApplying?: boolean;
  isCopyFromLoading?: boolean;
  onCopyFrom?: (recordIds: string[]) => Promise<unknown> | void;
  onCopyFromRefresh?: () => Promise<unknown> | void;
  onCopyFromOpen?: () => Promise<unknown> | void;
  confirmation: PettyCashVoucherConfirmationAction | null;
  hasApprovalSetup: boolean;
  isApprovalActionPending?: boolean;
  onConfirm: () => void;
  onConfirmationChange: (action: PettyCashVoucherConfirmationAction | null) => void;
  onPreview: () => void;
  page: PettyCashVoucherActionPageState;
  approvalRemarks?: string;
  onApprovalRemarksChange?: (remarks: string) => void;
};
export type PettyCashVoucherDetailsFieldsProps = {
  canAddFund: boolean;
  canAddPartyName: boolean;
  canAddProjectName: boolean;
  canAddResponsibilityCenter: boolean;
  onOpenFundDrawer: () => void;
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  page: PettyCashVoucherActionPageState;
};

// Values and callbacks used by the voucher header lookup fields.
export type PettyCashVoucherLookupValues = Pick<
  PettyCashVoucherFormValues,
  "partyCode" | "partyName" | "projectCode" | "projectName" | "responsibilityCenter" | "responsibilityCenterCode"
>;
export type PettyCashVoucherLookupField =
  "partyCode" | "partyName" | "projectCode" | "projectId" | "projectName" | "responsibilityCenter" | "responsibilityCenterCode";
export type PettyCashVoucherLookupFieldUpdater = <TField extends PettyCashVoucherLookupField>(field: TField, value: string) => void;
export type PettyCashVoucherDetailsLookupsOptions = {
  canAddPartyName: boolean;
  canAddProjectName: boolean;
  canAddResponsibilityCenter: boolean;
  isReadonly: boolean;
  onOpenPartyDrawer: () => void;
  onOpenProjectDrawer: () => void;
  onOpenResponsibilityCenterDrawer: () => void;
  partySearch: string;
  projectSearch: string;
  responsibilityCenterSearch: string;
  updateField: PettyCashVoucherLookupFieldUpdater;
  values: PettyCashVoucherLookupValues;
};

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

// Lookup inputs used by the detail and accounting entry tables.
export type PettyCashVoucherEntryLookupsOptions = {
  items: PettyCashVoucherItem[];
  disbursementTypeSearch?: string;
  responsibilityCenterSearch?: string;
  supplierSearch?: string;
};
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
  headerActions?: ReactNode;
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
  vatOptions: AppAdvancedDropdownOption[];
};
export type PettyCashVoucherAccountingEntryTableProps = {
  rows: PettyCashVoucherAccountingEntry[];
  title?: string;
  totalCredit: number;
  totalDebit: number;
  variance: number;
};
export type PettyCashVoucherOverviewPageState = ReturnType<typeof usePettyCashVoucherOverviewPage>;

export type PettyCashVoucherItem = {
  id: string;
  copyFromReference?: string;
  /** Copy From source ids, saved as foreign keys on the line. */
  requestForPaymentId?: string;
  requestForPaymentDetailId?: string;
  accountsPayableVoucherId?: string;
  accountsPayableVoucherDetailId?: string;
  disbursementType: string;
  disbursementTypeId?: string;
  accountCode?: string;
  accountTitle?: string;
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
  vatTypeId?: string;
  atcCode: string;
  atcTaxId?: string;
  atcTreatment?: AtcTreatment;
  atcPercent: string;
  atcAmount: string;
  disburseAmount: string;
  type: string;
  vatType: string;
  grossAmount: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
};

export type PettyCashVoucherItemColumnId = Exclude<
  keyof PettyCashVoucherItem,
  "id"
  | "copyFromReference"
  | "requestForPaymentId"
  | "requestForPaymentDetailId"
  | "accountsPayableVoucherId"
  | "accountsPayableVoucherDetailId"
  | "partyId"
  | "disbursementTypeId"
  | "remarks"
  | "accountCode"
  | "accountTitle"
  | "vatTypeId"
  | "atcTaxId"
  | "supplierCode"
  | "responsibilityCenterCode"
>;

export type PettyCashVoucherFormValues = {
  /** Fund the voucher is paid from (decision 2026-11-28); the custodian comes from the fund. */
  fundId: string;
  fundCode: string;
  fundName: string;
  custodianName: string;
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
  sourceItemId?: string;
  accountCode: string;
  accountTitle: string;
  debit: string;
  credit: string;
  partyCode: string;
  partyName: string;
  particulars: string;
  remarks?: string;
};

export type PettyCashVoucherAccountingColumnId = Exclude<keyof PettyCashVoucherAccountingEntry, "id" | "sourceItemId" | "remarks" | "partyCode">;

export type PettyCashVoucherRecord = {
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
  branchUnitId?: number | null;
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
  atcAmount: number;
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
export type PettyCashVoucherUpdateStatusHandler = (record: PettyCashVoucherRecord, status: PettyCashVoucherStatus, reason?: string) => void;

export type PettyCashVoucherWorkflowDocument = { id?: string; no?: string };
