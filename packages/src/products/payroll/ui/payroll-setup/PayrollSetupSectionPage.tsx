"use client";

import { useState } from "react";
import {
  PayrollListDefinitions,
  PayrollSetupTabs,
  PayrollTabListKeys,
  type PayrollListDefinition,
} from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";
import { Save } from "lucide-react";
import { usePayrollSetupDraft } from "@gr8books/frontend/products/payroll/hooks/payroll-setup/usePayrollSetupDraft";
import { generatePayrollCalendar } from "@gr8books/frontend/products/payroll/data/payroll-setup/PayrollCalendarData";
import { isCalendarPayDateAdjustment } from "@gr8books/frontend/products/payroll/data/payroll-setup/PayrollSetupData";
import type { PayrollSetupTab } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import { PayrollCompactFormField, PayrollFieldClassName } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";
import { ModuleActionButton } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionButton";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { PayrollEditableList } from "./PayrollEditableList";
import { CompanySetupProgressCard } from "../company-setup/CompanySetupProgressCard";

export function PayrollSetupSectionPage({ tab }: { tab: PayrollSetupTab }) {
  const page = usePayrollSetupDraft();
  const [selectedGroupCode, setSelectedGroupCode] = useState("");
  const [calendarYear, setCalendarYear] = useState(() => new Date().getFullYear());
  const [editingPeriodKey, setEditingPeriodKey] = useState("");
  const [draftPayDate, setDraftPayDate] = useState("");
  const definitions = PayrollListDefinitions.filter((definition) => PayrollTabListKeys[tab].includes(definition.key));
  const cutoffDefinition = tab === "payroll" ? definitions.find((definition) => definition.key === "periodTemplates") : undefined;
  const remainingDefinitions = tab === "payroll" ? definitions.filter((definition) => definition.key !== "periodTemplates") : definitions;
  const sectionTitle = PayrollSetupTabs.find((section) => section.id === tab)?.label ?? "Payroll setup";
  const selectedGroup =
    page.values.payrollGroups.find((group) => group.code === selectedGroupCode) ??
    page.values.payrollGroups.find((group) => group.code === page.values.periodTemplates[0]?.groupCode) ??
    page.values.payrollGroups[0];
  const selectedCutoff = page.values.periodTemplates.find(
    (cutoff) => cutoff.groupCode?.trim().toLowerCase() === selectedGroup?.code?.trim().toLowerCase(),
  );
  const generatedCalendar = selectedCutoff
    ? generatePayrollCalendar({ ...selectedCutoff, frequency: selectedGroup?.frequency }, calendarYear)
    : null;
  const payDateAdjustments = page.values.periods.filter(isCalendarPayDateAdjustment);
  const tabNotice = page.noticeTab === tab ? page.notice : "";
  const sectionDescription: Partial<Record<PayrollSetupTab, string>> = {
    payroll: "Choose a payroll group, set its cutoff rules, review the regular calendar, then adjust a pay date or add an off-cycle draft.",
    attendance: "Define work shifts, build weekly schedule groups, then assign a group in each employee's 201 File.",
    leave: "Define leave codes for employee records; balance and payroll calculations are not active in this mock.",
    holidays: "Record holiday dates and scope as references; this mock does not automatically adjust attendance or pay dates.",
  };

  function renderList(definition: PayrollListDefinition, sectionNumber: number) {
    return (
      <PayrollEditableList
        key={definition.key}
        sectionNumber={sectionNumber}
        definition={definition}
        rows={
          definition.key === "periods"
            ? page.values.periods.filter((row) => !isCalendarPayDateAdjustment(row))
            : page.values[definition.key]
        }
        payrollGroups={page.values.payrollGroups}
        shiftOptions={page.values.schedules.map((schedule) => schedule.code).filter(Boolean)}
        fieldErrors={page.fieldErrors}
        onAdd={page.addRow}
        onRemove={page.removeRow}
        onUpdate={(key, id, field, value) => {
          if (key === "periodTemplates" && field === "groupCode") setSelectedGroupCode(value);
          page.updateRow(key, id, field, value);
        }}
      />
    );
  }

  return (
    <div className="books-compact-page mx-auto grid w-full max-w-[94rem] gap-5 py-5">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={sectionTitle}
        description={sectionDescription[tab] ?? "Configure this part of your payroll workspace."}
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
          {page.isLoaded && cutoffDefinition ? renderList(cutoffDefinition, 1) : null}
          {tab === "payroll" && page.isLoaded ? (
            <div id="payroll-calendar-section" className="min-w-0 scroll-mt-5">
              <TransactionSection number={2} title="Payroll calendar" collapsible defaultCollapsed={false}>
                <p className="mb-4 text-xs text-darknavy/60">
                  Review regular payroll periods by group and year. Frequency comes from the payroll group; cutoff rules are set above.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <PayrollCompactFormField label="Payroll Group" htmlFor="payroll-calendar-group">
                    <select
                      id="payroll-calendar-group"
                      value={selectedGroup?.code ?? ""}
                      onChange={(event) => {
                        setSelectedGroupCode(event.target.value);
                        setEditingPeriodKey("");
                      }}
                    >
                      {page.values.payrollGroups.length === 0 ? <option value="">No payroll groups yet</option> : null}
                      {page.values.payrollGroups.map((group) => (
                        <option key={group.id} value={group.code}>
                          {group.name || group.code} ({group.code})
                        </option>
                      ))}
                    </select>
                  </PayrollCompactFormField>
                  <PayrollCompactFormField label="Calendar Year" htmlFor="payroll-calendar-year">
                    <input
                      id="payroll-calendar-year"
                      type="number"
                      min={2000}
                      max={2100}
                      value={calendarYear}
                      onChange={(event) => {
                        setCalendarYear(Number(event.target.value));
                        setEditingPeriodKey("");
                      }}
                    />
                  </PayrollCompactFormField>
                </div>
                {selectedGroup ? (
                  selectedCutoff ? (
                    <>
                      <dl className="mt-4 grid gap-4 rounded-md bg-offwhite p-4 sm:grid-cols-2">
                        {[
                          ["Pay Frequency", selectedGroup.frequency],
                          ["First Payroll Cutoff", selectedCutoff.firstCutoff],
                          ["First Payout Day", selectedCutoff.firstPayoutDay],
                          ["Second Payroll Cutoff", selectedCutoff.secondCutoff],
                          ["Second Payout Day", selectedCutoff.secondPayoutDay],
                        ]
                          .filter(([, value]) => Boolean(value))
                          .map(([label, value]) => (
                            <div key={label}>
                              <dt className="text-xs text-darknavy/60">{label}</dt>
                              <dd className="mt-1 text-sm font-semibold text-darknavy">{value}</dd>
                            </div>
                          ))}
                      </dl>
                      {generatedCalendar?.error ? (
                        <p role="status" className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                          {generatedCalendar.error} Update the cutoff entry above to generate periods.
                        </p>
                      ) : (
                        <div className="mt-5">
                          <p className="mb-3 text-sm font-semibold text-darknavy">
                            {generatedCalendar?.periods.length ?? 0} generated periods for {calendarYear}
                          </p>
                          <div className="max-h-[28rem] overflow-auto rounded-md border border-darknavy/10">
                            <table className="min-w-full text-left text-sm">
                              <thead className="sticky top-0 bg-offwhite text-xs font-semibold text-darknavy">
                                <tr>
                                  <th scope="col" className="px-4 py-3">
                                    Period
                                  </th>
                                  <th scope="col" className="px-4 py-3">
                                    Cutoff
                                  </th>
                                  <th scope="col" className="px-4 py-3">
                                    Start
                                  </th>
                                  <th scope="col" className="px-4 py-3">
                                    End
                                  </th>
                                  <th scope="col" className="px-4 py-3">
                                    Pay date
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-darknavy/10 bg-white">
                                {generatedCalendar?.periods.map((period, index) => {
                                  const adjustment = page.values.periods.find(
                                    (row) =>
                                      isCalendarPayDateAdjustment(row) &&
                                      row.groupCode === selectedGroup.code &&
                                      row.dateFrom === period.dateFrom &&
                                      row.dateTo === period.dateTo,
                                  );
                                  const editKey = `${selectedGroup.code}:${period.key}`;
                                  const isEditing = editingPeriodKey === editKey;
                                  return (
                                    <tr key={period.key}>
                                      <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold text-darknavy">
                                        {index + 1}
                                      </th>
                                      <td className="whitespace-nowrap px-4 py-3">{period.cutoff}</td>
                                      <td className="whitespace-nowrap px-4 py-3">{period.dateFrom}</td>
                                      <td className="whitespace-nowrap px-4 py-3">{period.dateTo}</td>
                                      <td className="min-w-[16rem] px-4 py-2">
                                        {isEditing ? (
                                          <div className="flex flex-wrap items-center gap-2">
                                            <input
                                              type="date"
                                              aria-label={`New pay date for ${selectedGroup.code} period ${index + 1}`}
                                              min={period.dateTo}
                                              value={draftPayDate}
                                              onChange={(event) => setDraftPayDate(event.target.value)}
                                              className={PayrollFieldClassName}
                                            />
                                            <button
                                              type="button"
                                              disabled={!draftPayDate || draftPayDate < period.dateTo}
                                              onClick={() => {
                                                if (draftPayDate === period.payDate && adjustment) page.removeRow("periods", adjustment.id);
                                                else if (draftPayDate !== period.payDate)
                                                  page.updateGeneratedPayDate(selectedGroup.code, period, draftPayDate);
                                                setEditingPeriodKey("");
                                              }}
                                              className="rounded-md bg-darknavy px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
                                            >
                                              Save
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setEditingPeriodKey("")}
                                              className="text-xs font-semibold text-darknavy/70"
                                            >
                                              Cancel
                                            </button>
                                          </div>
                                        ) : (
                                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                            <span className="font-medium text-darknavy">{adjustment?.payDate ?? period.payDate}</span>
                                            {adjustment ? (
                                              <span className="text-xs font-semibold text-amber-800">Adjusted draft</span>
                                            ) : null}
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setDraftPayDate(adjustment?.payDate ?? period.payDate);
                                                setEditingPeriodKey(editKey);
                                              }}
                                              className="text-xs font-semibold text-darknavy underline underline-offset-2"
                                            >
                                              Adjust pay date
                                            </button>
                                            {adjustment ? (
                                              <button
                                                type="button"
                                                onClick={() => page.removeRow("periods", adjustment.id)}
                                                className="text-xs font-semibold text-coralpink underline underline-offset-2"
                                              >
                                                Reset
                                              </button>
                                            ) : null}
                                          </div>
                                        )}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                          <p className="mt-2 text-xs text-darknavy/55">
                            Save an adjustment for one regular period, or use Reset to restore its generated pay date. Off-cycle drafts are
                            created separately below. This mock does not post or lock periods.
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="mt-4 rounded-md bg-offwhite px-4 py-3 text-sm text-darknavy/55">
                      No cutoff schedule for this group yet. Add one in Payroll cutoffs above.
                    </p>
                  )
                ) : (
                  <p className="mt-4 rounded-md bg-offwhite px-4 py-3 text-sm text-darknavy/55">
                    Add a payroll group in Organization to set up its cutoff schedule.
                  </p>
                )}
              </TransactionSection>
            </div>
          ) : null}
          {tab === "payroll" && page.isLoaded ? (
            <TransactionSection number={3} title="Pay-date adjustments (draft)" collapsible defaultCollapsed={false}>
              <p className="mb-4 text-xs text-darknavy/60">
                These changes apply to individual regular periods. Choose a group and year in the calendar above to edit or reset a pay
                date.
              </p>
              {payDateAdjustments.length ? (
                <div className="overflow-auto rounded-md border border-darknavy/10">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-offwhite text-xs font-semibold text-darknavy">
                      <tr>
                        <th scope="col" className="px-4 py-3">
                          Payroll group
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Period
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Adjusted pay date
                        </th>
                        <th scope="col" className="px-4 py-3">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-darknavy/10 bg-white">
                      {payDateAdjustments.map((adjustment) => (
                        <tr key={adjustment.id}>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold text-darknavy">{adjustment.groupCode}</td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {adjustment.dateFrom} – {adjustment.dateTo}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">{adjustment.payDate}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedGroupCode(adjustment.groupCode);
                                  setCalendarYear(Number(adjustment.dateFrom.slice(0, 4)));
                                  setEditingPeriodKey("");
                                  document
                                    .getElementById("payroll-calendar-section")
                                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                                }}
                                className="text-xs font-semibold text-darknavy underline underline-offset-2"
                              >
                                View in calendar
                              </button>
                              <button
                                type="button"
                                onClick={() => page.removeRow("periods", adjustment.id)}
                                className="text-xs font-semibold text-coralpink underline underline-offset-2"
                              >
                                Reset adjustment
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rounded-md bg-offwhite px-4 py-3 text-sm text-darknavy/55">No pay-date adjustments yet.</p>
              )}
            </TransactionSection>
          ) : null}
          {page.isLoaded ? (
            remainingDefinitions.map((definition, index) => renderList(definition, tab === "payroll" ? index + 4 : index + 1))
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
