"use client";

import {
  PayrollListDefinitions,
  PayrollSetupTabs,
  PayrollTabListKeys,
  PayFrequencyOptions,
  CutoffOptions,
} from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";
import { usePayrollSetupDraft } from "@gr8books/frontend/products/payroll/hooks/payroll-setup/usePayrollSetupDraft";
import type { PayrollSetupTab } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import { PayrollCompactFormField } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { PayrollEditableList } from "./PayrollEditableList";

export function PayrollSetupSectionPage({ tab }: { tab: PayrollSetupTab }) {
  const page = usePayrollSetupDraft();
  const definitions = PayrollListDefinitions.filter((definition) => PayrollTabListKeys[tab].includes(definition.key));
  const sectionTitle = PayrollSetupTabs.find((section) => section.id === tab)?.label ?? "Payroll setup";
  const isCustomCutoff = page.values.cutoffSchedule !== CutoffOptions[0] && page.values.cutoffSchedule !== CutoffOptions[1];
  const tabNotice = page.noticeTab === tab ? page.notice : "";

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-5 py-5">
      <ModuleHeader
        titleAs="h1"
        title={sectionTitle}
        description="Configure this part of your payroll workspace."
        actions={
          <button type="button" disabled={!page.isLoaded} onClick={() => page.save(tab)} className={moduleHeaderActionClassNames.primary}>
            Save mock changes
          </button>
        }
      />
      <p className="text-xs font-medium text-darknavy/55">Mock workspace data · Saved in this browser</p>
      <p className="rounded-lg border border-skyblue/25 bg-skyblue/5 px-4 py-3 text-sm text-darknavy/70">
        Fields marked * are required when you add an entry. Save checks this section only; you can complete other sections later. Payroll groups
        are needed for group-specific rules and schedules. These are editable drafts, not approved payroll settings.
      </p>
      {tabNotice ? (
        <p role="status" className="rounded-md border border-darknavy/10 bg-white px-4 py-3 text-sm text-darknavy">
          {tabNotice}
        </p>
      ) : null}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="grid min-w-0 gap-5">
          {tab === "payroll" ? (
            <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
              <h2 className="text-base font-semibold text-darknavy">Payroll calendar</h2>
              <p className="mb-5 mt-1 text-sm text-darknavy/60">Set the frequency and cutoff schedule for upcoming pay runs.</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <PayrollCompactFormField label="Pay Frequency" required>
                  <select
                    value={page.values.payrollFrequency}
                    onChange={(event) => page.updateCalendar("payrollFrequency", event.target.value)}
                  >
                    {PayFrequencyOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </PayrollCompactFormField>
                <PayrollCompactFormField label="Cut-off Schedule" required error={page.fieldErrors["calendar.cutoffSchedule"]}>
                  <select
                    aria-invalid={Boolean(page.fieldErrors["calendar.cutoffSchedule"])}
                    value={isCustomCutoff ? CutoffOptions[2] : page.values.cutoffSchedule}
                    onChange={(event) => page.updateCalendar("cutoffSchedule", event.target.value)}
                  >
                    {CutoffOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </PayrollCompactFormField>
                {isCustomCutoff ? (
                  <PayrollCompactFormField label="Custom Cut-off Details" required error={page.fieldErrors["calendar.cutoffSchedule"]}>
                    <input
                      aria-invalid={Boolean(page.fieldErrors["calendar.cutoffSchedule"])}
                      value={page.values.cutoffSchedule === CutoffOptions[2] ? "" : page.values.cutoffSchedule}
                      placeholder="e.g. 10–25 / 26–9"
                      onChange={(event) => page.updateCalendar("cutoffSchedule", event.target.value)}
                    />
                  </PayrollCompactFormField>
                ) : null}
                <PayrollCompactFormField label="First Pay Date">
                  <input
                    type="date"
                    value={page.values.firstPayDate}
                    onChange={(event) => page.updateCalendar("firstPayDate", event.target.value)}
                  />
                </PayrollCompactFormField>
              </div>
            </section>
          ) : null}
          {page.isLoaded ? (
            definitions.map((definition) => (
              <PayrollEditableList
                key={definition.key}
                definition={definition}
                rows={page.values[definition.key]}
                groupOptions={page.values.payrollGroups.map((group) => group.code).filter(Boolean)}
                shiftOptions={page.values.schedules.map((schedule) => schedule.code).filter(Boolean)}
                fieldErrors={page.fieldErrors}
                onAdd={page.addRow}
                onRemove={page.removeRow}
                onUpdate={page.updateRow}
                onMaskBankAccount={page.maskBankAccount}
              />
            ))
          ) : (
            <p className="text-sm text-darknavy/55">Loading local payroll setup...</p>
          )}
        </div>
        <aside className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm lg:sticky lg:top-12">
          <h2 className="text-base font-semibold text-darknavy">Setup progress</h2>
          <p className="mt-1 text-xs text-darknavy/55">Sections with mock entries, not approval status</p>
          <div className="mt-5 flex items-center justify-between text-sm">
            <span>Preview coverage</span>
            <span className="font-semibold">{page.completion}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-darknavy/10">
            <div className="h-full rounded-full bg-skyblue" style={{ width: `${page.completion}%` }} />
          </div>
          <p className="mt-5 text-xs leading-5 text-darknavy/55">
            Sections with named mock entries count toward preview coverage. This is not an approval or payroll-readiness score.
          </p>
          <p className="mt-3 text-xs leading-5 text-darknavy/55">
            User permissions, real approver decisions, official government tables, period locking, and payroll runs still require backend
            integration.
          </p>
        </aside>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm">
        <p role="status" className="text-xs text-darknavy/60">
          {tabNotice || (page.isDirty ? "Unsaved changes" : "Changes are saved only in this browser.")}
        </p>
        <button type="button" disabled={!page.isLoaded} onClick={() => page.save(tab)} className={moduleHeaderActionClassNames.primary}>
          Save mock changes
        </button>
      </div>
    </div>
  );
}
