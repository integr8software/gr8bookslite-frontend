import { z } from "zod";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { ItemImportRow, ItemFormErrors } from "@gr8books/frontend/products/books/types/item-management/items/ItemImportTypes";
const schema = z.object({
  code: z.string().trim().max(50),
  name: z.string().trim().min(1).max(150),
  itemType: z.enum(["Goods", "Services", "Expenses", "Fixed Asset"], { message: "Select an item type." }),
  uom: z.string().regex(/^[1-9][0-9]*$/, "Enter a UOM ID."),
  primaryCategory: z.string().regex(/^[1-9][0-9]*$/, "Enter a category ID."),
  description: z.string().max(500),
  status: z.enum(["Active", "Inactive"]),
});
export function validateItemImportRows(rows: ItemImportRow[], existing: ItemRecord[], autoCode: boolean): ItemFormErrors[] {
  void existing;
  return rows.map((row) => {
    const errors: ItemFormErrors = {};
    const result = schema.safeParse(row);
    if (!result.success) for (const issue of result.error.issues) errors[issue.path[0] as keyof ItemFormErrors] ??= issue.message;
    if (!autoCode && !row.code.trim()) errors.code = "Enter an item code or configure automatic item numbering.";
    if (
      row.code &&
      (existing.some((item) => item.code.toLowerCase() === row.code.toLowerCase()) ||
        rows.filter((item) => item.code.toLowerCase() === row.code.toLowerCase()).length > 1)
    )
      errors.code = "Duplicate item code.";
    return errors;
  });
}

