import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleInfoTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleInfoTooltip";
import { FormField, ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { CashAdvanceEmployeeLimitListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitListPage";
import {
  ModuleSettingsChoiceInputClassName,
  ModuleSettingsChoiceLabelClassName,
} from "@gr8books/frontend/products/books/constants/system-administration/module-settings/ModuleSettingsConstants";
import {
  CashAdvanceOverLimitSubmissionOptions,
  CashAdvanceSettingsCardClassName,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceSettingsConstants";
import type { CashAdvanceSettings } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettingsTypes";

type Props = {
  settings: CashAdvanceSettings;
  update: <Key extends keyof CashAdvanceSettings>(key: Key, value: CashAdvanceSettings[Key]) => void;
};

export function CashAdvanceSettingsLimitsTab({ settings, update }: Props) {
  return (
    <>
      <div className={CashAdvanceSettingsCardClassName}>
        <h3 className="mb-3 flex items-center gap-2 font-semibold">
          Cash Advance Limits
          <ModuleInfoTooltip
            label="How Cash Advance limits are applied"
            title="Two independent running limits are checked for the accountable employee. The employee limit counts every open Cash Advance of the employee across all types. The Cash Advance Type limit counts only that employee's open advances of the selected type. A blank limit means no limit; zero is a real limit. Available balance increases as advances are liquidated, returned, or closed."
          />
        </h3>
        <FormField label="Company Default Employee Limit" className="max-w-sm" htmlFor="company-default-cash-advance-limit">
          <MoneyNumberField
            id="company-default-cash-advance-limit"
            className={`${ModuleInputDefaultClassName} text-right`}
            placeholder="No default limit"
            value={settings.defaultLimit?.toString() ?? ""}
            showZero={settings.defaultLimit !== null}
            onValueChange={(value) => update("defaultLimit", value.trim() ? parseMoneyNumberInput(value) : null)}
          />
        </FormField>
        <p className="mt-1 text-xs text-darknavy/60">Used when an employee has no Cash Advance limit. It never replaces a Cash Advance Type limit.</p>
        <fieldset className="mt-4 space-y-3">
          <legend className="mb-2 text-sm font-semibold">Allow Cash Advance Submission Above Limit</legend>
          {CashAdvanceOverLimitSubmissionOptions.map((option) => (
            <label key={option.value} className={`${ModuleSettingsChoiceLabelClassName} items-start`}>
              <input
                type="radio"
                name="cashAdvanceOverLimitSubmission"
                className={`${ModuleSettingsChoiceInputClassName} mt-0.5 self-start`}
                value={option.value}
                checked={settings.overLimitSubmission === option.value}
                onChange={() => update("overLimitSubmission", option.value)}
              />
              <span className="grid min-w-0 gap-0.5">
                <span>{option.label}</span>
                <span className="text-xs text-darknavy/60">{option.description}</span>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className={CashAdvanceSettingsCardClassName}>
        <CashAdvanceEmployeeLimitListPage embedded />
      </div>
    </>
  );
}
