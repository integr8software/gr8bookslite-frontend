import type { ItemQuickEntryRow } from '@gr8books/frontend/products/books/types/item-management/items/ItemQuickEntryTypes';

export function createItemQuickEntryRow(): ItemQuickEntryRow {
  return { id: crypto.randomUUID(), code: '', name: '', itemType: '', categoryId: '', unitOfMeasurementId: '', brand: '', cost: 0, wholesalePrice: 0, wholesaleQuantity: 1, promoPrice: 0, discount: 0, taxTreatment: '' };
}

export function calculateItemSuggestedPrice(cost: number, taxPercentage: number) {
  return Math.round(cost * (1 + taxPercentage / 100) * 100) / 100;
}

/** Optional pricing fields left blank fall back to their defaults: 0 for amounts, 1 for wholesale quantity. */
export function applyItemQuickEntryOptionalDefaults(row: ItemQuickEntryRow): ItemQuickEntryRow {
  const orDefault = (value: number, fallback: number) => (Number.isFinite(value) && value !== 0 ? value : fallback);
  return {
    ...row,
    wholesalePrice: orDefault(row.wholesalePrice, 0),
    wholesaleQuantity: orDefault(row.wholesaleQuantity, 1),
    promoPrice: orDefault(row.promoPrice, 0),
    discount: orDefault(row.discount, 0),
  };
}

/**
 * After a save whose outcome is unknown (timeout, lost connection), decide whether the server
 * committed it. Quick entry saves all rows in one transaction, so it either created an item for
 * every row or none. Only items that did not exist before the save attempt are considered.
 */
export function wereItemQuickEntryRowsSaved(
  rows: ItemQuickEntryRow[],
  latestItems: { id: string; code: string; name: string }[],
  itemIdsBeforeSave: ReadonlySet<string>,
  autoCode: boolean,
) {
  const normalize = (value: string) => value.trim().toLowerCase();
  const created = latestItems.filter((item) => !itemIdsBeforeSave.has(item.id));
  if (created.length < rows.length) return false;
  const unmatched = [...created];
  return rows.every((row) => {
    const index = unmatched.findIndex((item) =>
      normalize(item.name) === normalize(row.name) && (autoCode || normalize(item.code) === normalize(row.code)));
    if (index < 0) return false;
    unmatched.splice(index, 1);
    return true;
  });
}

export function isItemQuickEntryRowPopulated(row: ItemQuickEntryRow) {
  const pricing = applyItemQuickEntryOptionalDefaults(row);
  return Boolean(row.code.trim() || row.name.trim() || row.itemType || row.categoryId || row.unitOfMeasurementId || row.brand.trim() || row.cost || pricing.wholesalePrice || pricing.wholesaleQuantity !== 1 || pricing.promoPrice || pricing.discount || row.taxTreatment);
}
