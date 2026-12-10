import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type BankAccountLookupOption = AppAdvancedDropdownOption & {
  bankId: string;
  bankName: string;
  accountName: string;
  accountNumber?: string;
  maskedAccountNumber?: string;
  currencyCode?: string;
  status?: string;
  [key: string]: unknown;
};

export type BankAccountLookupQuery = {
  currencyCode?: string;
  includeInactive?: boolean;
  search?: string;
};
