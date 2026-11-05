import type { ItemImportColumnId } from "@gr8books/frontend/products/books/types/item-management/items/ItemImportTypes";

export const ItemImportColumns: { id: ItemImportColumnId; label: string }[] = [
  { id: "code", label: "Code" },
  { id: "name", label: "Item Name" },
  { id: "itemType", label: "Item Type" },
  { id: "uom", label: "UOM" },
  { id: "primaryCategory", label: "Primary Category" },
  { id: "description", label: "Description" },
  { id: "status", label: "Status" },
];
export const ItemImportPageSize = 20;

export const ItemImportBasicColumns = ItemImportColumns.filter((column) =>
  ["code", "name", "itemType", "uom", "primaryCategory", "status"].includes(column.id),
);
export const ItemImportColumnWidths: Record<ItemImportColumnId, number> = {
  code: 180,
  name: 260,
  itemType: 180,
  uom: 180,
  primaryCategory: 280,
  description: 280,
  status: 160,
};
