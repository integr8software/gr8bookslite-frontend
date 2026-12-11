import type { SortingState, VisibilityState } from "@tanstack/react-table";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { ItemVariationRecord } from "@gr8books/frontend/products/books/types/item-management/item-variations/ItemVariationsTypes";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";

export const ItemVariationsHref = MODULE_ROUTE_MAP.IV;

export const ItemVariationsApiPath = "/item-management/item-variations";

export const ItemVariationsTitle = "Item Variations";

export const ItemVariationsDescription =
  "Maintain reusable item variations and values assigned to item records.";

export const ItemVariationsDrawerFormId = "item-variations-drawer-form";

export const ItemVariationsPaginationStorageKey = "maintenance.item-variations";

export const ItemVariationActiveStatus: ItemVariationRecord["status"] = "Active";
export const ItemVariationInactiveStatus: ItemVariationRecord["status"] = "Inactive";
export const ItemVariationStatusOptions = [
  ItemVariationActiveStatus,
  ItemVariationInactiveStatus,
] as const satisfies readonly ItemVariationRecord["status"][];

export const ItemVariationsTableColumns = [
  { key: "name", label: "Variation Name", className: "w-[27%]" },
  { key: "values", label: "Values", className: "w-[53%]" },
  { key: "status", label: "Status", className: "w-[8%] text-center" },
  { key: "createdBy", label: "Created By", className: "w-[10%]" },
  { key: "createdAt", label: "Date Created", className: "w-[12%]" },
  { key: "updatedBy", label: "Updated By", className: "w-[10%]" },
  { key: "updatedAt", label: "Date Modified", className: "w-[12%]" },
  { label: "Action", className: "w-[12%] text-center" },
] as const;

export const ItemVariationsTablePreferencesStorageKey =
  "gr8booksneo:item-variations:table-preferences";
export const ItemVariationsTablePreferencesModuleKey = "maintenance:item-variations";
export const ItemVariationsDefaultColumnOrder = ItemVariationsTableColumns.map((column) =>
  "key" in column ? column.key : "actions",
);

export const ItemVariationsDefaultColumnVisibility: VisibilityState = {
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};

export const ItemVariationsDefaultSorting: SortingState = [{ id: "name", desc: false }];

export const ItemVariationsExportColumns: ModuleTableExportColumn<ItemVariationRecord>[] = [
  ...ItemVariationsTableColumns.flatMap((column) =>
    "key" in column
      ? [
          {
            header: column.label,
            id: column.key,
            value:
              column.key === "values"
                ? (record: ItemVariationRecord) =>
                    record.values.map((value) => value.label).join(", ")
                : column.key,
          },
        ]
      : [],
  ),
];
