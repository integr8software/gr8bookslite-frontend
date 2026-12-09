import type { SortingState, VisibilityState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  VehicleTypeRecord,
  VehicleTypeStatus,
  VehicleTypeTableColumnKey,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const VehicleTypesHref = MODULE_ROUTE_MAP.DVT;
export const VehicleTypesModuleCode = "DVT";
export const VehicleTypesParentLabel = "Delivery vehicle master data";
export const VehicleTypesTitle = "Vehicle Types";
export const VehicleTypesDescription = "Maintain vehicle plate numbers, type names, and status used on delivery documents.";
export const VehicleTypesDrawerFormId = "vehicle-types-drawer-form";
export const VehicleTypesTablePaginationStorageKey = "delivery-vehicle-management:vehicle-types";
export const VehicleTypesTablePreferencesStorageKey = "gr8booksneo:vehicle-types:table-preferences";
export const VehicleTypesTablePreferencesModuleKey = "delivery-vehicle-management:vehicle-types";

export const VehicleTypeStatuses = {
  Active: "Active",
  Inactive: "Inactive",
} as const satisfies Record<string, VehicleTypeStatus>;

export const VehicleTypeStatusOptions = [VehicleTypeStatuses.Active, VehicleTypeStatuses.Inactive] as const satisfies readonly VehicleTypeStatus[];

export const VehicleTypesTableColumns: readonly ({ key: VehicleTypeTableColumnKey; label: string; className: string } | { label: string; className: string })[] = [
  { key: "code", label: "Plate No.", className: "w-[14%]" },
  { key: "name", label: "Type Name", className: "w-[24%]" },
  { key: "description", label: "Description", className: "w-[30%]" },
  { key: "createdBy", label: "Created By", className: "w-[14%]" },
  { key: "createdAt", label: "Date Created", className: "w-[16%]" },
  { key: "updatedBy", label: "Updated By", className: "w-[14%]" },
  { key: "updatedAt", label: "Date Modified", className: "w-[16%]" },
  { key: "status", label: "Status", className: "w-[12%] text-center" },
  { label: "Action", className: "w-[14%] text-center" },
];

export const VehicleTypesDefaultColumnOrder = VehicleTypesTableColumns.map((column) => ("key" in column ? column.key : "actions"));

export const VehicleTypesDefaultColumnVisibility: VisibilityState = {
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};

export const VehicleTypesDefaultSorting: SortingState = [{ id: "code", desc: false }];

export const VehicleTypesExportColumns: ModuleTableExportColumn<VehicleTypeRecord>[] = VehicleTypesTableColumns.flatMap((column) =>
  "key" in column ? [{ header: column.label, id: column.key, value: (record: VehicleTypeRecord) => record[column.key] ?? "" }] : [],
);

export const VehicleTypesActionCopy = {
  add: { title: "Add Vehicle Type", description: "Create a vehicle type that can be selected on delivery documents." },
  edit: { title: "Edit Vehicle Type", description: "Update the vehicle plate number, type name, description, or status." },
  view: { title: "View Vehicle Type", description: "Review the vehicle type details." },
} as const;
