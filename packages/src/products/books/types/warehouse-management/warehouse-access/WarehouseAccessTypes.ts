import type { useWarehouseAccessListPage } from "@gr8books/frontend/products/books/hooks/warehouse-management/warehouse-access/useWarehouseAccessListPage";
import type { WarehouseStatus } from "@gr8books/frontend/products/books/types/warehouse-management/warehouses/WarehouseTypes";

export type WarehouseAccessLevel = "Viewer" | "Picker" | "Manager";
export type WarehouseAccessUserFilter = "Available" | "Assigned" | "All";

export type WarehouseAccessPermission =
  "View Stock" | "Receive Stock" | "Issue Stock" | "Transfer Stock" | "Adjust Stock" | "Manage Locations" | "View History";
export type WarehouseAccessRecord = {
  id: string;
  warehouseCode?: string;
  warehouseId?: string;
  warehouseName?: string;
  userId?: string;
  userEmail?: string;
  userName: string;
  accessLevel: WarehouseAccessLevel;
  permissions: WarehouseAccessPermission[];
  status: WarehouseStatus;
};

export type WarehouseAccessDirectoryUser = {
  branchName: string;
  branchNames: string[];
  branchUnitIds: string[];
  companyRoleId: string | null;
  companyRoleName: string | null;
  contactNumber: string | null;
  email: string;
  id: string;
  name: string;
  status: string;
};

export type WarehouseAccessDirectoryBranch = {
  id: string;
  name: string;
};

export type WarehouseAccessStatistics = {
  totalAssignments: number;
  activeAssignments: number;
  inactiveAssignments: number;
  managerAssignments: number;
  pickerAssignments: number;
  viewerAssignments: number;
};

export type WarehouseAccessPermissions = {
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canExport: boolean;
};

export type WarehouseAccessListResponse = {
  warehouseAccess: WarehouseAccessRecord[];
  statistics: WarehouseAccessStatistics;
  permissions: WarehouseAccessPermissions;
};

export type WarehouseAccessDirectoryResponse = {
  users: WarehouseAccessDirectoryUser[];
  branches: WarehouseAccessDirectoryBranch[];
};

export type WarehouseAccessFormValues = {
  accessLevel: WarehouseAccessLevel;
  permissions: WarehouseAccessPermission[];
  status: WarehouseStatus;
  userEmail?: string;
  userId: string;
  userName: string;
  warehouseId: string;
};

export type WarehouseAccessFormErrors = Record<string, Partial<Record<keyof WarehouseAccessRecord | "permissions", string>>>;

export type WarehouseAccessListRecord = {
  id: string;
  recordId: string;
  status: WarehouseStatus;
  values: string[];
  warehouseId: string;
};

export type WarehouseAccessTableProps = {
  hasActiveFilters: boolean;
  page: ReturnType<typeof useWarehouseAccessListPage>;
};
