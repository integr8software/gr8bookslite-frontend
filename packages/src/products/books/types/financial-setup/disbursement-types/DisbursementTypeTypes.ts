import type { ChangeEventHandler } from "react";
import type { Row, Table } from "@tanstack/react-table";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import type {
  DisbursementTypeResponseDtoStatus,
  DisbursementTypeResponseDtoType,
  GeneratedDisbursementTypeResponseDtoRole,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type DisbursementTypeType = DisbursementTypeResponseDtoType;
export type DisbursementTypeStatus = "Active" | "Inactive";
export type DisbursementTypeMaintenanceKind = "disbursement" | "collection";

export type GeneratedDisbursementTypeRole = GeneratedDisbursementTypeResponseDtoRole;

export type GeneratedDisbursementType = {
  role: GeneratedDisbursementTypeRole;
  chartAccountId: string;
  accountCode: string;
  accountTitle: string;
  accountType: string | null;
  accountNature: string | null;
  parentAccountId: string | null;
  status: DisbursementTypeResponseDtoStatus;
};

export type DisbursementType = {
  id: string;
  type: DisbursementTypeType;
  disbursementTypeName: string;
  description: string;
  status: DisbursementTypeStatus;
  expenseCoaId?: string;
  generatedAccounts: GeneratedDisbursementType[];
  createdBy?: string | null;
  createdAt?: string;
  updatedBy?: string | null;
  updatedAt?: string;
};

export type DisbursementTypeFormValues = {
  type: DisbursementTypeType;
  disbursementTypeName: string;
  description: string;
  status: DisbursementTypeStatus;
  expenseCoaId: string;
};

export type DisbursementTypeFormErrors = Partial<Record<keyof DisbursementTypeFormValues, string>>;

export type DisbursementTypeActionMode = "add" | "edit" | "view";

export type DisbursementTypeFieldsProps = {
  canCancelStatus?: boolean;
  errors: DisbursementTypeFormErrors;
  accountOptions?: ModuleChartAccount[];
  generatedAccounts?: GeneratedDisbursementType[];
  hideTypeField?: boolean;
  isReadonly: boolean;
  nameLabel?: string;
  mode: DisbursementTypeActionMode;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  onExpenseAccountChange?: (value: string) => void;
  onStatusChange?: (value: DisbursementTypeStatus) => void;
  values: DisbursementTypeFormValues;
};

export type DisbursementTypeAccountingSetupTabProps = {
  accountOptions?: ModuleChartAccount[];
  errors: DisbursementTypeFormErrors;
  generatedAccounts?: GeneratedDisbursementType[];
  isReadonly: boolean;
  mode: DisbursementTypeActionMode;
  selectedDisbursementType?: DisbursementType;
  values: DisbursementTypeFormValues;
  onExpenseAccountChange: (value: string) => void;
};

import type { ModuleFormFieldProps } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export type DisbursementTypeFormFieldProps = ModuleFormFieldProps;

export type DisbursementTypeFormPageOptions = {
  existingDisbursementType?: DisbursementType;
  isOpen?: boolean;
  kind?: DisbursementTypeMaintenanceKind;
  mode: DisbursementTypeActionMode;
  onSaved?: (savedRecord?: DisbursementType) => void;
};

export type DisbursementTypeStoreOptions = {
  kind?: DisbursementTypeMaintenanceKind;
  refetchOnMount?: boolean | "always";
};

export type DisbursementTypeStatusFilter = "" | DisbursementTypeStatus;

export type DisbursementTypeTableColumnKey =
  | "disbursementTypeName"
  | "description"
  | "type"
  | "accountCode"
  | "accountName"
  | "status"
  | "createdBy"
  | "createdAt"
  | "updatedBy"
  | "updatedAt";

export type DisbursementTypeColumnMeta = {
  className: string;
};

export type DisbursementTypePermissions = {
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canCancel: boolean;
  canExport: boolean;
  canImport: boolean;
};

export type DisbursementTypeStatistics = {
  totalDisbursementTypes: number;
  activeDisbursementTypes: number;
  inactiveDisbursementTypes: number;
  expenseDisbursementTypes: number;
  collectionDisbursementTypes: number;
};

export type DisbursementTypeListResult = {
  disbursementTypes: DisbursementType[];
  statistics: DisbursementTypeStatistics;
  permissions: DisbursementTypePermissions;
};

export type DrawerState = { mode: "add" | "edit" | "view"; disbursementType?: DisbursementType } | null;

export type DisbursementTypeDrawerState = DrawerState;

export type DisbursementTypeDrawerProps = {
  disbursementType?: DisbursementType;
  isOpen: boolean;
  kind?: DisbursementTypeMaintenanceKind;
  mode: DisbursementTypeActionMode;
  permissions?: DisbursementTypePermissions;
  onClose: () => void;
  onSaved?: (record?: DisbursementType) => void;
};

export type DisbursementTypeTableProps = {
  disbursementTypes: DisbursementType[];
  filteredDisbursementTypes: DisbursementType[];
  hasActiveFilters?: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt?: number | string | Date | null;
  permissions: DisbursementTypePermissions;
  searchTerm: string;
  statusFilter: DisbursementTypeStatusFilter;
  onEdit: (disbursementType: DisbursementType) => void;
  onRefresh: () => void;
  onSearchTermChange: (value: string) => void;
  onStatusFilterChange: (value: DisbursementTypeStatusFilter) => void;
  onToggleStatus: (disbursementType: DisbursementType) => void;
  onView: (disbursementType: DisbursementType) => void;
  // Compatibility props
  query?: string;
  title?: string;
  exportFileName?: string;
  onEditDisbursementType?: (account: DisbursementType) => void;
  onQueryChange?: (value: string) => void;
  onViewDisbursementType?: (account: DisbursementType) => void;
};

export type DisbursementTypeStatisticCardsProps = {
  statistics: DisbursementTypeStatistics;
  isLoading?: boolean;
};

export type DisbursementTypeTableFiltersProps = {
  exportAllRows: DisbursementType[];
  exportFilteredRows: DisbursementType[];
  hasActiveFilters: boolean;
  isRefreshing: boolean;
  permissions: DisbursementTypePermissions;
  searchTerm: string;
  statusFilter: DisbursementTypeStatusFilter;
  table: Table<DisbursementType>;
  onRefresh: () => void;
  onSearchTermChange: (value: string) => void;
  onStatusFilterChange: (value: DisbursementTypeStatusFilter) => void;
  // Compatibility props
  query?: string;
  title?: string;
  exportFileName?: string;
  onQueryChange?: (value: string) => void;
};

export type DisbursementTypeTableRowProps = {
  row: Row<DisbursementType>;
  permissions: DisbursementTypePermissions;
  onEdit: (disbursementType: DisbursementType) => void;
  onToggleStatus: (disbursementType: DisbursementType) => void;
  onView: (disbursementType: DisbursementType) => void;
  // Compatibility props
  onEditDisbursementType?: (account: DisbursementType) => void;
  onViewDisbursementType?: (account: DisbursementType) => void;
};

export type DisbursementTypeImportColumnId = "disbursementTypeName" | "accountCode" | "description";

/** An import row names its account by code; validation resolves it to expenseCoaId. */
export type DisbursementTypeImportValues = DisbursementTypeFormValues & { accountCode: string };

export type DisbursementTypeImportColumnHeader = {
  className: string;
  id: DisbursementTypeImportColumnId;
  label: string;
  stickyLeft?: number;
};

export type DisbursementTypeImportColumnWidths = Record<DisbursementTypeImportColumnId, number>;

export type DisbursementTypeImportCellErrors = Partial<Record<DisbursementTypeImportColumnId, string[]>>;

export type DisbursementTypeImportPreviewRow = {
  cellErrors: DisbursementTypeImportCellErrors;
  id: string;
  rowErrors: string[];
  rowNumber: number;
  disbursementType: DisbursementTypeImportValues;
};

export type DisbursementTypeImportProgress = {
  imported: number;
  total: number;
};

export type DisbursementTypeImportMode = "all-rows" | "all-valid" | "selected-valid";

export type DisbursementTypeImportDialogProps = {
  existingDisbursementTypes: DisbursementType[];
  isOpen: boolean;
  onClose: () => void;
  onImportDisbursementTypes: (disbursementTypes: DisbursementTypeFormValues[]) => Promise<DisbursementType[]>;
  description?: string;
  importLabel?: string;
  title?: string;
};
