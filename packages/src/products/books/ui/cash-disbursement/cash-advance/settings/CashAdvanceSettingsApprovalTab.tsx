import Link from "next/link";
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

export function CashAdvanceSettingsApprovalTab({ settings, update }: Props) {
  return (
    <>
      <div className={CashAdvanceSettingsCardClassName}>
        <h3 className="mb-3 font-semibold">Approval</h3>
        <CashAdvanceSettingsCheck
          label="Require Cash Advance Amount Approval"
          checked={settings.approvalAmountEnabled}
          onChange={(value) => update("approvalAmountEnabled", value)}
        />
        <p className="mt-2 text-sm">
          Cash Advance approval limits are configured in{" "}
          <Link className="underline" href="/books/system-administration/approval-management">
            Approval Management
          </Link>
          .
        </p>
      </div>
      <div className={CashAdvanceSettingsCardClassName}>
        <h3 className="mb-3 font-semibold">Notifications</h3>
        <CashAdvanceSettingsCheck
          label="Send reminder before liquidation deadline"
          checked={settings.reminderEnabled}
          onChange={(value) => update("reminderEnabled", value)}
        />
        <label className="mt-3 grid max-w-xs gap-1 text-sm">
          Days before due date
          <input
            className={CashAdvanceSettingsFieldClassName}
            type="number"
            inputMode="numeric"
            step="1"
            min="1"
            max="365"
            value={settings.reminderDaysBefore}
            onKeyDown={preventNonWholeNumberInput}
            onPaste={preventNonWholeNumberPaste}
            onChange={(event) => {
              if (!event.target.value || isWholeNumberText(event.target.value)) update("reminderDaysBefore", Number(event.target.value));
            }}
          />
        </label>
        <div className="mt-3">
          <CashAdvanceSettingsCheck
            label="Notify approvers for overdue Cash Advances"
            checked={settings.overdueAlertsEnabled}
            onChange={(value) => update("overdueAlertsEnabled", value)}
          />
        </div>
        <p className="mt-2 text-xs text-darknavy/60">In-app notifications are sent once per Cash Advance by a daily check at 8:00 AM (Manila). Reminders go to the requester; overdue alerts go to the Cash Advance approvers. Email delivery is not available yet.</p>
      </div>
    </>
  );
}
