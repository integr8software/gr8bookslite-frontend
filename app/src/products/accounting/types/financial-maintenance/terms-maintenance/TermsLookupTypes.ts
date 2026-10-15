import type { AppAdvancedDropdownOption } from "@/app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { TermsMaintenanceType } from "@/app/src/products/accounting/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";

export type TermLookupOption = AppAdvancedDropdownOption & {
  termId: string;
  name: string;
  termType?: TermsMaintenanceType;
  dateMode?: string;
  period?: number;
  downpayment?: number;
  downpaymentType?: "PERCENTAGE" | "AMOUNT";
  status?: string;
  [key: string]: unknown;
};

export type TermLookupQuery = {
  termType?: TermsMaintenanceType;
  dateMode?: "DAY" | "MONTH" | "YEAR";
  search?: string;
};
