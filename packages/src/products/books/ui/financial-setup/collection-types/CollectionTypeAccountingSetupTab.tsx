import type { CollectionTypeAccountingSetupTabProps } from "@gr8books/frontend/products/books/types/financial-setup/collection-types/CollectionTypeTypes";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

/** A collection type links an existing posting account; the code fills in from the selected title. */
export function CollectionTypeAccountingSetupTab({
  accountOptions = [],
  errors,
  generatedAccounts,
  isReadonly,
  onRevenueAccountChange,
  values,
}: CollectionTypeAccountingSetupTabProps) {
  const selectedAccount = accountOptions.find((account) => account.id === values.revenueCoaId);
  const linkedAccount = generatedAccounts?.find((account) => account.role === "REVENUE");
  const displayedAccountCode =
    selectedAccount?.accountNumber ?? (linkedAccount?.chartAccountId === values.revenueCoaId ? linkedAccount.accountCode : "");

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <FormField label="Account Title" error={errors.revenueCoaId} required>
        <ChartAccountDropdown
          accounts={accountOptions}
          disabled={isReadonly}
          readOnly={isReadonly}
          emptyMessage="No active posting accounts found."
          placeholder="Select Account Title"
          searchPlaceholder="Search account title or code"
          value={values.revenueCoaId}
          valueField="id"
          onChange={onRevenueAccountChange}
        />
      </FormField>
      <FormField label="Account Code">
        <input value={displayedAccountCode} readOnly />
      </FormField>
    </div>
  );
}
