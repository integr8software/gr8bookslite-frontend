import type { ReactNode } from "react";
import type { useWarehouseListPage } from "@gr8books/frontend/products/books/hooks/warehouse-management/warehouses/useWarehouseListPage";
import type { WarehouseAccessRecord } from "@gr8books/frontend/products/books/types/warehouse-management/warehouse-access/WarehouseAccessTypes";
import type {
  WarehouseInventoryStockItem as WarehouseStockItem,
  WarehouseInventoryStockMovement as WarehouseStockMovement,
} from "@gr8books/frontend/products/books/types/warehouse-management/warehouse-inventory-stock/WarehouseInventoryStockTypes";
import type { WarehouseTransferRecord } from "@gr8books/frontend/products/books/types/warehouse-management/warehouse-transfers/WarehouseTransferTypes";
import type { WarehouseStorageRecord } from "@gr8books/frontend/products/books/types/warehouse-management/warehouse-storage/WarehouseStorageTypes";

export type WarehouseStatus = "Active" | "Inactive";
export type WarehouseBranchAvailabilityMode = "All Branches" | "Specific Branches" | "Except Branches";

export type WarehouseBranchAvailability = WarehouseBranchAvailabilityMode;
export type WarehouseViewMode = "list" | "grid";

export type WarehouseRecord = {
  id: string;
  code: string;
  name: string;
  branchUnitIds: string[];
  branchAvailabilityMode: WarehouseBranchAvailabilityMode;
  branchName: string;
  availability: WarehouseBranchAvailability;
  availableBranches: string[];
  managerName: string;
  status: WarehouseStatus;
  address: string;
  contactNo: string;
  description: string;
  createdBy: string | null;
  createdAt: string | null;
  updatedBy: string | null;
  updatedAt: string | null;
  access: WarehouseAccessRecord[];
  items: WarehouseStockItem[];
  locations: WarehouseStorageRecord[];
  movements: WarehouseStockMovement[];
  transfers: WarehouseTransferRecord[];
};

export type WarehouseStatistics = {
  totalWarehouses: number;
  activeWarehouses: number;
  inactiveWarehouses: number;
};

export type WarehousePermissions = {
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canExport: boolean;
};

export type WarehouseListResponse = {
  warehouses: WarehouseRecord[];
  statistics: WarehouseStatistics;
  permissions: WarehousePermissions;
};

export type WarehouseFormValues = {
  code: string;
  name: string;
  branchUnitIds: string[];
  branchAvailabilityMode: WarehouseBranchAvailabilityMode;
  availableBranches: string[];
  managerName: string;
  status: WarehouseStatus;
  address: string;
  contactNo: string;
  description: string;
};

export type WarehouseFormErrors = Partial<Record<keyof WarehouseFormValues, string>>;

export type WarehouseActionMode = "add" | "edit" | "view";

export type DrawerState = { mode: WarehouseActionMode; warehouse?: WarehouseRecord } | null;

export type WarehouseRecordActionsProps = {
  permissions: WarehousePermissions;
  warehouse: WarehouseRecord;
  onDeleteWarehouse: (warehouse: WarehouseRecord) => void;
  onEditWarehouse: (warehouse: WarehouseRecord) => void;
  onViewWarehouse: (warehouse: WarehouseRecord) => void;
};

export type WarehouseTableProps = Pick<ReturnType<typeof useWarehouseListPage>, "isLoading" | "lastSyncedAt" | "setPendingDeleteWarehouse" | "table"> & {
  permissions: WarehousePermissions;
  toolbar?: ReactNode;
  onEditWarehouse: (warehouse: ReturnType<typeof useWarehouseListPage>["warehouses"][number]) => void;
  onViewWarehouse: (warehouse: ReturnType<typeof useWarehouseListPage>["warehouses"][number]) => void;
};

export type WarehouseTableRowProps = {
  permissions: WarehousePermissions;
  warehouse: WarehouseTableRecord;
  visibleColumnIds: string[];
  onDeleteWarehouse: (warehouse: WarehouseRecord) => void;
  onEditWarehouse: (warehouse: WarehouseRecord) => void;
  onViewWarehouse: (warehouse: WarehouseRecord) => void;
};

export type WarehouseTableColumnKey =
  | "code"
  | "name"
  | "address"
  | "description"
  | "availableBranchLabel"
  | "managerName"
  | "totalItems"
  | "inventoryValue"
  | "status"
  | "createdBy"
  | "createdAt"
  | "updatedBy"
  | "updatedAt";

export type WarehouseTableRecord = WarehouseRecord & {
  availableBranchLabel: string;
  availableBranchNameSet: Set<string>;
  totalItems: number;
  inventoryValue: number;
};
