import { isWholeNumberText, preventNonWholeNumberInput, preventNonWholeNumberPaste } from "@gr8books/frontend/shared/utils/number.util";
import {
  ModuleSettingsChoiceInputClassName,
  ModuleSettingsChoiceLabelClassName,
} from "@gr8books/frontend/products/books/constants/system-administration/module-settings/ModuleSettingsConstants";
import {
  CashAdvanceRequestPolicyOptions,
  CashAdvanceSettingsCardClassName,
  CashAdvanceSettingsFieldClassName,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceSettingsConstants";
import type { CashAdvanceSettings } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettingsTypes";
import { CashAdvanceSettingsCheck } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/settings/CashAdvanceSettingsCheck";

type Props = {
  settings: CashAdvanceSettings;
  update: <Key extends keyof CashAdvanceSettings>(key: Key, value: CashAdvanceSettings[Key]) => void;
};

export function CashAdvanceSettingsControlsTab({ settings, update }: Props) {
  return (
    <>
      <div className={CashAdvanceSettingsCardClassName}>
        <h3 className="mb-3 font-semibold">General Controls</h3>
        <CashAdvanceSettingsCheck label="Auto Close Cash Advance" checked={settings.autoCloseEnabled} onChange={(value) => update("autoCloseEnabled", value)} />
      </div>
      <div className={CashAdvanceSettingsCardClassName}>
        <h3 className="mb-3 font-semibold">New Cash Advance Request Policy</h3>
        <div className="grid gap-2">
          {CashAdvanceRequestPolicyOptions.map(([value, label]) => (
            <label key={value} className={ModuleSettingsChoiceLabelClassName}>
              <input
                type="radio"
                className={ModuleSettingsChoiceInputClassName}
                name="requestPolicy"
                checked={settings.requestPolicy === value}
                onChange={() => update("requestPolicy", value)}
              />
              <span className="min-w-0">{label}</span>
            </label>
          ))}
        </div>
      </div>
      <div className={CashAdvanceSettingsCardClassName}>
        <h3 className="mb-3 font-semibold">Voucher and date controls</h3>
        <label className="grid max-w-sm gap-1 text-sm">
          Journal Voucher release handling
          <select
            className={CashAdvanceSettingsFieldClassName}
            value={settings.journalVoucherReleaseMode}
            onChange={(event) => update("journalVoucherReleaseMode", event.target.value as CashAdvanceSettings["journalVoucherReleaseMode"])}
          >
            <option value="COMBINED">Allow combined releases</option>
            <option value="SEPARATE">Require a separate JV per release</option>
          </select>
        </label>
        <div className="mt-3 grid max-w-sm grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm">
            Date Needed offset
            <input
              className={CashAdvanceSettingsFieldClassName}
              type="number"
              inputMode="numeric"
              step="1"
              min="1"
              max="8760"
              value={settings.dueOffset}
              onKeyDown={preventNonWholeNumberInput}
              onPaste={preventNonWholeNumberPaste}
              onChange={(event) => {
                if (!event.target.value || isWholeNumberText(event.target.value)) update("dueOffset", Number(event.target.value));
              }}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Unit
            <select
              className={CashAdvanceSettingsFieldClassName}
              value={settings.dueOffsetUnit}
              onChange={(event) => update("dueOffsetUnit", event.target.value as CashAdvanceSettings["dueOffsetUnit"])}
            >
              <option value="HOURS">Hours</option>
              <option value="DAYS">Days</option>
            </select>
          </label>
        </div>
      </div>
    </>
  );
}
