import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type CollectionTypeLookupOption = AppAdvancedDropdownOption & {
  id: string;
  type: string;
  defaultAccountName: string;
  accountCode?: string;
  accountTitle?: string;
  chartAccountId?: string | null;
  accountType?: string | null;
  accountNature?: string | null;
  status?: string;
  [key: string]: unknown;
};

export type CollectionTypeLookupQuery = {
  includeReceiptTypes?: boolean;
  search?: string;
  status?: string;
};
