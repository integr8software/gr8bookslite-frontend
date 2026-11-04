import { z } from 'zod';
import type { ItemQuickEntryRow } from '@gr8books/frontend/products/books/types/item-management/items/ItemQuickEntryTypes';

const schema = z.object({
  name: z.string().trim().min(1, 'Enter an item name.').max(150),
  itemType: z.enum(['Goods', 'Services', 'Expenses', 'Fixed Asset'], { message: 'Select an item type.' }),
  categoryId: z.string().regex(/^[1-9][0-9]*$/, 'Select a category.'),
  unitOfMeasurementId: z.string().regex(/^[1-9][0-9]*$/, 'Select a unit.'),
  brand: z.string().trim().max(150),
  cost: z.number().finite().nonnegative('Cost must not be negative.'),
  sellingPrice: z.number().finite().nonnegative('Selling price must not be negative.'),
});

export function validateItemQuickEntryRows(rows: ItemQuickEntryRow[], autoCode: boolean, existingCodes: string[]) {
  const errors: Record<string, string> = {};
  const codes = new Set(existingCodes.map((code) => code.trim().toLowerCase()));
  for (const row of rows) {
    const parsed = schema.safeParse(row);
    if (!parsed.success) errors[row.id] = parsed.error.issues[0].message;
    if (!autoCode) {
      const code = row.code.trim().toLowerCase();
      if (!code) errors[row.id] ??= 'Enter an item code.';
      else if (code.length > 50) errors[row.id] ??= 'Item code must be 50 characters or less.';
      else if (codes.has(code)) errors[row.id] ??= 'Item code already exists or is repeated.';
      codes.add(code);
    }
  }
  return errors;
}
