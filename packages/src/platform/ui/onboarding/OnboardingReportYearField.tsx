"use client";

import { useMemo } from "react";
import {
  FormatOnboardingReportDateMonthDayLabel,
  GetOnboardingDateParts,
  GetSyncedReportEndDate,
  OnboardingMonthNames,
} from "@gr8books/frontend/platform/data/onboarding/OnboardingData";
import type { OnboardingReportYearBasis } from "@gr8books/frontend/platform/types/onboarding/OnboardingTypes";

type OnboardingReportYearFieldProps = {
  basis?: OnboardingReportYearBasis;
  startDate: string;
  endDate?: string;
  // Onboarding passes string[] per field; workspace company form passes a single string.
  errors: { reportStartDate?: string | string[]; reportEndDate?: string | string[] };
  className?: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange?: (value: string) => void;
};

export function OnboardingReportYearField({
  basis,
  startDate,
  endDate,
  errors,
  className,
  onStartDateChange,
}: OnboardingReportYearFieldProps) {
  const errorId = "reportStartDate-error";
  const errorMessage = [errors.reportStartDate, errors.reportEndDate].flat().find(Boolean);
  const hasError = Boolean(errorMessage);

  const dateParts = useMemo(() => GetOnboardingDateParts(startDate), [startDate]);
  // Keep the saved year when editing an existing company; default to the current year.
  const year = dateParts?.year ?? new Date().getFullYear();
  const month = dateParts?.month ?? 1;
  const day = dateParts?.day ?? 1;
  const daysInMonth = new Date(year, month, 0).getDate();

  const effectiveEndDate = endDate || GetSyncedReportEndDate(startDate);
  const startLabel = FormatOnboardingReportDateMonthDayLabel(startDate);
  const endLabel = FormatOnboardingReportDateMonthDayLabel(effectiveEndDate);
  const yearType = month === 1 && day === 1 ? "Calendar Year" : "Fiscal Year";

  function changeDate(nextMonth: number, nextDay: number) {
    const pad = (value: number) => String(value).padStart(2, "0");
    // Clamp the day so e.g. March 31 -> February keeps a valid date.
    const clampedDay = Math.min(nextDay, new Date(year, nextMonth, 0).getDate());
    onStartDateChange(`${year}-${pad(nextMonth)}-${pad(clampedDay)}`);
  }

  const selectClassName = `h-12 w-full cursor-pointer rounded-lg border bg-white px-4 text-sm font-medium text-darknavy outline-none transition hover:border-skyblue/60 focus:ring-4 ${
    hasError
      ? "border-coralpink focus:border-coralpink focus:ring-coralpink/20"
      : "border-darknavy/10 focus:border-skyblue focus:ring-skyblue/15"
  }`;

  return (
    <div className={className ?? ""}>
      {basis ? <input type="hidden" name="reportYearBasis" value={basis} /> : null}
      <input type="hidden" name="reportStartDate" value={startDate} />
      {effectiveEndDate ? <input type="hidden" name="reportEndDate" value={effectiveEndDate} /> : null}

      <div>
        <label htmlFor="reportStartMonth" className="mb-2 block text-sm font-semibold text-darknavy">
          Financial Year Start Date
        </label>
        <div className="grid grid-cols-3 gap-3">
          <select
            id="reportStartMonth"
            aria-label="Financial year start month"
            aria-describedby={hasError ? errorId : undefined}
            value={month}
            onChange={(event) => changeDate(Number(event.target.value), day)}
            className={`col-span-2 ${selectClassName}`}
          >
            {OnboardingMonthNames.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
          <select
            aria-label="Financial year start day"
            aria-describedby={hasError ? errorId : undefined}
            value={day}
            onChange={(event) => changeDate(month, Number(event.target.value))}
            className={selectClassName}
          >
            {Array.from({ length: daysInMonth }, (_, index) => index + 1).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-2 text-xs text-darknavy/50">Select the beginning of your company&apos;s financial year.</p>

        {hasError ? (
          <p id={errorId} className="mt-2 text-sm text-coralpink">
            {errorMessage}
          </p>
        ) : null}

        {startLabel && endLabel ? (
          <dl className="mt-4 space-y-2 border-t border-darknavy/10 pt-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-darknavy/55">Accounting Year Type</dt>
              <dd className="font-semibold text-darknavy">{yearType}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-darknavy/55">Financial Year Coverage</dt>
              <dd className="text-right font-semibold text-darknavy">
                {startLabel} – {endLabel}
              </dd>
            </div>
            <p className="text-xs text-darknavy/45">12-month accounting period</p>
          </dl>
        ) : null}
      </div>
    </div>
  );
}
