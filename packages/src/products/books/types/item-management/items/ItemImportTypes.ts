export type ItemImportColumnId = "code" | "name" | "itemType" | "uom" | "primaryCategory" | "brand" | "cost" | "wholesalePrice" | "wholesaleQuantity" | "promoPrice" | "discount" | "taxTreatment" | "description" | "status";
export type ItemFormValues = Record<Exclude<ItemImportColumnId, "brand">, string> & { brand?: string };
export type ItemImportRow = ItemFormValues & { id: string };
export type ItemFormErrors = Partial<Record<ItemImportColumnId | "code", string>>;
export type ItemImportMode = "all-rows" | "all-valid" | "selected-valid";
