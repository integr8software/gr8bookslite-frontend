import type { SortingState, VisibilityState } from "@tanstack/react-table";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type {
  Services,
  ServicesAccountSetupMode,
  ServicesImportColumnHeader,
  ServicesImportColumnId,
  ServicesImportColumnWidths,
  ServicesStatus,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const ServicesHref = getModuleRoute("SM");
export const ServicesApiPath = "/financial-setup/services";
export const ServicesParentLabel = "Accounting master data";
export const ServicesTitle = "Services";
export const ServicesDescription = "Maintain sellable services and their revenue account setup.";
export const ServicesDrawerFormId = "services-drawer-form";

export const ServicesStatuses = {
  Active: "Active",
  Inactive: "Inactive",
} as const satisfies Record<string, ServicesStatus>;

export const ServicesStatusOptions = [
  ServicesStatuses.Active,
  ServicesStatuses.Inactive,
] as const satisfies readonly ServicesStatus[];
export const ServicesAccountSetupModeOptions = [
  "Existing",
  "Auto",
] as const satisfies readonly ServicesAccountSetupMode[];

export const ServicesTablePaginationStorageKey = "maintenance:financial-management:services";
export const ServicesTablePreferencesStorageKey = "gr8booksneo:services:table-preferences";
export const ServicesTablePreferencesModuleKey = "maintenance:services";

export const ServicesTableColumns = [
  { key: "serviceName", label: "Service Name", className: "w-[18%]" },
  { key: "serviceType", label: "Type of Service", className: "w-[14%]" },
  { key: "description", label: "Description", className: "w-[20%]" },
  { key: "revenueAccountCode", label: "Account Code", className: "w-[12%]" },
  { key: "revenueAccountTitle", label: "Account Title", className: "w-[20%]" },
  { key: "createdBy", label: "Created By", className: "w-[14%]" },
  { key: "createdAt", label: "Date Created", className: "w-[16%]" },
  { key: "updatedBy", label: "Updated By", className: "w-[14%]" },
  { key: "updatedAt", label: "Date Modified", className: "w-[16%]" },
  { key: "status", label: "Status", className: "w-[11%] text-center" },
  { label: "Action", className: "w-[16%] text-center" },
] as const;

export const ServicesDefaultColumnOrder = ServicesTableColumns.map((column) =>
  "key" in column ? column.key : "actions",
);
export const ServicesDefaultColumnVisibility: VisibilityState = {
  description: false,
  revenueAccountCode: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const ServicesDefaultSorting: SortingState = [{ id: "serviceName", desc: false }];

/** Sort and export the displayed account (revenue, or expense for Purchase of Service), not the revenue-only fields. */
export const ServicesColumnValueKeys: Partial<Record<keyof Services, keyof Services>> = {
  revenueAccountCode: "accountCode",
  revenueAccountTitle: "accountTitle",
};

export const ServicesExportColumns: ModuleTableExportColumn<Services>[] = ServicesTableColumns.flatMap(
  (column) => ("key" in column ? [{ header: column.label, id: column.key, value: ServicesColumnValueKeys[column.key] ?? column.key }] : []),
);

export const ServicesActionCopy = {
  add: {
    title: "New Service",
    description: "Create a service and resolve its revenue account setup.",
  },
  edit: {
    title: "Edit Service",
    description: "Update service details and keep its generated revenue account synchronized.",
  },
  view: {
    title: "View Service",
    description: "Review service details and accounting setup.",
  },
} as const;

export const ServicesImportTemplateHeaders = [
  "Service Name",
  "Type of Service",
  "Description",
  "Account Code",
  "Account Title",
  "Status",
];

export const ServicesImportDefaultColumnIndexes: Record<ServicesImportColumnId, number> = {
  serviceName: 0,
  serviceType: 1,
  description: 2,
  accountCode: 3,
  accountTitle: 4,
  status: 5,
};

export const ServicesImportFieldOrder: ServicesImportColumnId[] = [
  "serviceName",
  "serviceType",
  "description",
  "accountCode",
  "accountTitle",
  "status",
];

export const ServicesImportSelectionColumnWidth = ModuleImportFixedColumnsWidth;

export const ServicesImportDefaultColumnWidths: ServicesImportColumnWidths = {
  serviceName: 240,
  serviceType: 160,
  description: 280,
  accountCode: 180,
  accountTitle: 280,
  status: 130,
};

export const ServicesImportColumnHeaders: ServicesImportColumnHeader[] = [
  {
    className: "z-40 px-3",
    id: "serviceName",
    label: "Service Name",
    stickyLeft: ServicesImportSelectionColumnWidth,
  },
  { className: "px-3", id: "serviceType", label: "Type of Service" },
  { className: "px-3", id: "description", label: "Description" },
  { className: "px-3", id: "accountCode", label: "Account Code" },
  { className: "px-3", id: "accountTitle", label: "Account Title" },
  { className: "px-3", id: "status", label: "Status" },
];

export const ServicesServiceTypeOptions = ["Purchase of Service", "Sale of Service"] as const;
export const ServicesImportPreviewColumnCount = ServicesImportFieldOrder.length + 1;
