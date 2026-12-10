import { CashAdvanceRefundDocumentOptions } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { CashAdvanceSettingsCardClassName } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceSettingsConstants";
import type { CashAdvanceSettings } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettingsTypes";
import { CashAdvanceSettingsCheck } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/settings/CashAdvanceSettingsCheck";
import { useCashAdvanceEmployeePayableAccountOptions } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceEmployeePayableAccountOptions";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

type Props = {
  settings: CashAdvanceSettings;
  update: <Key extends keyof CashAdvanceSettings>(key: Key, value: CashAdvanceSettings[Key]) => void;
  /** The Employee Payable Account is a company setting; branches inherit it. */
  isBranchScope?: boolean;
};

export function CashAdvanceSettingsSettlementTab({ settings, update, isBranchScope = false }: Props) {
  const payableAccounts = useCashAdvanceEmployeePayableAccountOptions(settings.employeePayableAccountId);
  return (
    <>
      <div className={CashAdvanceSettingsCardClassName}>
        <label htmlFor="cash-advance-employee-payable-account" className="mb-1 block font-semibold">Employee Payable Account</label>
        <p className="mb-3 text-xs text-darknavy/60">
          Used for reimbursements when the employee has no Employee Payable Disbursement Type.
          {isBranchScope ? " This is a company setting; select the company scope to change it." : ""}
        </p>
        <AppAdvancedDropdown
          id="cash-advance-employee-payable-account"
          readOnly={isBranchScope}
          isClearable
          value={settings.employeePayableAccountId ?? ""}
          options={payableAccounts.options}
          placeholder="No fallback account"
          searchPlaceholder="Search account title or code"
          emptyMessage={payableAccounts.isError ? "Unable to load accounts." : "No active posting accounts found."}
          onChange={(value) => update("employeePayableAccountId", String(value || "") || null)}
        />
      </div>
      <div className={CashAdvanceSettingsCardClassName}>
        <h3 className="mb-3 font-semibold">Settlement Options</h3>
        <div className="space-y-2">
          <CashAdvanceSettingsCheck
            label="Allow partial cash returns"
            checked={settings.allowPartialReturns}
            onChange={(value) => update("allowPartialReturns", value)}
          />
          <CashAdvanceSettingsCheck
            label="Allow excess expense reimbursement"
            checked={settings.allowExcessReimbursement}
            onChange={(value) => update("allowExcessReimbursement", value)}
          />
          <CashAdvanceSettingsCheck
            label="Allow multiple liquidation Journal Vouchers per Cash Advance"
            checked={settings.allowMultipleLiquidationJvs}
            onChange={(value) => update("allowMultipleLiquidationJvs", value)}
          />
          <CashAdvanceSettingsCheck
            label="Allow partial returns across receipt modules"
            checked={settings.allowMultipleRefundDestinations}
            onChange={(value) => update("allowMultipleRefundDestinations", value)}
          />
        </div>
        <fieldset className="mt-4 space-y-2">
          <legend className="font-medium">Allowed Receipt Modules for Cash Return</legend>
          {CashAdvanceRefundDocumentOptions.map((option) => (
            <CashAdvanceSettingsCheck
              key={option.value}
              label={option.label}
              checked={settings.allowedRefundDocumentTypes.includes(option.value)}
              onChange={(checked) =>
                update(
                  "allowedRefundDocumentTypes",
                  checked
                    ? [...settings.allowedRefundDocumentTypes, option.value]
                    : settings.allowedRefundDocumentTypes.filter((item) => item !== option.value),
                )
              }
            />
          ))}
        </fieldset>
      </div>
      <div className={CashAdvanceSettingsCardClassName}>
        <CashAdvanceSettingsCheck
          label="Automatically deduct unsettled advances from salary"
          checked={settings.autoSalaryDeduction}
          onChange={(value) => update("autoSalaryDeduction", value)}
        />
        <p className="mt-2 text-xs text-darknavy/60">Saved for future payroll integration; no salary is deducted by this setting yet.</p>
      </div>
    </>
  );
}
