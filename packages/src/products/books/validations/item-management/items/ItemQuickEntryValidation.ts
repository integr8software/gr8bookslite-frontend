import { z } from 'zod';
import { ItemTypeOptions } from '@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants';
import { createItemQuickEntryRow } from '@gr8books/frontend/products/books/data/item-management/items/ItemQuickEntryData';
import type { ItemFormValues } from '@gr8books/frontend/products/books/types/item-management/items/ItemImportTypes';
import type { ItemQuickEntryRow } from '@gr8books/frontend/products/books/types/item-management/items/ItemQuickEntryTypes';

const schema = z.object({
  name: z.string().trim().min(1, 'Enter an item name.').max(150),
  itemType: z.enum(['Goods', 'Services', 'Expenses', 'Fixed Asset'], { message: 'Select an item type.' }),
  categoryId: z.string().regex(/^[1-9][0-9]*$/, 'Select a category.'),
  unitOfMeasurementId: z.string().regex(/^[1-9][0-9]*$/, 'Select a unit.'),
  brand: z.string().trim().max(150),
  cost: z.number().finite().nonnegative('Standard cost must not be negative.'),
  wholesalePrice: z.number().finite().nonnegative('Wholesale price must not be negative.'),
  wholesaleQuantity: z.number().int().min(1, 'Wholesale quantity must be at least 1.'),
  promoPrice: z.number().finite().nonnegative('Promo price must not be negative.'),
  discount: z.number().min(0).max(100, 'Discount cannot exceed 100%'),
  taxTreatment: z.string().trim().min(1, 'Select a VAT type.'),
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

export function mapItemQuickEntryImportRows(
  imported: ItemFormValues[],
  options: {
    categories: { id: string; code: string; name: string }[];
    units: { value: string; name: string }[];
    taxes: { value: string; label: string }[];
  },
): ItemQuickEntryRow[] {
  const normalize = (value: string) => value.trim().toLowerCase();
  const resolve = (value: string, choices: { value: string; labels: string[] }[], field: string, rowNumber: number) => {
    if (!value.trim()) return '';
    const match = choices.find((choice) => [choice.value, ...choice.labels].some((label) => normalize(label) === normalize(value)));
    if (!match) throw new Error(`Row ${rowNumber}: ${field} "${value}" was not found.`);
    return match.value;
  };
  const readNumber = (value: string, field: string, rowNumber: number, fallback: number, integer = false, maximum?: number) => {
    if (!value.trim()) return fallback;
    const parsed = Number(value.replaceAll(',', ''));
    const result = (integer ? z.number().int().min(1) : z.number().finite().nonnegative()).safeParse(parsed);
    if (!result.success || (maximum !== undefined && parsed > maximum))
      throw new Error(`Row ${rowNumber}: enter a valid ${field}.`);
    return parsed;
  };

  return imported.map((entry, index) => {
    const rowNumber = index + 2;
    const itemType = resolve(entry.itemType, ItemTypeOptions.map((type) => ({ value: type, labels: [] })), 'item type', rowNumber);
    return {
      ...createItemQuickEntryRow(),
      code: entry.code.trim(),
      name: entry.name.trim(),
      itemType: itemType as ItemQuickEntryRow['itemType'],
      categoryId: resolve(entry.primaryCategory, options.categories.map((category) => ({ value: category.id, labels: [category.name, category.code] })), 'category', rowNumber),
      unitOfMeasurementId: resolve(entry.uom, options.units.map((unit) => ({ value: unit.value, labels: [unit.name] })), 'unit of measure', rowNumber),
      brand: entry.brand?.trim() ?? '',
      cost: readNumber(entry.cost, 'standard cost', rowNumber, 0),
      wholesalePrice: readNumber(entry.wholesalePrice, 'wholesale price', rowNumber, 0),
      wholesaleQuantity: readNumber(entry.wholesaleQuantity, 'wholesale quantity', rowNumber, 1, true),
      promoPrice: readNumber(entry.promoPrice, 'promo price', rowNumber, 0),
      discount: readNumber(entry.discount, 'discount from 0 to 100%', rowNumber, 0, false, 100),
      taxTreatment: resolve(entry.taxTreatment, options.taxes.map((tax) => ({ value: tax.value, labels: [tax.label] })), 'VAT type', rowNumber),
    };
  });
}
