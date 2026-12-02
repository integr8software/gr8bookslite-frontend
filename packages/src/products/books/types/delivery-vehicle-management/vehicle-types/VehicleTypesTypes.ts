import type { Row, Table } from "@tanstack/react-table";

export type VehicleTypeStatus = "Active" | "Inactive";
export type VehicleTypeStatusFilter = VehicleTypeStatus | "";
export type VehicleTypeActionMode = "add" | "edit" | "view";

export type VehicleTypeRecord = {
  id: string;
  code: string;
  name: string;
  description: string;
  status: VehicleTypeStatus;
  createdBy?: string | null;
  createdAt?: string;
  updatedBy?: string | null;
  updatedAt?: string | null;
};

export type VehicleTypeOption = Pick<VehicleTypeRecord, "id" | "code" | "name">;

export type VehicleTypeFormValues = {
  code: string;
  name: string;
  description: string;
  status: VehicleTypeStatus;
};

export type VehicleTypeFormErrors = Partial<Record<keyof VehicleTypeFormValues, string>>;

export type VehicleTypePermissions = {
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canExport: boolean;
};

export type VehicleTypeStatistics = {
  totalVehicleTypes: number;
  activeVehicleTypes: number;
  inactiveVehicleTypes: number;
};

export type VehicleTypeListResult = {
  vehicleTypes: VehicleTypeRecord[];
  statistics: VehicleTypeStatistics;
  permissions: VehicleTypePermissions;
};

export type VehicleTypeTableColumnKey = "code" | "name" | "description" | "status" | "createdBy" | "createdAt" | "updatedBy" | "updatedAt";

export type VehicleTypeDrawerState = { mode: VehicleTypeActionMode; vehicleType?: VehicleTypeRecord } | null;

export type VehicleTypeDrawerProps = {
  isOpen: boolean;
  mode: VehicleTypeActionMode;
  vehicleType?: VehicleTypeRecord;
  onClose: () => void;
  onSaved?: (vehicleType: VehicleTypeRecord) => void;
};

export type VehicleTypeFormPageOptions = {
  existingVehicleType?: VehicleTypeRecord;
  isOpen: boolean;
  mode: VehicleTypeActionMode;
  onSaved?: (vehicleType: VehicleTypeRecord) => void;
};

export type VehicleTypeFieldsProps = {
  errors: VehicleTypeFormErrors;
  isReadonly: boolean;
  values: VehicleTypeFormValues;
  onFieldChange: (field: keyof VehicleTypeFormValues, value: string) => void;
};

export type VehicleTypeRowActions = {
  permissions: VehicleTypePermissions;
  onEdit: (vehicleType: VehicleTypeRecord) => void;
  onToggleStatus: (vehicleType: VehicleTypeRecord) => void;
  onView: (vehicleType: VehicleTypeRecord) => void;
};

export type VehicleTypeTableRowProps = VehicleTypeRowActions & { row: Row<VehicleTypeRecord> };

export type VehicleTypeTableFiltersProps = {
  exportAllRows: VehicleTypeRecord[];
  exportFilteredRows: VehicleTypeRecord[];
  hasActiveFilters: boolean;
  isRefreshing: boolean;
  permissions: VehicleTypePermissions;
  query: string;
  statusFilter: VehicleTypeStatusFilter;
  table: Table<VehicleTypeRecord>;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: VehicleTypeStatusFilter) => void;
};
