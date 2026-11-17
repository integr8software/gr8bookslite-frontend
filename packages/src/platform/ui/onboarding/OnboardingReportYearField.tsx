"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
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
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);

  const errorId = "reportStartDate-error";
  const errorMessage = [errors.reportStartDate, errors.reportEndDate].flat().find(Boolean);
  const hasError = Boolean(errorMessage);

  const dateParts = useMemo(() => GetOnboardingDateParts(startDate), [startDate]);
  // Keep the saved year when editing an existing company; default to the current year.
  const currentYear = dateParts?.year ?? new Date().getFullYear();
  const effectiveEndDate = endDate || GetSyncedReportEndDate(startDate);
  const startLabel = FormatOnboardingReportDateMonthDayLabel(startDate);
  const endLabel = FormatOnboardingReportDateMonthDayLabel(effectiveEndDate);
  const rangeLabel = startLabel && endLabel ? `${startLabel} – ${endLabel} (1 full year)` : "";

  const [viewingMonth, setViewingMonth] = useState<number>(() => dateParts?.month || 1);

  // Keep viewing month in sync when startDate changes externally
  useEffect(() => {
    if (dateParts?.month) {
      setViewingMonth(dateParts.month);
    }
  }, [dateParts?.month]);

  // Determine whether to open above or below based on available viewport space
  const updateDirection = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const popoverHeight = 320;

    // Open above if not enough room below (less than 320px) and there's more room above
    setOpenAbove(spaceBelow < popoverHeight && spaceAbove > spaceBelow);
  }, []);

  function toggleOpen() {
    if (!isOpen) {
      updateDirection();
    }
    setIsOpen((prev) => !prev);
  }

  // Handle outside click, Escape key, and direction update on scroll/resize
  useEffect(() => {
    if (!isOpen) return;

    updateDirection();

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    function handleScrollOrResize() {
      updateDirection();
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("scroll", handleScrollOrResize, true);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("scroll", handleScrollOrResize, true);
    };
  }, [isOpen, updateDirection]);

  const daysInMonth = useMemo(() => {
    return new Date(currentYear, viewingMonth, 0).getDate();
  }, [currentYear, viewingMonth]);

  const startDayOfWeek = useMemo(() => {
    return new Date(currentYear, viewingMonth - 1, 1).getDay();
  }, [currentYear, viewingMonth]);

  function handleSelectDay(day: number) {
    const pad = (value: number) => String(value).padStart(2, "0");
    const nextDate = `${currentYear}-${pad(viewingMonth)}-${pad(day)}`;
    onStartDateChange(nextDate);
    setIsOpen(false);
  }

  function handlePrevMonth() {
    setViewingMonth((prev) => (prev === 1 ? 12 : prev - 1));
  }

  function handleNextMonth() {
    setViewingMonth((prev) => (prev === 12 ? 1 : prev + 1));
  }

  return (
    <div ref={containerRef} className={className ?? ""}>
      {basis ? <input type="hidden" name="reportYearBasis" value={basis} /> : null}
      <input type="hidden" name="reportStartDate" value={startDate} />
      {effectiveEndDate ? <input type="hidden" name="reportEndDate" value={effectiveEndDate} /> : null}

      <div>
        <label htmlFor="reportStartDate" className="mb-2 block text-sm font-semibold text-darknavy">
          Reporting Date
        </label>
        <div className="relative">
          <button
            ref={buttonRef}
            id="reportStartDate"
            type="button"
            aria-describedby={hasError ? errorId : undefined}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            onClick={toggleOpen}
            className={`flex h-12 w-full items-center justify-between rounded-lg border bg-white px-4 text-left text-sm outline-none transition hover:border-skyblue/60 focus:ring-4 ${
              hasError
                ? "border-coralpink focus:border-coralpink focus:ring-coralpink/20"
                : "border-darknavy/10 focus:border-skyblue focus:ring-skyblue/15"
            }`}
          >
            <span className={startLabel ? "font-medium text-darknavy" : "text-darknavy/35"}>{startLabel || "Select reporting date"}</span>
            <CalendarDays className="h-4 w-4 shrink-0 text-darknavy/40" aria-hidden="true" />
          </button>

          {/* Month & Day Picker Popover (No year shown) */}
          {isOpen ? (
            <div
              role="dialog"
              aria-label="Select reporting month and day"
              className={`absolute left-0 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-darknavy/10 bg-white p-3.5 shadow-[0_12px_36px_rgba(33,39,56,0.14)] ${
                openAbove ? "bottom-full mb-2" : "top-full mt-2"
              }`}
            >
              {/* Header: Month Navigator */}
              <div className="mb-3 flex items-center justify-between border-b border-darknavy/10 pb-2.5">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={handlePrevMonth}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-darknavy/60 transition hover:bg-darknavy/5 hover:text-darknavy"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <select
                  value={viewingMonth}
                  onChange={(e) => setViewingMonth(Number(e.target.value))}
                  className="cursor-pointer bg-transparent text-sm font-semibold text-darknavy outline-none transition hover:text-skyblue"
                >
                  {OnboardingMonthNames.map((name, index) => (
                    <option key={name} value={index + 1}>
                      {name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  aria-label="Next month"
                  onClick={handleNextMonth}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-darknavy/60 transition hover:bg-darknavy/5 hover:text-darknavy"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Weekday headers */}
              <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-semibold text-darknavy/45">
                <span>Su</span>
                <span>Mo</span>
                <span>Tu</span>
                <span>We</span>
                <span>Th</span>
                <span>Fr</span>
                <span>Sa</span>
              </div>

              {/* Days grid */}
              <div className="grid grid-cols-7 gap-1">
                {/* Blank offset days */}
                {Array.from({ length: startDayOfWeek }).map((_, index) => (
                  <span key={`blank-${index}`} className="h-8 w-8" />
                ))}

                {/* Days of current month */}
                {Array.from({ length: daysInMonth }, (_, index) => index + 1).map((day) => {
                  const isSelected = dateParts?.month === viewingMonth && dateParts?.day === day;

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleSelectDay(day)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition ${
                        isSelected ? "bg-skyblue font-bold text-white shadow-sm" : "text-darknavy/80 hover:bg-skyblue/10 hover:text-skyblue"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        {hasError ? (
          <p id={errorId} className="mt-2 text-sm text-coralpink">
            {errorMessage}
          </p>
        ) : null}
      </div>

      {rangeLabel ? (
        <p className="mt-2 text-xs font-medium text-darknavy/50">
          Accounting period: <span className="font-semibold text-darknavy/75">{rangeLabel}</span>
        </p>
      ) : null}
    </div>
  );
}
