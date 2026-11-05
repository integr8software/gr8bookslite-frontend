"use client";

import Link from "next/link";
import { ArrowLeft, Pencil } from "lucide-react";
import { PayrollEmployeeListHref, getPayrollEmployeeEditHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import {
  Employee201MasterFields,
  Employee201Sections,
  Employee201Tabs,
} from "@gr8books/frontend/products/payroll/constants/employee-management/employee-records/Employee201FileConstants";
import { useEmployee201FilePage } from "@gr8books/frontend/products/payroll/hooks/employee-management/employee-records/useEmployee201FilePage";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionDateInput } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { PayrollFieldClassName } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";
import { Employee201FileRecordCard, Employee201FileSection } from "./Employee201FileSection";

const AdditionalPersonalFieldKeys = new Set(["religion", "heightCm", "weightKg"]);

export function Employee201FilePage({ id }: { id?: string } = {}) {
  const { selected, tab, setTab, asOfDate, setAsOfDate, currentAssignment } = useEmployee201FilePage(id);
  const master = selected?.master.values;
  const primaryPersonalFields = Employee201MasterFields.filter((field) => !AdditionalPersonalFieldKeys.has(field.key));
  const additionalPersonalFields = Employee201MasterFields.filter(
    (field) => AdditionalPersonalFieldKeys.has(field.key) && master?.[field.key]?.trim(),
  );

  return (
    <div className="books-compact-page mx-auto grid w-full max-w-[94rem] gap-4 py-4 text-darknavy">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Employee 201 File"
        description="Review employee identity, employment, payroll, and related records in one place."
        actions={
          <Link href={PayrollEmployeeListHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Employee List
          </Link>
        }
      />

      <div role="note" className="rounded-lg border border-amber-200/90 bg-amber-50/70 px-4 py-3 text-sm text-amber-900">
        Frontend preview with fictitious records. Sensitive values are visually masked; real access control, uploads, approvals, and audit
        require backend integration.
      </div>

      <div className="grid min-w-0 gap-4">
        {selected && master ? (
          <>
            <section
              className="rounded-lg border border-slate-200/90 bg-white p-4 shadow-[0_2px_8px_rgba(33,39,56,0.05)] sm:p-5"
              aria-labelledby="employee-201-name"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-darknavy/50">Employee record · {master.employeeId}</p>
                  <h2 id="employee-201-name" className="mt-1 text-xl font-bold text-darknavy">
                    {master.firstName} {master.lastName}
                  </h2>
                  <p className="mt-1 text-sm text-darknavy/65">{currentAssignment?.values.positionTitle || "No effective position"}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-darknavy/70">Preview record</span>
                  <Link href={getPayrollEmployeeEditHref(selected.id)} className={moduleHeaderActionClassNames.secondary}>
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Edit Employee
                  </Link>
                </div>
              </div>
              <div className="mt-4 grid gap-4 border-t border-darknavy/10 pt-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryValue label="Employee Status" value={currentAssignment?.values.employeeStatus || "No effective assignment"} />
                <SummaryValue label="Department" value={currentAssignment?.values.department || "Not assigned"} />
                <SummaryValue label="Employment Type" value={currentAssignment?.values.employmentStatus || "Not recorded"} />
                <SummaryValue label="Assignment Effective" value={currentAssignment?.effectiveFrom || "Not recorded"} />
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200/90 bg-white p-3.5 shadow-[0_2px_8px_rgba(33,39,56,0.05)] sm:px-5">
              <div>
                <h3 className="text-sm font-bold text-darknavy">Record timeline</h3>
                <p className="text-xs text-darknavy/55">
                  Select a date to review effective assignments, compensation, and schedules as of that date.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="employee-201-as-of" className="text-xs font-semibold text-darknavy">
                  As of Date:
                </label>
                <div className="w-44">
                  <TransactionDateInput
                    id="employee-201-as-of"
                    label="As of Date"
                    value={asOfDate}
                    onChange={(val) => {
                      if (val) setAsOfDate(val);
                    }}
                    className={PayrollFieldClassName}
                  />
                </div>
              </div>
            </div>

            <ModuleTabs activeTab={tab} ariaLabel="Employee 201 file sections" tabs={Employee201Tabs} onTabChange={setTab} />

            <div className="grid gap-4">
              {tab === "profile" ? (
                <>
                  <TransactionSection number={1} title="Personal Identity" collapsible>
                    <div className="mb-3 text-xs text-darknavy/55">Employee master identity details.</div>
                    <Employee201FileRecordCard record={selected.master} fields={primaryPersonalFields} showPeriod={false} />
                    {additionalPersonalFields.length ? (
                      <details className="mt-3 rounded border border-darknavy/10 bg-white">
                        <summary className="cursor-pointer px-4 py-2 text-xs font-bold text-darknavy hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35">
                          Additional personal details ({additionalPersonalFields.length})
                        </summary>
                        <div className="border-t border-darknavy/10 p-3">
                          <Employee201FileRecordCard record={selected.master} fields={additionalPersonalFields} showPeriod={false} />
                        </div>
                      </details>
                    ) : null}
                  </TransactionSection>

                  {Employee201Sections.filter((section) => section.tab === "profile").map((section, index) => (
                    <Employee201FileSection key={section.id} number={index + 2} file={selected} section={section} asOfDate={asOfDate} />
                  ))}
                </>
              ) : (
                Employee201Sections.filter(
                  (section) =>
                    section.tab === tab && section.id !== "audit" && (section.id !== "lifecycle" || selected.records.lifecycle.length > 0),
                ).map((section, index) => (
                  <Employee201FileSection key={section.id} number={index + 1} file={selected} section={section} asOfDate={asOfDate} />
                ))
              )}
            </div>
          </>
        ) : (
          <p className="rounded-lg border border-darknavy/10 bg-white p-5 text-sm text-darknavy/55">No employee file is available.</p>
        )}
      </div>
    </div>
  );
}

function SummaryValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-darknavy/55">{label}</p>
      <p className="mt-0.5 break-words text-sm font-semibold text-darknavy">{value}</p>
    </div>
  );
}
