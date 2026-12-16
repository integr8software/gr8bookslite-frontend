import type { DisbursementTypeAccountingSetupTabProps } from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeTypes";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

/** A disbursement type links an existing posting account; the code fills in from the selected title. */
export function DisbursementTypeAccountingSetupTab({
  accountOptions = [],
  errors,
  generatedAccounts,
  isReadonly,
  onExpenseAccountChange,
  values,
}: DisbursementTypeAccountingSetupTabProps) {
  const selectedAccount = accountOptions.find((account) => account.id === values.expenseCoaId);
  const linkedAccount = generatedAccounts?.find((account) => account.role === "EXPENSE");
  const displayedAccountCode =
    selectedAccount?.accountNumber ?? (linkedAccount?.chartAccountId === values.expenseCoaId ? linkedAccount.accountCode : "");

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <FormField label="Account Title" error={errors.expenseCoaId} required>
        <ChartAccountDropdown
          accounts={accountOptions}
          disabled={isReadonly}
          readOnly={isReadonly}
          emptyMessage="No active posting accounts found."
          placeholder="Select Account Title"
          searchPlaceholder="Search account title or code"
          value={values.expenseCoaId}
          valueField="id"
          onChange={onExpenseAccountChange}
        />
      </FormField>
      <FormField label="Account Code">
        <input value={displayedAccountCode} readOnly />
      </FormField>
    </div>
  );
}
