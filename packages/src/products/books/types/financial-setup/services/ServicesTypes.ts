import type { ChangeEventHandler } from "react";
import type { Row, Table } from "@tanstack/react-table";
import type { ServiceMaintenanceNextAccountCodeResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import type { AccountLevel } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type ServicesStatus = "Active" | "Inactive";
export type ServicesAccountSetupMode = "Auto" | "Existing";
export type ServicesServiceType = "Purchase of Service" | "Sale of Service";

export type Services = {
  id: string;
  serviceName: string;
  serviceType: ServicesServiceType;
  description: string;
  status: ServicesStatus;
  accountSetupMode: ServicesAccountSetupMode;
  revenueCoaId: string;
  revenueAccountCode: string;
  revenueAccountTitle: string;
  isGeneratedRevenueAccount: boolean;
  createdBy?: string | null;
  createdAt?: string;
  updatedBy?: string | null;
  updatedAt?: string;
};

export type ServicesOption = Pick<Services, "id" | "serviceName" | "serviceType" | "status"> & {
  name: string;
};

export type ServicesFormValues = {
  serviceName: string;
  serviceType: ServicesServiceType;
  description: string;
  status: ServicesStatus;
  accountSetupMode: ServicesAccountSetupMode;
  revenueCoaId: string;
  expenseParentCoaId?: string;
};

export type ServicesFormErrors = Partial<Record<keyof ServicesFormValues, string>>;

export type ServicesActionMode = "add" | "edit" | "view";

export type ServicesFormPageOptions = {
  existingService?: Services;
  isOpen?: boolean;
  mode?: ServicesActionMode;
  onSaved?: (service: Services) => void;
};

export type ServicesStoreOptions = {
  refetchOnMount?: boolean | "always";
};

export type ServicesStatusFilter = "" | ServicesStatus;
export type ServicesSetupModeFilter = "" | ServicesAccountSetupMode;

export type ServicesTableColumnKey =
  | "serviceName"
  | "serviceType"
  | "description"
  | "revenueAccountCode"
  | "revenueAccountTitle"
  | "status"
  | "createdBy"
  | "createdAt"
  | "updatedBy"
  | "updatedAt";

export type ServicesPermissions = {
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canExport: boolean;
  canImport: boolean;
};

export type ServicesStatistics = {
  totalServices: number;
  activeServices: number;
  inactiveServices: number;
  accountTitles: number;
};

export type ServicesListResult = {
  services: Services[];
  statistics: ServicesStatistics;
  permissions: ServicesPermissions;
};

export type ServicesDrawerState = {
  mode: ServicesActionMode;
  service?: Services;
} | null;

export type ServicesDrawerProps = {
  isOpen: boolean;
  mode: ServicesActionMode;
  onClose: () => void;
  onSaved?: (service: Services) => void;
  service?: Services;
};

export type ServicesFieldsProps = {
  errors: ServicesFormErrors;
  isReadonly: boolean;
  values: ServicesFormValues;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
};

export type ServicesAccountingSetupTabProps = {
  accountOptions: ModuleChartAccount[];
  canAddExpenseTypeSubAccount?: boolean;
  errors: ServicesFormErrors;
  expenseNextAccountCode?: string;
  expenseParentOptions?: AppAdvancedDropdownOption[];
  isAccountCodeLoading: boolean;
  isExpenseNextAccountCodeLoading?: boolean;
  isLoadingExpenseParentOptions?: boolean;
  isReadonly: boolean;
  mode: ServicesActionMode;
  nextAccountCode: ServiceMaintenanceNextAccountCodeResponseDto | null;
  nextExpenseSubAccountLevel?: AccountLevel | null;
  selectedService?: Services;
  values: ServicesFormValues;
  onAccountSetupModeChange: (value: ServicesAccountSetupMode) => void;
  onAddAccountTitle: () => void;
  onExpenseParentChange?: (value: string | string[]) => void;
  onOpenExpenseSubAccountDialog?: () => void;
  onRevenueAccountChange: (value: string) => void;
};

import type { ModuleFormFieldProps } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export type ServicesFormFieldProps = ModuleFormFieldProps;

export type ServicesTableProps = {
  filteredServices: Services[];
  hasActiveFilters: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt?: number | string | Date | null;
  permissions: ServicesPermissions;
  query: string;
  services: Services[];
  statusFilter: ServicesStatusFilter;
  onEditService: (service: Services) => void;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: ServicesStatusFilter) => void;
  onToggleStatus: (service: Services) => void;
  onViewService: (service: Services) => void;
};

export type ServicesTableFiltersProps = {
  exportAllRows: Services[];
  exportFilteredRows: Services[];
  hasActiveFilters: boolean;
  isRefreshing: boolean;
  permissions: ServicesPermissions;
  query: string;
  statusFilter: ServicesStatusFilter;
  table: Table<Services>;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: ServicesStatusFilter) => void;
};

export type ServicesTableRowProps = {
  permissions: ServicesPermissions;
  row: Row<Services>;
  onEditService: (service: Services) => void;
  onToggleStatus: (service: Services) => void;
  onViewService: (service: Services) => void;
};

export type ServicesCellContentProps = {
  columnId: string;
  permissions: ServicesPermissions;
  service: Services;
  onEditService: (service: Services) => void;
  onToggleStatus: (service: Services) => void;
  onViewService: (service: Services) => void;
};

export type ServicesImportColumnId = "serviceName" | "serviceType" | "description" | "accountCode" | "accountTitle" | "status";

export type ServicesImportColumnHeader = {
  className: string;
  id: ServicesImportColumnId;
  label: string;
  stickyLeft?: number;
};

export type ServicesImportColumnWidths = Record<ServicesImportColumnId, number>;

export type ServicesImportCellErrors = Partial<Record<ServicesImportColumnId, string[]>>;

export type ServicesImportPreviewRow = {
  cellErrors: ServicesImportCellErrors;
  id: string;
  rowErrors: string[];
  rowNumber: number;
  service: ServicesFormValues & { accountCode: string; accountTitle: string };
};

export type ServicesImportProgress = {
  imported: number;
  total: number;
};

export type ServicesImportMode = "all-rows" | "all-valid" | "selected-valid";

export type ServicesImportDialogProps = {
  existingServices: Services[];
  isOpen: boolean;
  onClose: () => void;
  onImportServices: (services: ServicesFormValues[]) => Promise<Services[]>;
};
