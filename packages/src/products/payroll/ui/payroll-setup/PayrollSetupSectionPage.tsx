"use client";

import {
  PayrollListDefinitions,
  PayrollSetupTabs,
  PayrollTabListKeys,
  PayFrequencyOptions,
  CutoffOptions,
} from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";
import { Save } from "lucide-react";
import { usePayrollSetupDraft } from "@gr8books/frontend/products/payroll/hooks/payroll-setup/usePayrollSetupDraft";
import type { PayrollSetupTab } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import { PayrollCompactFormField } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionDateInput } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { PayrollEditableList } from "./PayrollEditableList";
import { CompanySetupProgressCard } from "../company-setup/CompanySetupProgressCard";

export function PayrollSetupSectionPage({ tab }: { tab: PayrollSetupTab }) {
  const page = usePayrollSetupDraft();
  const definitions = PayrollListDefinitions.filter((definition) => PayrollTabListKeys[tab].includes(definition.key));
  const sectionTitle = PayrollSetupTabs.find((section) => section.id === tab)?.label ?? "Payroll setup";
  const isCustomCutoff = page.values.cutoffSchedule !== CutoffOptions[0] && page.values.cutoffSchedule !== CutoffOptions[1];
  const tabNotice = page.noticeTab === tab ? page.notice : "";

  return (
    <div className="books-compact-page mx-auto grid w-full max-w-[94rem] gap-5 py-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={sectionTitle}
        description="Configure this part of your payroll workspace."
        actionsClassName="w-full justify-start sm:ml-auto sm:w-auto sm:justify-end sm:self-start"
        actions={<ModuleActionButton label="Save mock changes" icon={Save} disabled={!page.isLoaded} onAction={() => page.save(tab)} />}
      />
      <p className="text-xs font-medium text-darknavy/55">Mock workspace data · Saved in this browser</p>
      {tab === "organization" ? <CompanySetupProgressCard /> : null}
      <div role="note" className="rounded-lg border border-amber-200/90 bg-amber-50/70 px-4 py-3 text-sm text-amber-900">
        Fields marked * are required when you add an entry. Save checks this section only; you can complete other sections later. Payroll
        groups are needed for group-specific rules and schedules. These are editable drafts, not approved payroll settings.
      </div>
      {tabNotice ? (
        <p role="status" className="rounded-md border border-darknavy/10 bg-white px-4 py-3 text-sm text-darknavy">
          {tabNotice}
        </p>
      ) : null}
      <div className="grid min-w-0 gap-5">
        <div className="grid min-w-0 gap-5">
          {tab === "payroll" ? (
            <TransactionSection number={1} title="Payroll calendar" collapsible defaultCollapsed={false}>
              <p className="mb-4 text-xs text-darknavy/60">Set the frequency and cutoff schedule for upcoming pay runs.</p>
              <div className="grid gap-4 sm:grid-cols-2">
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
                  <TransactionDateInput
                    id="payroll-calendar-first-pay-date"
                    label="First Pay Date"
                    value={page.values.firstPayDate}
                    onChange={(value) => page.updateCalendar("firstPayDate", value)}
                    className="w-full"
                  />
                </PayrollCompactFormField>
              </div>
            </TransactionSection>
          ) : null}
          {page.isLoaded ? (
            definitions.map((definition, index) => (
              <PayrollEditableList
                key={definition.key}
                sectionNumber={tab === "payroll" ? index + 2 : index + 1}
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
      </div>
      <p role="status" className="text-xs text-darknavy/60">
        {tabNotice || (page.isDirty ? "Unsaved changes" : "Changes are saved only in this browser.")}
      </p>
    </div>
  );
}
