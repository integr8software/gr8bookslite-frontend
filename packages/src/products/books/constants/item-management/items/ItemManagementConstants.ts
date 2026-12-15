import type {
  ItemBehavior,
  ItemCategoryAccountingSetup,
  ItemCategoryTableColumnKey,
  ItemPerishability,
  ItemRecord,
  ItemStatus,
  ItemTableColumnKey,
} from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { ModuleTableExportColumn } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableExportButton";
import type { VisibilityState } from "@tanstack/react-table";

export const ItemsHref = MODULE_ROUTE_MAP.I;
export const ItemCategoryHref = MODULE_ROUTE_MAP.IC;
export const ItemRecordsStorageKey = "gr8booksneo:item-management:items";

export const LegacyItemTaxNameAliases: Readonly<Record<string, string>> = {
  "VAT Exclusive": "VAT 12% Exclusive",
  "VAT Inclusive": "VAT 12% Inclusive",
};

export const ItemActiveStatus = "Active" as const;
export const ItemInactiveStatus = "Inactive" as const;
export const ItemDefaultStatus = ItemActiveStatus;

export const ItemStatusOptions = [
  ItemActiveStatus,
  ItemInactiveStatus,
] as const satisfies readonly ItemStatus[];

export const ItemPerishabilityOptions = [
  "Non Perishable",
  "Perishable",
] as const satisfies readonly ItemPerishability[];

export const ItemBehaviorOptions = [
  "Sellable Item",
  "Purchasable Item",
  "Issuable Item",
  "Returnable Item",
  "Non-Inventory Item",
  "Raw Material",
  "Semi-Finished Goods/WIP",
  "Finished Goods",
  "Asset Item",
  "Consumable Item",
] as const satisfies readonly ItemBehavior[];

export const ItemTypeOptions = ["Goods", "Services", "Expenses", "Fixed Asset"] as const;

export const ItemCategoryPaginationStorageKey = "maintenance.items.item-category.classification";

export const ItemCategoryUnassignedRecordId = "item-category-unassigned";

export const ItemCategoryAccountingAccountOptions = [
  "Inventory - Merchandise",
  "Inventory - Supplies",
  "Inventory - Finished Goods",
  "Sales - Merchandise",
  "Sales - Services",
  "Cost of Sales - Merchandise",
  "Expense - Operating Supplies",
] as const;

export const ItemCategorySystemDefaultAccountingSetup: ItemCategoryAccountingSetup = {
  inventoryAccount: "Inventory - Merchandise",
  salesAccount: "Sales - Merchandise",
  costOfSalesAccount: "Cost of Sales - Merchandise",
  expenseAccount: "Expense - Operating Supplies",
};

export const ItemWarehouseOptions = ["Main Warehouse", "North Warehouse"] as const;

export const ItemsTablePaginationStorageKey = "maintenance.items.items";

export const ItemsTableColumns: Array<
  | {
      key: ItemTableColumnKey;
      label: string;
      className: string;
    }
  | {
      id: "actions";
      label: string;
      className: string;
    }
> = [
  { key: "code", label: "Item Code", className: "w-[10%]" },
  { key: "skuCode", label: "SKU", className: "w-[10%]" },
  { key: "name", label: "Item Name", className: "w-[20%]" },
  { key: "category", label: "Category", className: "w-[14%]" },
  { key: "uom", label: "UOM", className: "w-[7%]" },
  { key: "costPrice", label: "Standard Cost", className: "w-[10%]" },
  { key: "wholesalePrice", label: "Wholesale Price", className: "w-[11%]" },
  { key: "wholesaleQuantity", label: "Wholesale QTY", className: "w-[9%]" },
  { key: "promoPrice", label: "Promo Price", className: "w-[10%]" },
  { key: "discount", label: "Discount", className: "w-[8%]" },
  { key: "status", label: "Status", className: "w-[8%] text-center" },
  { key: "createdBy", label: "Created By", className: "w-[10%]" },
  { key: "createdAt", label: "Date Created", className: "w-[12%]" },
  { key: "updatedBy", label: "Updated By", className: "w-[10%]" },
  { key: "updatedAt", label: "Date Modified", className: "w-[12%]" },
  { id: "actions", label: "Actions", className: "w-[11%] text-center" },
];

export const ItemsDefaultColumnVisibility: VisibilityState = {
  createdBy: false,
  createdAt: false,
  updatedBy: false,
  updatedAt: false,
};

export const ItemsExportColumns: ModuleTableExportColumn<ItemRecord>[] = ItemsTableColumns.flatMap(
  (column) =>
    "key" in column
      ? [
          {
            header: column.label,
            id: column.key,
            value: column.key,
          },
        ]
      : [],
);

export const ItemCategoryTableColumns: Array<
  | {
      key: ItemCategoryTableColumnKey;
      label: string;
      className: string;
    }
  | {
      id: "actions";
      label: string;
      className: string;
    }
> = [
  { key: "name", label: "Category Name", className: "w-[34rem]" },
  { key: "parentName", label: "Parent Category", className: "w-[12rem]" },
  {
    key: "accountingSetupStatus",
    label: "Accounting Setup",
    className: "w-[11rem]",
  },
  { key: "status", label: "Status", className: "w-[8rem] text-center" },
  { id: "actions", label: "Actions", className: "w-[9rem] text-center" },
];

export const ItemsFormPageCopy = {
  add: {
    title: "New Item",
    description:
      "Create an item master record for products, services, assets, and tracked inventory.",
  },
  edit: {
    title: "Edit Item",
    description: "Update classification, behavior, supplier, inventory, pricing, and tax details.",
  },
  view: {
    title: "Item",
    description: "Review item master information, supplier links, and inventory setup.",
  },
} as const;
