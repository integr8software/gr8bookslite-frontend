import type { ChangeEventHandler } from "react";
import type { Row, Table } from "@tanstack/react-table";

export type PaymentTermsType = "CREDIT";

export type PaymentTermsDatemode = "Day" | "Month" | "Year" | "Hour";

export type PaymentTermsStatus = "Active" | "Inactive";
export type PaymentTermsDownpaymentType = "PERCENTAGE" | "AMOUNT";

export type PaymentTermsTypeFilter = "All" | PaymentTermsType;

export type PaymentTermsDatemodeFilter = "All" | PaymentTermsDatemode;

export type PaymentTermsStatusFilter = "" | PaymentTermsStatus;

export type PaymentTerms = {
  id: string;
  name: string;
  termType: PaymentTermsType;
  description: string;
  datemode: PaymentTermsDatemode;
  period: string;
  status: PaymentTermsStatus;
  downpayment?: number;
  downpaymentType?: PaymentTermsDownpaymentType;
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string | null;
  updatedAt?: string;
};

export type PaymentTermsFormValues = {
  name: string;
  termType: PaymentTermsType;
  description: string;
  datemode: PaymentTermsDatemode;
  period: string;
  status: PaymentTermsStatus;
  downpayment?: string;
  downpaymentType: PaymentTermsDownpaymentType;
};

export type PaymentTermsFormErrors = Partial<Record<keyof PaymentTermsFormValues, string>>;

export type PaymentTermsActionMode = "add" | "edit" | "view";

export type PaymentTermsFormPageOptions = {
  existingTerm?: PaymentTerms;
  initialValues?: PaymentTermsFormValues;
  isOpen?: boolean;
  mode?: PaymentTermsActionMode;
  onSaved?: (term: PaymentTerms) => void;
};

export type PaymentTermsStoreOptions = {
  refetchOnMount?: boolean | "always";
};

export type PaymentTermsDrawerState = {
  initialValues?: PaymentTermsFormValues;
  mode: PaymentTermsActionMode;
  term?: PaymentTerms;
} | null;

export type PaymentTermsDrawerProps = {
  initialValues?: PaymentTermsFormValues;
  isOpen: boolean;
  mode: PaymentTermsActionMode;
  onClose: () => void;
  onSaved?: (term: PaymentTerms) => void;
  term?: PaymentTerms;
};

export type PaymentTermsFieldsProps = {
  errors: PaymentTermsFormErrors;
  isReadonly: boolean;
  values: PaymentTermsFormValues;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  onStatusChange: (value: PaymentTermsFormValues["status"]) => void;
};

export type PaymentTermsTableColumnKey =
  "name" | "termType" | "description" | "datemode" | "period" | "status" | "createdBy" | "createdAt" | "updatedBy" | "updatedAt";

export type PaymentTermsPermissions = {
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canExport: boolean;
  canImport: boolean;
};

export type PaymentTermsStatistics = {
  totalTerms: number;
  activeTerms: number;
  inactiveTerms: number;
  creditTerms: number;
  cashTerms?: number;
  codTerms?: number;
  advancePaymentTerms?: number;
  dayTerms?: number;
  monthTerms?: number;
  yearTerms?: number;
};

export type PaymentTermsListResult = {
  terms: PaymentTerms[];
  statistics: PaymentTermsStatistics;
  permissions: PaymentTermsPermissions;
};

export type PaymentTermsLookupResult = {
  terms: PaymentTerms[];
};

export type PaymentTermsStatisticCardsProps = {
  statistics: PaymentTermsStatistics;
  isLoading?: boolean;
};

export type PaymentTermsTableProps = {
  datemodeFilter: PaymentTermsDatemodeFilter;
  typeFilter: PaymentTermsTypeFilter;
  filteredTerms: PaymentTerms[];
  hasActiveFilters: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt?: number | string | Date | null;
  query: string;
  statusFilter: PaymentTermsStatusFilter;
  terms: PaymentTerms[];
  permissions: PaymentTermsPermissions;
  onDatemodeFilterChange: (value: PaymentTermsDatemodeFilter) => void;
  onTypeFilterChange: (value: PaymentTermsTypeFilter) => void;
  onEditTerm: (term: PaymentTerms) => void;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: PaymentTermsStatusFilter) => void;
  onToggleStatus: (term: PaymentTerms) => void;
  onViewTerm: (term: PaymentTerms) => void;
};

export type PaymentTermsTableRowProps = {
  row: Row<PaymentTerms>;
  permissions: PaymentTermsPermissions;
  onEditTerm: (term: PaymentTerms) => void;
  onToggleStatus: (term: PaymentTerms) => void;
  onViewTerm: (term: PaymentTerms) => void;
};

export type PaymentTermsTableFiltersProps = {
  datemodeFilter: PaymentTermsDatemodeFilter;
  typeFilter: PaymentTermsTypeFilter;
  exportAllRows: PaymentTerms[];
  exportFilteredRows: PaymentTerms[];
  hasActiveFilters: boolean;
  isRefreshing: boolean;
  permissions: PaymentTermsPermissions;
  query: string;
  statusFilter: PaymentTermsStatusFilter;
  table: Table<PaymentTerms>;
  onDatemodeFilterChange: (value: PaymentTermsDatemodeFilter) => void;
  onTypeFilterChange: (value: PaymentTermsTypeFilter) => void;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: PaymentTermsStatusFilter) => void;
};

export type TermImportColumnId = "name" | "datemode" | "period" | "description" | "status";

export type TermImportColumnHeader = {
  className: string;
  id: TermImportColumnId;
  label: string;
  stickyLeft?: number;
};

export type TermImportColumnWidths = Record<TermImportColumnId, number>;

export type TermImportCellErrors = Partial<Record<TermImportColumnId, string[]>>;

export type TermImportCellWarnings = Partial<Record<TermImportColumnId, string[]>>;

export type TermImportPreviewRow = {
  cellErrors: TermImportCellErrors;
  cellWarnings: TermImportCellWarnings;
  id: string;
  rowErrors: string[];
  rowNumber: number;
  term: Omit<PaymentTerms, "id">;
};

export type TermImportProgress = {
  imported: number;
  total: number;
};

export type TermImportMode = "all-rows" | "all-valid" | "selected-valid";

export type ImportProgress = TermImportProgress;

export type PaymentTermsImportDialogProps = {
  existingTerms: PaymentTerms[];
  isOpen: boolean;
  onClose: () => void;
  onImportTerms: (terms: PaymentTerms[]) => Promise<PaymentTerms[]>;
};
