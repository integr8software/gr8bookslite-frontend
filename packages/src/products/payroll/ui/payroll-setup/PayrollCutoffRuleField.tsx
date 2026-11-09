import { PayrollDayOptions } from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";
import {
  formatPayrollCutoffWindow,
  formatPayrollPayoutRule,
  parsePayrollCutoffWindow,
  parsePayrollPayoutRule,
} from "@gr8books/frontend/products/payroll/data/payroll-setup/PayrollCalendarData";
import { PayrollFieldClassName } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";

export type PayrollCutoffRuleFieldKey = "firstCutoff" | "firstPayoutDay" | "secondCutoff" | "secondPayoutDay";

type Props = {
  id: string;
  label: string;
  fieldKey: PayrollCutoffRuleFieldKey;
  frequency: string;
  value: string;
  required: boolean;
  error?: string;
  onChange: (value: string) => void;
};

export function PayrollCutoffRuleField({ id, label, fieldKey, frequency, value, required, error, onChange }: Props) {
  const isCutoff = fieldKey === "firstCutoff" || fieldKey === "secondCutoff";
  const isWeekly = frequency === "Weekly" || frequency === "Bi-weekly";
  const isMonthly = frequency === "Monthly" || frequency === "Semi-monthly";
  const displayLabel = isWeekly && isCutoff ? "First Period Start Date" : isWeekly ? "Days After Period End" : label;
  const window = parsePayrollCutoffWindow(value);
  const payout = parsePayrollPayoutRule(value);
  const weeklyOffset = value.match(/^(\d{1,2})\s+days?\s+after\s+cutoff$/i)?.[1] ?? "";
  const warning =
    value && ((isMonthly && !(isCutoff ? window : payout)) || (isWeekly && !(isCutoff ? /^\d{4}-\d{2}-\d{2}$/.test(value) : weeklyOffset)))
      ? "Choose a new value to replace this older text rule."
      : "";

  return (
    <div className="grid min-w-0 gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-center">
      <label htmlFor={id} className="text-sm font-semibold text-darknavy">
        {displayLabel}
        {required ? <span className="ml-1 text-coralpink">*</span> : null}
      </label>
      <div className="min-w-0">
        {!isMonthly && !isWeekly ? (
          <p className="text-xs text-darknavy/55">Choose a payroll group first.</p>
        ) : isWeekly && isCutoff ? (
          <input
            id={id}
            type="date"
            value={/^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ""}
            onChange={(event) => onChange(event.target.value)}
            aria-invalid={Boolean(error)}
            className={PayrollFieldClassName}
          />
        ) : isWeekly ? (
          <div className="flex items-center gap-2">
            <input
              id={id}
              type="number"
              min={0}
              max={31}
              value={weeklyOffset}
              onChange={(event) => onChange(event.target.value === "" ? "" : `${event.target.value} days after cutoff`)}
              aria-invalid={Boolean(error)}
              className={PayrollFieldClassName}
            />
            <span className="shrink-0 text-xs text-darknavy/60">days after period end</span>
          </div>
        ) : isCutoff ? (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="mb-1 block text-xs text-darknavy/60">Start day</span>
              <select
                id={id}
                value={window?.start ?? ""}
                aria-invalid={Boolean(error)}
                onChange={(event) => {
                  if (!event.target.value) return onChange("");
                  const defaultEnd: number | "end" = fieldKey === "firstCutoff" && frequency === "Semi-monthly" ? 15 : "end";
                  onChange(formatPayrollCutoffWindow(Number(event.target.value), window?.end ?? defaultEnd));
                }}
                className={PayrollFieldClassName}
              >
                <option value="">Select day</option>
                {PayrollDayOptions.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="mb-1 block text-xs text-darknavy/60">End day</span>
              <select
                value={window?.end ?? ""}
                aria-label={`${label} end day`}
                aria-invalid={Boolean(error)}
                onChange={(event) => {
                  if (!event.target.value) return onChange("");
                  const defaultStart = fieldKey === "secondCutoff" ? 16 : 1;
                  onChange(
                    formatPayrollCutoffWindow(
                      window?.start ?? defaultStart,
                      event.target.value === "end" ? "end" : Number(event.target.value),
                    ),
                  );
                }}
                className={PayrollFieldClassName}
              >
                <option value="">Select day</option>
                {PayrollDayOptions.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
                <option value="end">Last day of month</option>
              </select>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="mb-1 block text-xs text-darknavy/60">Pay day</span>
              <select
                id={id}
                value={payout?.day ?? ""}
                aria-invalid={Boolean(error)}
                onChange={(event) =>
                  onChange(
                    event.target.value
                      ? formatPayrollPayoutRule(Number(event.target.value), payout?.nextMonth ?? fieldKey === "secondPayoutDay")
                      : "",
                  )
                }
                className={PayrollFieldClassName}
              >
                <option value="">Select day</option>
                {PayrollDayOptions.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="mb-1 block text-xs text-darknavy/60">Pay month</span>
              <select
                value={payout ? (payout.nextMonth ? "next" : "same") : ""}
                aria-label={`${label} month`}
                disabled={!payout}
                onChange={(event) => payout && onChange(formatPayrollPayoutRule(payout.day, event.target.value === "next"))}
                className={PayrollFieldClassName}
              >
                <option value="">Select month</option>
                <option value="same">Period end month</option>
                <option value="next">Following month</option>
              </select>
            </div>
          </div>
        )}
        {error ? <span className="mt-1 block text-xs font-semibold text-coralpink">{error}</span> : null}
        {warning ? <span className="mt-1 block text-xs text-amber-700">{warning}</span> : null}
        {isWeekly && isCutoff ? (
          <span className="mt-1 block text-xs text-darknavy/55">First period start date for this schedule.</span>
        ) : null}
      </div>
    </div>
  );
}
