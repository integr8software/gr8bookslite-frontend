import { Calendar, ChevronDown, HelpCircle } from "lucide-react";
import { FrequencyOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import type { RecurringFrequency } from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

function formatDateDisplay(dateStr: string) {
  if (!dateStr) return "";
  try {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const monthIndex = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, monthIndex, day);
      return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  } catch {
    return dateStr;
  }
}

type RecurringTransactionsScheduleRulesCardProps = {
  frequency: RecurringFrequency;
  setFrequency: (value: RecurringFrequency) => void;
  repeatEvery: number;
  setRepeatEvery: (value: number) => void;
  dayOfMonth: number;
  setDayOfMonth: (value: number) => void;
  startDate: string;
  setStartDate: (value: string) => void;
  endDate: string;
  setEndDate: (value: string) => void;
  noEndDate: boolean;
  setNoEndDate: (value: boolean) => void;
  nextRunDate: string;
  skipWeekendsHolidays: boolean;
  setSkipWeekendsHolidays: (value: boolean) => void;
  autoPauseOnFailure: boolean;
  setAutoPauseOnFailure: (value: boolean) => void;
  errors?: Record<string, string>;
};

export function RecurringTransactionsScheduleRulesCard({
  frequency,
  setFrequency,
  repeatEvery,
  setRepeatEvery,
  dayOfMonth,
  setDayOfMonth,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  noEndDate,
  setNoEndDate,
  nextRunDate,
  skipWeekendsHolidays,
  setSkipWeekendsHolidays,
  autoPauseOnFailure,
  setAutoPauseOnFailure,
  errors = {},
}: RecurringTransactionsScheduleRulesCardProps) {
  return (
    <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4 text-blue-600" />
        <h2 className="text-sm font-bold text-darknavy">Schedule Rules</h2>
      </div>

      {/* Row 1: Frequency, Repeat Every, Day of Month, Start Date, End Date, No End Date */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-[repeat(5,minmax(0,1fr))_auto] items-start">
        {/* Frequency */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-darknavy">
            Frequency <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as RecurringFrequency)}
              className="h-10 w-full appearance-none rounded-md border border-darknavy/15 bg-white px-3 pr-8 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              {FrequencyOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-darknavy/50" />
          </div>
        </div>

        {/* Repeat Every */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-darknavy">
            Repeat Every <span className="text-red-500">*</span>
          </label>
          <div className="flex h-10 w-full rounded-md border border-darknavy/15 bg-white focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
            <input
              type="number"
              min={1}
              value={repeatEvery}
              onChange={(e) => setRepeatEvery(Number(e.target.value))}
              className="h-full w-full min-w-0 rounded-l-md bg-transparent px-3 text-xs font-medium text-darknavy outline-none"
            />
            <span className="inline-flex shrink-0 items-center rounded-r-md border-l border-darknavy/15 bg-darknavy/[0.03] px-3 text-xs font-medium text-darknavy/70">
              {frequency === "Daily"
                ? "day(s)"
                : frequency === "Weekly" || frequency === "Bi-weekly"
                ? "week(s)"
                : frequency === "Annually"
                ? "year(s)"
                : frequency === "Quarterly"
                ? "quarter(s)"
                : "month(s)"}
            </span>
          </div>
        </div>

        {/* Day of Month */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-darknavy">
            Day of Month <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <select
              value={dayOfMonth}
              onChange={(e) => setDayOfMonth(Number(e.target.value))}
              className="h-10 w-full appearance-none rounded-md border border-darknavy/15 bg-white px-3 pr-8 text-xs font-medium text-darknavy outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-darknavy/50" />
          </div>
        </div>

        {/* Start Date */}
        <div className="flex flex-col gap-1">
          <label htmlFor="recurring-startDate" className="text-xs font-semibold text-darknavy">
            Start Date <span className="text-red-500">*</span>
          </label>
          <div className="relative flex h-10 w-full items-center justify-between rounded-md border border-darknavy/15 bg-white px-3 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
            <span className="text-xs font-medium text-darknavy select-none">
              {formatDateDisplay(startDate) || "Select date"}
            </span>
            <Calendar className="h-4 w-4 text-darknavy/50 shrink-0" />
            <input
              type="date"
              id="recurring-startDate"
              aria-label="Start Date"
              aria-invalid={Boolean(errors.startDate)}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
          {errors.startDate && <span role="alert" className="text-[11px] text-red-600">{errors.startDate}</span>}
        </div>

        {/* End Date */}
        <div className="flex flex-col gap-1">
          <label htmlFor="recurring-endDate" className="text-xs font-semibold text-darknavy">End Date</label>
          <div
            className={`relative flex h-10 w-full items-center justify-between rounded-md border px-3 transition-colors ${
              noEndDate
                ? "border-darknavy/10 bg-darknavy/[0.04] text-darknavy/40"
                : "border-darknavy/15 bg-white text-darknavy focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500"
            }`}
          >
            <span className="text-xs font-medium select-none">
              {noEndDate ? "" : formatDateDisplay(endDate) || "Select date"}
            </span>
            <Calendar className={`h-4 w-4 shrink-0 ${noEndDate ? "text-darknavy/25" : "text-darknavy/50"}`} />
            <input
              type="date"
              id="recurring-endDate"
              aria-label="End Date"
              aria-invalid={Boolean(errors.endDate)}
              disabled={noEndDate}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
          </div>
          {errors.endDate && <span role="alert" className="text-[11px] text-red-600">{errors.endDate}</span>}
        </div>

        {/* No End Date */}
        <div className="flex flex-col items-center gap-1 xl:px-2">
          <label className="text-xs font-semibold text-darknavy text-center whitespace-nowrap">
            No End Date
          </label>
          <div className="flex h-10 items-center justify-center">
            <button
              type="button"
              role="switch"
              aria-checked={noEndDate}
              onClick={() => setNoEndDate(!noEndDate)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                noEndDate ? "bg-blue-600" : "bg-slate-300"
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  noEndDate ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Next Run Date, Skip Weekends / Holidays, Auto Pause After Failed Runs */}
      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-12 xl:items-end">
        {/* Next Run Date */}
        <div className="flex flex-col gap-1 xl:col-span-3">
          <label className="text-xs font-semibold text-darknavy">Next Run Date</label>
          <input
            type="text"
            readOnly
            value={nextRunDate}
            className="h-10 w-full rounded-md border border-darknavy/15 bg-darknavy/[0.03] px-3 text-xs font-medium text-darknavy/80 outline-none select-none cursor-default"
          />
        </div>

        {/* Skip Weekends / Holidays */}
        <div className="flex items-center gap-3 xl:col-span-4 xl:h-10 xl:self-end">
          <button
            type="button"
            role="switch"
            aria-checked={skipWeekendsHolidays}
            onClick={() => setSkipWeekendsHolidays(!skipWeekendsHolidays)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              skipWeekendsHolidays ? "bg-blue-600" : "bg-slate-300"
            }`}
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                skipWeekendsHolidays ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-darknavy">Move weekend runs</span>
              <HelpCircle className="h-3.5 w-3.5 text-darknavy/40 shrink-0" />
            </div>
            <p className="text-[11px] leading-tight text-darknavy/60">
              Preview moves Saturday and Sunday runs to Monday. Holiday calendars require a connected service.
            </p>
          </div>
        </div>

        {/* Auto Pause After Failed Runs */}
        <div className="flex items-center gap-3 xl:col-span-5 xl:h-10 xl:self-end">
          <button
            type="button"
            role="switch"
            aria-checked={autoPauseOnFailure}
            onClick={() => setAutoPauseOnFailure(!autoPauseOnFailure)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              autoPauseOnFailure ? "bg-blue-600" : "bg-slate-300"
            }`}
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                autoPauseOnFailure ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-darknavy">Auto Pause After Failed Runs</span>
              <HelpCircle className="h-3.5 w-3.5 text-darknavy/40 shrink-0" />
            </div>
            <p className="text-[11px] leading-tight text-darknavy/60">
              Automatically pause this template if a run fails.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
