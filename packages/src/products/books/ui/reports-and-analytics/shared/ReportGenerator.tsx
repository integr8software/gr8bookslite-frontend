"use client";

import type { ReactNode } from "react";
import { useReportPage } from "@gr8books/frontend/products/books/hooks/reports-and-analytics/useReportPage";

type ReportOptionGroup = {
  label: string;
  reports: readonly string[];
};

type ReportGeneratorProps = {
  section: string;
  reports: readonly string[];
  reportGroups?: readonly ReportOptionGroup[];
};

const controlClass =
  "h-9 w-full rounded border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export function ReportGenerator({ section, reports, reportGroups = [] }: ReportGeneratorProps) {
  const state = useReportPage(section);
  const canRunReport = Boolean(state.report);

  return (
    <main className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <section className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
        <header className="border-b border-slate-200 px-4 py-3 text-base font-semibold text-slate-800">Transaction Reports</header>
        <div className="space-y-2 p-4">
          <Field label="Type">
            <select className={controlClass} value={section} disabled>
              <option>{section}</option>
            </select>
          </Field>
          <Field label="Report">
            <select className={controlClass} value={state.report} onChange={(event) => state.changeReport(event.target.value)}>
              <option value="">--Select Report--</option>
              {reports.map((report) => (
                <option key={report}>{report}</option>
              ))}
              {reportGroups.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.reports.map((report) => (
                    <option key={report}>{report}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </Field>
          <Field label="Report Type">
            <select className={controlClass} value={state.reportType} onChange={(event) => state.setReportType(event.target.value)}>
              <option>Summary</option>
              <option>Detailed</option>
            </select>
          </Field>
          <Field label="Period Type">
            <select className={controlClass} value={state.periodType} onChange={(event) => state.changePeriod(event.target.value)}>
              <option>Monthly</option>
              <option>Quarterly</option>
              <option>Yearly</option>
              <option>Custom</option>
            </select>
          </Field>
          <Field label="Year">
            <input className={controlClass} type="number" value={state.year} onChange={(event) => state.setYear(event.target.value)} />
          </Field>
          <Field label="Month">
            <select className={controlClass} value={state.month} onChange={(event) => state.changeMonth(event.target.value)}>
              {Array.from({ length: 12 }, (_, index) => (
                <option key={index} value={index}>
                  {new Date(2000, index).toLocaleString("en", { month: "long" })}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date From">
            <input
              className={controlClass}
              type="date"
              value={state.dateFrom}
              onChange={(event) => state.setDateFrom(event.target.value)}
            />
          </Field>
          <Field label="Date To">
            <input className={controlClass} type="date" value={state.dateTo} onChange={(event) => state.setDateTo(event.target.value)} />
          </Field>
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <button
              type="button"
              className="h-9 rounded bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!canRunReport}
              onClick={state.showPreview}
            >
              Preview
            </button>
            <button
              type="button"
              className="h-9 rounded bg-green-600 px-4 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!canRunReport}
              onClick={state.exportReport}
            >
              Export to Excel
            </button>
          </div>
          {state.preview && (
            <div className="border-t border-slate-200 pt-4 text-sm text-slate-600">
              <strong className="text-slate-800">{state.report}</strong>
              <p className="mt-1">
                Preview is ready for {state.dateFrom} to {state.dateTo}. Report data integration is not configured yet.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid grid-cols-[minmax(120px,1fr)_minmax(0,3fr)] items-center gap-3 text-sm text-slate-700">
      <span>{label}:</span>
      {children}
    </label>
  );
}
