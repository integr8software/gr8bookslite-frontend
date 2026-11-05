export type ItemImportColumnId = "code" | "name" | "itemType" | "uom" | "primaryCategory" | "description" | "status";
export type ItemFormValues = Record<ItemImportColumnId | "code", string>;
export type ItemImportRow = ItemFormValues & { id: string };
export type ItemFormErrors = Partial<Record<ItemImportColumnId | "code", string>>;
export type ItemImportMode = "all-rows" | "all-valid" | "selected-valid";
