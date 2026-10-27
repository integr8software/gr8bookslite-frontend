"use client";

import {
  Employee201MasterFields,
  Employee201Sections,
  Employee201Tabs,
} from "@gr8books/frontend/products/payroll/constants/employee-management/employee-records/Employee201FileConstants";
import { useEmployee201FilePage } from "@gr8books/frontend/products/payroll/hooks/employee-management/employee-records/useEmployee201FilePage";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { Employee201FileRecordCard, Employee201FileSection } from "./Employee201FileSection";

export function Employee201FilePage() {
  const { files, selected, selectedId, selectFile, tab, setTab } = useEmployee201FilePage();
  const currentAssignment = selected?.records.assignments.find((item) => !item.effectiveTo);

  return (
    <div className="mx-auto grid w-full max-w-[94rem] gap-5 py-5 text-darknavy">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Employee 201 File"
        description="Employee master data and related records, organized by file relationship and effective date."
      />
      <p className="rounded-lg border border-skyblue/25 bg-skyblue/5 px-4 py-3 text-sm text-darknavy/70">
        Fictitious, read-only frontend preview. IDs, contact details, bank details, and pay amounts are masked. Backend permissions,
        uploads, payroll tracing, and a secure audit trail are not connected.
      </p>
      <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,24rem)_1fr] sm:items-end">
          <FormField label="Employee file" htmlFor="employee-201-select" helper={`${files.length} fictitious employee files`}>
            <select id="employee-201-select" value={selectedId} onChange={(event) => selectFile(event.target.value)}>
              {files.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.master.values.employeeId} · {item.master.values.lastName}, {item.master.values.firstName}
                </option>
              ))}
            </select>
          </FormField>
          <p className="text-sm text-darknavy/55 sm:pb-3">
            Select a file to inspect its master and linked records. No changes are saved from this page.
          </p>
        </div>
      </section>
      {selected ? (
        <>
          <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-darknavy/50">Employee master</p>
                <h2 className="mt-1 text-lg font-semibold text-darknavy">
                  {selected.master.values.firstName} {selected.master.values.lastName}
                </h2>
                <p className="mt-1 text-sm text-darknavy/55">
                  {selected.master.values.employeeId} · {currentAssignment?.values.department || "No department"} ·{" "}
                  {currentAssignment?.values.positionTitle || "No current position"}
                </p>
              </div>
              <span className="rounded-full bg-skyblue/15 px-3 py-1 text-xs font-semibold text-darknavy">Mock file</span>
            </div>
          </section>
          <ModuleTabs activeTab={tab} ariaLabel="Employee 201 file sections" tabs={Employee201Tabs} onTabChange={setTab} />
          <div className="grid gap-5">
            {tab === "profile" ? (
              <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
                <h3 className="text-sm font-bold text-darknavy">Personal identity</h3>
                <p className="mb-5 mt-1 text-sm text-darknavy/55">One master record. Missing optional values remain unfilled.</p>
                <Employee201FileRecordCard record={selected.master} fields={Employee201MasterFields} showPeriod={false} />
              </section>
            ) : null}
            {Employee201Sections.filter((section) => section.tab === tab).map((section) => (
              <Employee201FileSection key={section.id} file={selected} section={section} />
            ))}
          </div>
        </>
      ) : (
        <p className="rounded-lg border border-darknavy/10 bg-white p-5 text-sm text-darknavy/55">No fictitious employee file available.</p>
      )}
    </div>
  );
}
