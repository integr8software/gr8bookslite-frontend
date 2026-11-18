import type { ChangeEventHandler } from "react";
import type { Row, Table } from "@tanstack/react-table";
import type { ServiceMaintenanceNextAccountCodeResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import type { AccountLevel } from "@gr8books/frontend/products/books/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type ServicesMaintenanceStatus = "Active" | "Inactive";
export type ServicesMaintenanceAccountSetupMode = "Auto" | "Existing";
export type ServicesMaintenanceServiceType = "Purchase of Service" | "Sale of Service";

export type ServicesMaintenance = {
  id: string;
  serviceName: string;
  serviceType: ServicesMaintenanceServiceType;
  description: string;
  status: ServicesMaintenanceStatus;
  accountSetupMode: ServicesMaintenanceAccountSetupMode;
  revenueCoaId: string;
  revenueAccountCode: string;
  revenueAccountTitle: string;
  isGeneratedRevenueAccount: boolean;
  createdBy?: string | null;
  createdAt?: string;
  updatedBy?: string | null;
  updatedAt?: string;
};

export type ServicesMaintenanceOption = Pick<ServicesMaintenance, "id" | "serviceName" | "serviceType" | "status"> & {
  name: string;
};

export type ServicesMaintenanceFormValues = {
  serviceName: string;
  serviceType: ServicesMaintenanceServiceType;
  description: string;
  status: ServicesMaintenanceStatus;
  accountSetupMode: ServicesMaintenanceAccountSetupMode;
  revenueCoaId: string;
  expenseParentCoaId?: string;
};

export type ServicesMaintenanceFormErrors = Partial<Record<keyof ServicesMaintenanceFormValues, string>>;

export type ServicesMaintenanceActionMode = "add" | "edit" | "view";

export type ServicesMaintenanceFormPageOptions = {
  existingService?: ServicesMaintenance;
  isOpen?: boolean;
  mode?: ServicesMaintenanceActionMode;
  onSaved?: (service: ServicesMaintenance) => void;
};

export type ServicesMaintenanceStoreOptions = {
  refetchOnMount?: boolean | "always";
};

export type ServicesMaintenanceStatusFilter = "" | ServicesMaintenanceStatus;
export type ServicesMaintenanceSetupModeFilter = "" | ServicesMaintenanceAccountSetupMode;

export type ServicesMaintenanceTableColumnKey =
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

export type ServicesMaintenancePermissions = {
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canExport: boolean;
  canImport: boolean;
};

export type ServicesMaintenanceStatistics = {
  totalServices: number;
  activeServices: number;
  inactiveServices: number;
  accountTitles: number;
};

export type ServicesMaintenanceListResult = {
  services: ServicesMaintenance[];
  statistics: ServicesMaintenanceStatistics;
  permissions: ServicesMaintenancePermissions;
};

export type ServicesMaintenanceDrawerState = {
  mode: ServicesMaintenanceActionMode;
  service?: ServicesMaintenance;
} | null;

export type ServicesMaintenanceDrawerProps = {
  isOpen: boolean;
  mode: ServicesMaintenanceActionMode;
  onClose: () => void;
  onSaved?: (service: ServicesMaintenance) => void;
  service?: ServicesMaintenance;
};

export type ServicesMaintenanceFieldsProps = {
  errors: ServicesMaintenanceFormErrors;
  isReadonly: boolean;
  values: ServicesMaintenanceFormValues;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
};

export type ServicesMaintenanceAccountingSetupTabProps = {
  accountOptions: ModuleChartAccount[];
  canAddExpenseTypeSubAccount?: boolean;
  errors: ServicesMaintenanceFormErrors;
  expenseNextAccountCode?: string;
  expenseParentOptions?: AppAdvancedDropdownOption[];
  isAccountCodeLoading: boolean;
  isExpenseNextAccountCodeLoading?: boolean;
  isLoadingExpenseParentOptions?: boolean;
  isReadonly: boolean;
  mode: ServicesMaintenanceActionMode;
  nextAccountCode: ServiceMaintenanceNextAccountCodeResponseDto | null;
  nextExpenseSubAccountLevel?: AccountLevel | null;
  selectedService?: ServicesMaintenance;
  values: ServicesMaintenanceFormValues;
  onAccountSetupModeChange: (value: ServicesMaintenanceAccountSetupMode) => void;
  onAddAccountTitle: () => void;
  onExpenseParentChange?: (value: string | string[]) => void;
  onOpenExpenseSubAccountDialog?: () => void;
  onRevenueAccountChange: (value: string) => void;
};

import type { ModuleFormFieldProps } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export type ServicesMaintenanceFormFieldProps = ModuleFormFieldProps;

export type ServicesMaintenanceTableProps = {
  filteredServices: ServicesMaintenance[];
  hasActiveFilters: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt?: number | string | Date | null;
  permissions: ServicesMaintenancePermissions;
  query: string;
  services: ServicesMaintenance[];
  statusFilter: ServicesMaintenanceStatusFilter;
  onEditService: (service: ServicesMaintenance) => void;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: ServicesMaintenanceStatusFilter) => void;
  onToggleStatus: (service: ServicesMaintenance) => void;
  onViewService: (service: ServicesMaintenance) => void;
};

export type ServicesMaintenanceTableFiltersProps = {
  exportAllRows: ServicesMaintenance[];
  exportFilteredRows: ServicesMaintenance[];
  hasActiveFilters: boolean;
  isRefreshing: boolean;
  permissions: ServicesMaintenancePermissions;
  query: string;
  statusFilter: ServicesMaintenanceStatusFilter;
  table: Table<ServicesMaintenance>;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: ServicesMaintenanceStatusFilter) => void;
};

export type ServicesMaintenanceTableRowProps = {
  permissions: ServicesMaintenancePermissions;
  row: Row<ServicesMaintenance>;
  onEditService: (service: ServicesMaintenance) => void;
  onToggleStatus: (service: ServicesMaintenance) => void;
  onViewService: (service: ServicesMaintenance) => void;
};

export type ServicesMaintenanceCellContentProps = {
  columnId: string;
  permissions: ServicesMaintenancePermissions;
  service: ServicesMaintenance;
  onEditService: (service: ServicesMaintenance) => void;
  onToggleStatus: (service: ServicesMaintenance) => void;
  onViewService: (service: ServicesMaintenance) => void;
};

export type ServicesMaintenanceImportColumnId = "serviceName" | "serviceType" | "description" | "accountSetupMode" | "revenueCoaId";

export type ServicesMaintenanceImportColumnHeader = {
  className: string;
  id: ServicesMaintenanceImportColumnId;
  label: string;
  stickyLeft?: number;
};

export type ServicesMaintenanceImportColumnWidths = Record<ServicesMaintenanceImportColumnId, number>;

export type ServicesMaintenanceImportCellErrors = Partial<Record<ServicesMaintenanceImportColumnId, string[]>>;

export type ServicesMaintenanceImportPreviewRow = {
  cellErrors: ServicesMaintenanceImportCellErrors;
  id: string;
  rowErrors: string[];
  rowNumber: number;
  service: ServicesMaintenanceFormValues;
};

export type ServicesMaintenanceImportProgress = {
  imported: number;
  total: number;
};

export type ServicesMaintenanceImportMode = "all-rows" | "all-valid" | "selected-valid";

export type ServicesMaintenanceImportDialogProps = {
  existingServices: ServicesMaintenance[];
  isOpen: boolean;
  onClose: () => void;
  onImportServices: (services: ServicesMaintenanceFormValues[]) => Promise<ServicesMaintenance[]>;
};
