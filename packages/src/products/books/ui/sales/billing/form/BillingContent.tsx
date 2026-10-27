import type { BillingFormValues } from "@gr8books/frontend/products/books/types/sales/billing/BillingTypes";
import { BillingCustomerFields } from "@gr8books/frontend/products/books/ui/sales/billing/form/BillingCustomerFields";
import type { BillingFieldUpdater } from "@gr8books/frontend/products/books/ui/sales/billing/form/BillingFieldControls";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

export type BillingDetailsSection = "customer" | "invoice";

type BillingDetailsFormProps = {
  customerPartyOptions: AppAdvancedDropdownOption[];
  isReadonly: boolean;
  projectOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  section: BillingDetailsSection;
  termOptions: AppAdvancedDropdownOption[];
  values: BillingFormValues;
  onUpdateField: BillingFieldUpdater<BillingFormValues>;
};

export function BillingDetailsForm({
  customerPartyOptions,
  isReadonly,
  onUpdateField,
  projectOptions,
  responsibilityCenterOptions,
  section,
  termOptions,
  values,
}: BillingDetailsFormProps) {
  return (
    <BillingCustomerFields
      section={section}
      customerPartyOptions={customerPartyOptions}
      isReadonly={isReadonly}
      projectOptions={projectOptions}
      responsibilityCenterOptions={responsibilityCenterOptions}
      termOptions={termOptions}
      values={values}
      onUpdateField={onUpdateField}
    />
  );
}
