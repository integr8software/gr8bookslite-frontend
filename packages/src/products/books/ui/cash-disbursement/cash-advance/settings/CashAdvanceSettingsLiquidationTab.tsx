import { isWholeNumberText, preventNonWholeNumberInput, preventNonWholeNumberPaste } from "@gr8books/frontend/shared/utils/number.util";
import {
  CashAdvanceSettingsCardClassName,
  CashAdvanceSettingsFieldClassName,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceSettingsConstants";
import type { CashAdvanceSettings } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettingsTypes";
import { CashAdvanceSettingsCheck } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/settings/CashAdvanceSettingsCheck";

type Props = {
  settings: CashAdvanceSettings;
  update: <Key extends keyof CashAdvanceSettings>(key: Key, value: CashAdvanceSettings[Key]) => void;
};

export function CashAdvanceSettingsLiquidationTab({ settings, update }: Props) {
  return (
    <div className={CashAdvanceSettingsCardClassName}>
      <h3 className="mb-3 font-semibold">Liquidation Rules</h3>
      <label className="grid max-w-sm gap-1 text-sm">
        Default Due Date Basis
        <select
          className={CashAdvanceSettingsFieldClassName}
          value={settings.defaultDueDateBasis}
          onChange={(event) => update("defaultDueDateBasis", event.target.value as CashAdvanceSettings["defaultDueDateBasis"])}
        >
          <option value="CASH_RELEASE">After Fund Release</option>
          <option value="ACTUAL_ARRIVAL">After Travel Arrival</option>
          <option value="ACTIVITY_COMPLETION">After Activity Completion</option>
        </select>
      </label>
      <label className="mt-3 grid max-w-sm gap-1 text-sm">
        Default Liquidation Hours (elapsed)
        <input
          className={CashAdvanceSettingsFieldClassName}
          type="number"
          inputMode="numeric"
          step="1"
          min="1"
          max="8760"
          value={settings.defaultLiquidationHours}
          onKeyDown={preventNonWholeNumberInput}
          onPaste={preventNonWholeNumberPaste}
          onChange={(event) => {
            if (!event.target.value || isWholeNumberText(event.target.value)) update("defaultLiquidationHours", Number(event.target.value));
          }}
        />
      </label>
      <p className="mt-2 text-xs text-darknavy/60">
        Used when the Cash Advance Type has no term. Counted in elapsed hours (default 48) from the due date basis; a Cash Advance Type can set its
        own basis.
      </p>
      <div className="mt-4 space-y-2">
        <CashAdvanceSettingsCheck
          label="Allow overriding the Cash Advance Type liquidation term"
          checked={settings.allowLiquidationTermOverride}
          onChange={(value) => update("allowLiquidationTermOverride", value)}
        />
        <CashAdvanceSettingsCheck
          label="Use business hours in computing due dates"
          checked={settings.useBusinessHours}
          onChange={(value) => update("useBusinessHours", value)}
        />
      </div>
      <p className="mt-2 text-xs text-darknavy/60">Business-hours calculation is a saved setting; it does not change due dates until a company Business Hours setting is available.</p>
    </div>
  );
}
