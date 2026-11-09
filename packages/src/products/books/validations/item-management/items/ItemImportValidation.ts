import { z } from "zod";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { ItemImportRow, ItemFormErrors } from "@gr8books/frontend/products/books/types/item-management/items/ItemImportTypes";
const schema = z.object({
  code: z.string().trim().max(50),
  name: z.string().trim().min(1).max(150),
  itemType: z.enum(["Goods", "Services", "Expenses", "Fixed Asset"], { message: "Select an item type." }),
  uom: z.string().regex(/^[1-9][0-9]*$/, "Enter a UOM ID."),
  primaryCategory: z.string().regex(/^[1-9][0-9]*$/, "Enter a category ID."),
  cost: z.string().trim().min(1, "Enter a standard cost.").refine((value) => Number.isFinite(Number(value)) && Number(value) >= 0, "Enter a nonnegative standard cost."),
  wholesalePrice: z.string().trim().min(1, "Enter a wholesale price.").refine((value) => Number.isFinite(Number(value)) && Number(value) >= 0, "Enter a nonnegative wholesale price."),
  wholesaleQuantity: z.string().trim().regex(/^[1-9][0-9]*$/, "Enter a whole wholesale quantity of at least 1."),
  promoPrice: z.string().trim().min(1, "Enter a promo price.").refine((value) => Number.isFinite(Number(value)) && Number(value) >= 0, "Enter a nonnegative promo price."),
  discount: z.string().trim().min(1, "Enter a discount.").refine((value) => Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 100, "Enter a discount from 0 to 100%."),
  taxTreatment: z.string().trim().min(1, "Enter a VAT type ID."),
  description: z.string().max(500),
  status: z.enum(["Active", "Inactive"]),
});
export function validateItemImportRows(
  rows: ItemImportRow[],
  existing: ItemRecord[],
  autoCode: boolean,
  activeTaxDefinitionIds?: ReadonlySet<string>,
): ItemFormErrors[] {
  return rows.map((row) => {
    const errors: ItemFormErrors = {};
    const result = schema.safeParse(row);
    if (!result.success) for (const issue of result.error.issues) errors[issue.path[0] as keyof ItemFormErrors] ??= issue.message;
    if (row.taxTreatment.trim() && activeTaxDefinitionIds && !activeTaxDefinitionIds.has(row.taxTreatment.trim()))
      errors.taxTreatment = "Enter an active VAT type ID.";
    if (!autoCode && !row.code.trim()) errors.code = "Enter an item code or configure automatic item numbering.";
    if (
      row.code &&
      (existing.some((item) => item.code.trim().toLowerCase() === row.code.trim().toLowerCase()) ||
        rows.filter((item) => item.code.trim().toLowerCase() === row.code.trim().toLowerCase()).length > 1)
    )
      errors.code = "Duplicate item code.";
    return errors;
  });
}

