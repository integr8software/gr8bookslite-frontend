import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { PaymentTermsType } from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";

export type TermLookupOption = AppAdvancedDropdownOption & {
  termId: string;
  name: string;
  termType?: PaymentTermsType;
  dateMode?: string;
  period?: number;
  downpayment?: number;
  downpaymentType?: "PERCENTAGE" | "AMOUNT";
  status?: string;
  [key: string]: unknown;
};

export type TermLookupQuery = {
  termType?: PaymentTermsType;
  dateMode?: "DAY" | "MONTH" | "YEAR" | "HOUR";
  search?: string;
};
