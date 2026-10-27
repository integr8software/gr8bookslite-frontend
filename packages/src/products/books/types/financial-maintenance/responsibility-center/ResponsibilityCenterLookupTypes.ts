import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type ResponsibilityCenterLookupOption = AppAdvancedDropdownOption & {
  centerId: string;
  code: string;
  name: string;
  typeName?: string;
  classificationName?: string;
  [key: string]: unknown;
};

export type ResponsibilityCenterLookupQuery = {
  classificationId?: string;
  search?: string;
  typeId?: string;
  status?: string;
};
