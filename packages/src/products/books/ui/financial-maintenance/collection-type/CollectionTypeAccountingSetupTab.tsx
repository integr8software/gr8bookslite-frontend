import { CollectionTypeAccountSetupModeOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/collection-type/CollectionTypeConstants";
import type {
  CollectionTypeAccountingSetupTabProps,
  CollectionTypeAccountSetupMode,
} from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export function CollectionTypeAccountingSetupTab({
  accountOptions = [],
  errors,
  generatedAccounts,
  isReadonly,
  onAccountSetupModeChange,
  onRevenueAccountChange,
  values,
}: CollectionTypeAccountingSetupTabProps) {
  const isAuto = values.accountSetupMode === "Auto";
  const selectedAccount = accountOptions.find((account) => account.id === values.revenueCoaId);
  const generatedAccount = generatedAccounts?.find((account) => account.role === "REVENUE");
  const displayedAccountCode = isAuto
    ? (generatedAccount?.accountCode ?? "Auto series")
    : (selectedAccount?.accountNumber ?? generatedAccount?.accountCode ?? "");
  const displayedAccountTitle = isAuto
    ? values.collectionTypeName || "[Name]"
    : (selectedAccount?.accountName ?? generatedAccount?.accountTitle ?? "");

  return (
    <div className="grid gap-5">
      <div className="grid gap-2 sm:grid-cols-2">
        {CollectionTypeAccountSetupModeOptions.map((option) => (
          <button
            key={option}
            type="button"
            disabled={isReadonly}
            onClick={() => onAccountSetupModeChange(option as CollectionTypeAccountSetupMode)}
            className={`rounded-lg border px-4 py-3 text-left text-sm transition ${
              values.accountSetupMode === option
                ? "border-skyblue bg-skyblue/10 text-darknavy shadow-sm"
                : "border-darknavy/10 bg-white text-darknavy/70 hover:border-skyblue/40"
            } disabled:cursor-not-allowed disabled:bg-darknavy/[0.03]`}
          >
            <span className="block font-semibold">
              {option === "Existing" ? "Select Existing Account" : "Generate Account Automatically"}
            </span>
            <span className="mt-1 block text-xs text-darknavy/55">
              {option === "Existing"
                ? "Use an existing posting account."
                : "Create a revenue account for this collection type."}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <FormField label="Account Code">
          <input value={displayedAccountCode} readOnly />
        </FormField>
        {isAuto ? (
          <FormField label="Account Title">
            <input value={displayedAccountTitle} readOnly />
          </FormField>
        ) : (
          <FormField label="Account Title" error={errors.revenueCoaId} required>
            <ChartAccountDropdown
              accounts={accountOptions}
              disabled={isReadonly}
              emptyMessage="No active posting accounts found."
              placeholder="--Select Account Title--"
              searchPlaceholder="Search account title or code"
              value={values.revenueCoaId}
              valueField="id"
              onChange={onRevenueAccountChange}
            />
          </FormField>
        )}
      </div>

      {generatedAccounts && generatedAccounts.length > 0 ? (
        <div className="grid gap-3 border-t border-darknavy/10 pt-5">
          <h3 className="text-sm font-semibold text-darknavy">
            {values.accountSetupMode === "Existing" ? "Linked Chart of Accounts" : "Generated Chart of Accounts"}
          </h3>
          <div className="grid gap-2">
            {generatedAccounts.map((account) => (
              <div
                key={`${account.role}-${account.chartAccountId}`}
                className="rounded-md border border-darknavy/10 bg-darknavy/[0.02] p-3"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-darknavy/45">
                  {account.role.replaceAll("_", " ")}
                </p>
                <p className="mt-1 text-sm font-semibold text-darknavy">
                  {account.accountCode} - {account.accountTitle}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
