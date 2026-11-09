import type { ItemImportColumnId } from "@gr8books/frontend/products/books/types/item-management/items/ItemImportTypes";

export const ItemImportColumns: { id: ItemImportColumnId; label: string }[] = [
  { id: "code", label: "Code" },
  { id: "name", label: "Item Name" },
  { id: "itemType", label: "Item Type" },
  { id: "uom", label: "UOM" },
  { id: "primaryCategory", label: "Primary Category" },
  { id: "cost", label: "Standard Cost" },
  { id: "wholesalePrice", label: "Wholesale Price" },
  { id: "wholesaleQuantity", label: "Wholesale QTY" },
  { id: "promoPrice", label: "Promo Price" },
  { id: "discount", label: "Discount (%)" },
  { id: "taxTreatment", label: "VAT Type" },
  { id: "description", label: "Description" },
  { id: "status", label: "Status" },
];
export const ItemImportPageSize = 20;

export const ItemQuickEntryImportColumns: { id: ItemImportColumnId; label: string }[] = [
  { id: "code", label: "Item Code" },
  { id: "name", label: "Item Name" },
  { id: "itemType", label: "Item Type" },
  { id: "primaryCategory", label: "Category" },
  { id: "uom", label: "Unit of Measure" },
  { id: "brand", label: "Brand" },
  { id: "cost", label: "Standard Cost" },
  { id: "wholesalePrice", label: "Wholesale Price" },
  { id: "wholesaleQuantity", label: "Wholesale QTY" },
  { id: "promoPrice", label: "Promo Price" },
  { id: "discount", label: "Discount (%)" },
  { id: "taxTreatment", label: "VAT Type" },
];

export const ItemImportBasicColumns = ItemImportColumns.filter((column) =>
  ["code", "name", "itemType", "uom", "primaryCategory", "cost", "wholesalePrice", "wholesaleQuantity", "promoPrice", "discount", "taxTreatment", "status"].includes(column.id),
);
export const ItemImportColumnWidths: Record<ItemImportColumnId, number> = {
  code: 180,
  name: 260,
  itemType: 180,
  uom: 180,
  primaryCategory: 280,
  brand: 180,
  cost: 160,
  wholesalePrice: 160,
  wholesaleQuantity: 140,
  promoPrice: 160,
  discount: 130,
  taxTreatment: 220,
  description: 280,
  status: 160,
};
