import type { SortingState, VisibilityState } from "@tanstack/react-table";
import type {
  DiscountsTableRecord,
  DiscountImportColumnHeader,
  DiscountImportColumnId,
  DiscountImportColumnWidths,
  DiscountStatus,
  DiscountTransactionType,
  DiscountTypeFilter,
  DiscountType,
} from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const DiscountsHref = getModuleRoute("DSM");

export const DiscountsApiPath = "/financial-setup/discounts";

export const DiscountsMaxPercentage = 100;

export const DiscountsParentLabel = "Accounting master data";

export const DiscountsTitle = "Discounts";

export const DiscountsDescription =
  "Maintain purchase and sales discount definitions with their generated chart account mapping.";

export const DiscountsDrawerFormId = "discounts-drawer-form";

export const DiscountsTablePaginationStorageKey = "maintenance:financial-management:discounts";

export const DiscountsTableColumns = [
  {
    key: "name",
    label: "Discount Name",
    size: 240,
    className: "",
  },
  {
    key: "accountCode",
    label: "Account Code",
    size: 150,
    className: "",
  },
  {
    key: "accountTitle",
    label: "Account Title",
    size: 260,
    className: "",
  },
  {
    key: "description",
    label: "Description",
    size: 280,
    className: "",
  },
  {
    key: "type",
    label: "Type",
    size: 130,
    className: "text-center",
  },
  {
    key: "discountType",
    label: "Discount Type",
    size: 150,
    className: "text-center",
  },
  {
    key: "amount",
    label: "Value",
    size: 120,
    className: "text-center",
  },
  { key: "createdBy", label: "Created By", size: 160, className: "" },
  { key: "createdAt", label: "Date Created", size: 220, className: "" },
  { key: "updatedBy", label: "Updated By", size: 160, className: "" },
  { key: "updatedAt", label: "Date Modified", size: 220, className: "" },
  {
    key: "status",
    label: "Status",
    size: 140,
    className: "text-center",
  },
  {
    label: "Action",
    size: 168,
    className: "text-center",
  },
] as const;

export const DiscountsTablePreferencesStorageKey = "gr8booksneo:discounts:table-preferences:v2";
export const DiscountsTablePreferencesModuleKey = "maintenance:discounts:v2";
export const DiscountsDefaultColumnOrder = DiscountsTableColumns.map((column) =>
  "key" in column ? column.key : "actions",
);
export const DiscountsDefaultColumnVisibility: VisibilityState = {
  description: false,
  discountType: false,
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};
export const DiscountsDefaultSorting: SortingState = [{ id: "name", desc: false }];

export const DiscountsExportColumns: ModuleTableExportColumn<DiscountsTableRecord>[] = [
  ...DiscountsTableColumns.flatMap((column) =>
    "key" in column
      ? [
          {
            header: column.label,
            id: column.key,
            value: column.key,
          },
        ]
      : [],
  ),
];

export const DiscountsTypeOptions = ["Purchases", "Sales"] as const satisfies readonly DiscountTransactionType[];

export const DiscountsTypeFilterOptions = [
  { value: "All", label: "All Discounts" },
  ...DiscountsTypeOptions.map((type) => ({
    value: type,
    label: type,
  })),
] as const satisfies readonly { value: DiscountTypeFilter; label: string }[];

export const DiscountsValueTypeOptions = ["Percentage", "Fixed"] as const satisfies readonly DiscountType[];

export const DiscountsStatuses = {
  Active: "Active",
  Inactive: "Inactive",
} as const satisfies Record<string, DiscountStatus>;

export const DiscountsStatusOptions = [
  DiscountsStatuses.Active,
  DiscountsStatuses.Inactive,
] as const satisfies readonly DiscountStatus[];

export const DiscountsActionCopy = {
  add: {
    title: "New Discount",
    description: "Create a purchase or sales discount with its chart account.",
  },
  edit: {
    title: "Edit Discount",
    description: "Update the discount value, type, status, and account mapping.",
  },
  view: {
    title: "View Discount",
    description: "Review the configured discount details before making changes.",
  },
} as const;

export const DiscountImportTemplateHeaders = ["Discount Name", "Type", "Description", "Discount Type", "Discount Value", "Status"];

export const DiscountImportDefaultColumnIndexes: Record<DiscountImportColumnId, number> = {
  name: 0,
  type: 1,
  description: 2,
  discountType: 3,
  amount: 4,
  status: 5,
};

export const DiscountImportFieldOrder: DiscountImportColumnId[] = ["name", "type", "description", "discountType", "amount", "status"];

export const DiscountImportSelectionColumnWidth = ModuleImportFixedColumnsWidth;

export const DiscountImportDefaultColumnWidths: DiscountImportColumnWidths = {
  name: 224,
  type: 140,
  description: 280,
  discountType: 160,
  amount: 144,
  status: 130,
};

export const DiscountImportColumnHeaders: DiscountImportColumnHeader[] = [
  {
    className: "z-40 px-3",
    id: "name",
    label: "Discount Name",
    stickyLeft: DiscountImportSelectionColumnWidth,
  },
  {
    className: "px-3",
    id: "type",
    label: "Type",
  },
  {
    className: "px-3",
    id: "description",
    label: "Description",
  },
  {
    className: "px-3",
    id: "discountType",
    label: "Discount Type",
  },
  {
    className: "px-3",
    id: "amount",
    label: "Discount Value",
  },
  { className: "px-3", id: "status", label: "Status" },
];

export const DiscountImportPreviewColumnCount = DiscountImportFieldOrder.length + 1;
