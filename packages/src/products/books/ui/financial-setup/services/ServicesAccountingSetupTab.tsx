import type { ServicesAccountingSetupTabProps } from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

/** A service links an existing posting account; the code fills in from the selected title. */
export function ServicesAccountingSetupTab({
  accountOptions,
  errors,
  isReadonly,
  selectedService,
  values,
  onAccountChange,
}: ServicesAccountingSetupTabProps) {
  const selectedAccount = accountOptions.find((account) => account.id === values.accountCoaId);
  // The saved account may no longer be selectable, e.g. after it is deactivated. Keep showing its title and code.
  const savedAccount = selectedService?.accountCoaId && selectedService.accountCoaId === values.accountCoaId ? selectedService : undefined;
  const displayedAccountCode = selectedAccount?.accountNumber ?? savedAccount?.accountCode ?? "";

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <FormField label="Account Title" error={errors.accountCoaId} required>
        <ChartAccountDropdown
          accounts={accountOptions}
          disabled={isReadonly}
          readOnly={isReadonly}
          emptyMessage="No active accounts found."
          placeholder="Select Account Title"
          searchPlaceholder="Search account title or code"
          selectedFallbackOption={
            savedAccount ? { value: savedAccount.accountCoaId, name: savedAccount.accountTitle, label: savedAccount.accountCode } : null
          }
          value={values.accountCoaId ?? ""}
          valueField="id"
          onChange={onAccountChange}
        />
      </FormField>
      <FormField label="Account Code">
        <input value={displayedAccountCode} readOnly />
      </FormField>
    </div>
  );
}
