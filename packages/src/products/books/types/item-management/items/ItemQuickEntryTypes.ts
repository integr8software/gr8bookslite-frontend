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
  sellingPrice: number;
  taxTreatment: string;
};
