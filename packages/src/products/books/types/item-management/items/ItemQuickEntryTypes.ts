import type { ItemType } from './ItemManagementTypes';

export type ItemQuickEntryRow = {
  id: string;
  code: string;
  name: string;
  itemType: ItemType | '';
  categoryId: string;
  unitOfMeasurementId: string;
  brand: string;
  cost: number;
  wholesalePrice: number;
  wholesaleQuantity: number;
  promoPrice: number;
  discount: number;
  taxTreatment: string;
};
