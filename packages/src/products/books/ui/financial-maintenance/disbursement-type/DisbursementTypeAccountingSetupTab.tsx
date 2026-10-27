import { DisbursementTypeAccountSetupModeOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/disbursement-type/DisbursementTypeConstants";
import type {
  DisbursementTypeAccountingSetupTabProps,
  DisbursementTypeAccountSetupMode,
} from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export function DisbursementTypeAccountingSetupTab({
  accountOptions = [],
  errors,
  expenseParentOptions = [],
  generatedAccounts,
  isLoadingExpenseParentOptions = false,
  isReadonly,
  onAccountSetupModeChange,
  onExpenseAccountChange,
  onExpenseParentChange,
  values,
}: DisbursementTypeAccountingSetupTabProps) {
  const isAuto = values.accountSetupMode === "Auto";
  const selectedAccount = accountOptions.find((account) => account.id === values.expenseCoaId);
  const generatedAccount = generatedAccounts?.find((account) => account.role === "EXPENSE");
  const displayedAccountCode = isAuto
    ? (generatedAccount?.accountCode ?? "Auto series")
    : (selectedAccount?.accountNumber ?? generatedAccount?.accountCode ?? "");
  const displayedAccountTitle = isAuto
    ? values.disbursementTypeName || "[Name]"
    : (selectedAccount?.accountName ?? generatedAccount?.accountTitle ?? "");

  return (
    <div className="grid gap-5">
      <div className="grid gap-2 sm:grid-cols-2">
        {DisbursementTypeAccountSetupModeOptions.map((option) => (
          <button
            key={option}
            type="button"
            disabled={isReadonly}
            onClick={() => onAccountSetupModeChange(option as DisbursementTypeAccountSetupMode)}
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
                : "Create an expense account for this disbursement type."}
            </span>
          </button>
        ))}
      </div>

      {isAuto ? (
        <FormField label="Sub Account" error={errors.expenseParentCoaId} required>
          <AppAdvancedDropdown
            value={values.expenseParentCoaId}
            disabled={isReadonly || isLoadingExpenseParentOptions}
            readOnly={isReadonly}
            options={expenseParentOptions}
            placeholder={isLoadingExpenseParentOptions ? "Loading sub accounts..." : "--Select Sub Account--"}
            searchPlaceholder="Search sub accounts"
            onChange={onExpenseParentChange ?? (() => {})}
          />
        </FormField>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <FormField label="Account Code">
          <input value={displayedAccountCode} readOnly />
        </FormField>
        {isAuto ? (
          <FormField label="Account Title">
            <input value={displayedAccountTitle} readOnly />
          </FormField>
        ) : (
          <FormField label="Account Title" error={errors.expenseCoaId} required>
            <ChartAccountDropdown
              accounts={accountOptions}
              disabled={isReadonly}
              readOnly={isReadonly}
              emptyMessage="No active posting accounts found."
              placeholder="--Select Account Title--"
              searchPlaceholder="Search account title or code"
              value={values.expenseCoaId}
              valueField="id"
              onChange={onExpenseAccountChange}
            />
          </FormField>
        )}
      </div>

      {generatedAccounts && generatedAccounts.length > 0 ? (
        <div className="grid gap-3 border-t border-darknavy/10 pt-5">
          <h3 className="text-sm font-semibold text-darknavy">Generated Chart of Accounts</h3>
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
