import type { ItemQuickEntryRow } from '@gr8books/frontend/products/books/types/item-management/items/ItemQuickEntryTypes';

export function createItemQuickEntryRow(): ItemQuickEntryRow {
  return { id: crypto.randomUUID(), code: '', name: '', itemType: '', categoryId: '', unitOfMeasurementId: '', brand: '', cost: 0, sellingPrice: 0, taxTreatment: '' };
}

export function calculateItemSuggestedPrice(cost: number, taxPercentage: number) {
  return Math.round(cost * (1 + taxPercentage / 100) * 100) / 100;
}

export function isItemQuickEntryRowPopulated(row: ItemQuickEntryRow) {
  return Boolean(row.code.trim() || row.name.trim() || row.brand.trim() || row.cost || row.sellingPrice);
}
