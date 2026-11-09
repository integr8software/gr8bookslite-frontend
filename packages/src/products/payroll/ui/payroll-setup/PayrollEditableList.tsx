"use client";

import { Fragment, useEffect, useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import type { PayrollListDefinition } from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";
import type { PayrollSetupListKey, PayrollSetupRow } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import { PayrollCompactFormField } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionDateInput } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { PayrollCutoffRuleField, type PayrollCutoffRuleFieldKey } from "./PayrollCutoffRuleField";

type Props = {
  definition: PayrollListDefinition;
  rows: PayrollSetupRow[];
  payrollGroups: PayrollSetupRow[];
  shiftOptions: string[];
  fieldErrors: Record<string, string>;
  sectionNumber?: number | string;
  onAdd: (key: PayrollSetupListKey) => void;
  onRemove: (key: PayrollSetupListKey, id: string) => void;
  onUpdate: (key: PayrollSetupListKey, id: string, field: string, value: string) => void;
};

export function PayrollEditableList({
  definition,
  rows,
  payrollGroups,
  shiftOptions,
  fieldErrors,
  sectionNumber,
  onAdd,
  onRemove,
  onUpdate,
}: Props) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setExpandedRows((current) => {
      const rowIds = new Set(rows.map((row) => row.id));
      const next = new Set([...current].filter((id) => rowIds.has(id)));
      rows.forEach((row) => {
        const isEmpty = definition.fields.every((field) => !String(row[field.key] ?? "").trim());
        const hasErrors = definition.fields.some((field) => fieldErrors[`${definition.key}.${row.id}.${field.key}`]);
        if (isEmpty || hasErrors) next.add(row.id);
      });
      return next;
    });
  }, [definition.fields, definition.key, fieldErrors, rows]);

  return (
    <TransactionSection
      number={sectionNumber}
      title={definition.title}
      collapsible
      defaultCollapsed={false}
      actions={
        <button type="button" onClick={() => onAdd(definition.key)} className={moduleHeaderActionClassNames.secondary}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {definition.key === "periods" ? "Add off-cycle period" : "Add"}
        </button>
      }
    >
      {definition.description ? <p className="mb-4 text-xs text-darknavy/60">{definition.description}</p> : null}

      <div className="space-y-3">
        {rows.length === 0 ? (
          <p className="rounded-md bg-offwhite px-4 py-3 text-sm text-darknavy/55">
            No entries yet. Select {definition.key === "periods" ? "Add off-cycle period" : "Add"} to create one.
          </p>
        ) : null}
        {rows.map((row, index) => {
          const groupFrequency =
            payrollGroups.find((group) => group.code?.trim().toLowerCase() === row.groupCode?.trim().toLowerCase())?.frequency ?? "";
          const displayRow = definition.key === "periodTemplates" ? { ...row, frequency: groupFrequency } : row;
          return (
            <div
              key={row.id}
              data-transaction-section=""
              className="overflow-hidden rounded-lg border border-slate-200/90 bg-white shadow-sm"
            >
              <div className="flex items-center gap-3 border-b border-slate-200/90 bg-slate-50/75 px-3 py-2.5 sm:px-4">
                <button
                  type="button"
                  aria-expanded={expandedRows.has(row.id)}
                  aria-controls={`payroll-entry-fields-${row.id}`}
                  onClick={() =>
                    setExpandedRows((current) => {
                      const next = new Set(current);
                      if (next.has(row.id)) next.delete(row.id);
                      else next.add(row.id);
                      return next;
                    })
                  }
                  className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                >
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-darknavy/55 transition-transform ${expandedRows.has(row.id) ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-darknavy">{getEntryTitle(definition, row, index)}</span>
                    <span className="mt-0.5 block truncate text-xs text-darknavy/55">{getEntrySummary(definition, displayRow)}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(definition.key, row.id)}
                  aria-label={`Remove ${definition.title} entry ${index + 1}`}
                  className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-coralpink hover:bg-coralpink/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coralpink/30"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remove
                </button>
              </div>
              {expandedRows.has(row.id) ? (
                <div id={`payroll-entry-fields-${row.id}`} className="p-3 sm:p-4">
                  {definition.key === "periodTemplates" && row.groupCode ? (
                    <p className="mb-4 rounded-md bg-offwhite px-3 py-2 text-xs text-darknavy/70">
                      Pay frequency: <strong>{groupFrequency || "Choose an existing Payroll Group"}</strong> · Set in Organization → Payroll
                      groups
                    </p>
                  ) : null}
                  <div className="grid gap-4 sm:grid-cols-2">
                    {definition.fields
                      .filter((field) => isVisibleField(definition.key, displayRow, field.key))
                      .map((field) => {
                        const id = `payroll-${definition.key}-${row.id}-${field.key}`;
                        const options =
                          field.optionsFrom === "payrollGroups"
                            ? payrollGroups.map((group) => group.code).filter(Boolean)
                            : field.optionsFrom === "shifts"
                              ? ["REST DAY", ...shiftOptions]
                              : field.options;
                        const required = isRequiredField(definition.key, displayRow, field.key, field.required);
                        const error = fieldErrors[`${definition.key}.${row.id}.${field.key}`];
                        return (
                          <Fragment key={field.key}>
                            {field.section ? (
                              <h3 className="border-b border-slate-200/90 pb-2 pt-3 text-sm font-bold text-darknavy sm:col-span-2">
                                {field.section}
                              </h3>
                            ) : null}
                            {definition.key === "periodTemplates" &&
                            ["firstCutoff", "firstPayoutDay", "secondCutoff", "secondPayoutDay"].includes(field.key) ? (
                              <PayrollCutoffRuleField
                                id={id}
                                label={field.label}
                                fieldKey={field.key as PayrollCutoffRuleFieldKey}
                                frequency={groupFrequency}
                                value={row[field.key] ?? ""}
                                required={required}
                                error={error}
                                onChange={(value) => onUpdate(definition.key, row.id, field.key, value)}
                              />
                            ) : (
                              <PayrollCompactFormField
                                label={field.label}
                                htmlFor={id}
                                required={required}
                                helper={field.helper}
                                error={error}
                              >
                                {options ? (
                                  <select
                                    id={id}
                                    aria-invalid={Boolean(error)}
                                    value={row[field.key] ?? ""}
                                    onChange={(event) => onUpdate(definition.key, row.id, field.key, event.target.value)}
                                  >
                                    <option value="">Select {field.label}</option>
                                    {options.map((option) => (
                                      <option key={option} value={option}>
                                        {option}
                                      </option>
                                    ))}
                                  </select>
                                ) : field.type === "date" ? (
                                  <TransactionDateInput
                                    id={id}
                                    label={field.label}
                                    value={row[field.key] ?? ""}
                                    onChange={(value) => onUpdate(definition.key, row.id, field.key, value)}
                                    className="w-full"
                                  />
                                ) : (
                                  <input
                                    id={id}
                                    aria-invalid={Boolean(error)}
                                    type={
                                      field.type === "month"
                                        ? "month"
                                        : field.type === "time"
                                          ? "time"
                                          : field.type === "number"
                                            ? "number"
                                            : "text"
                                    }
                                    value={row[field.key] ?? ""}
                                    readOnly={field.readOnly}
                                    className={field.readOnly ? "bg-darknavy/5 text-darknavy/65" : undefined}
                                    min={field.type === "number" ? 0 : undefined}
                                    step={field.type === "number" ? "any" : undefined}
                                    onChange={(event) => onUpdate(definition.key, row.id, field.key, event.target.value)}
                                  />
                                )}
                              </PayrollCompactFormField>
                            )}
                          </Fragment>
                        );
                      })}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </TransactionSection>
  );
}

function getEntryTitle(definition: PayrollListDefinition, row: PayrollSetupRow, index: number) {
  if (definition.key === "periodTemplates") return `${row.name?.trim() || row.groupCode?.trim() || "New entry"} · ${index + 1}`;
  const titleField = definition.fields.find(
    (field) => ["name", "bank", "institution", "groupCode", "code", "kind"].includes(field.key) && row[field.key]?.trim(),
  );
  const title = titleField ? row[titleField.key].trim() : "New entry";
  return `${title} · ${index + 1}`;
}

function getEntrySummary(definition: PayrollListDefinition, row: PayrollSetupRow) {
  if (definition.key === "periodTemplates") {
    return [row.groupCode, row.frequency].filter(Boolean).join(" · ") || "Choose a payroll group to set its cutoff rules";
  }
  if (definition.key === "periods") {
    return "Off-cycle period · Draft";
  }
  const summary = definition.fields
    .filter((field) => ["effectiveDate", "frequency", "date", "status", "authority", "purpose"].includes(field.key))
    .map((field) => row[field.key]?.trim())
    .filter(Boolean)
    .slice(0, 2);
  return summary.length ? summary.join(" · ") : "Select to review or edit setup details";
}

function isRequiredField(listKey: PayrollSetupListKey, row: PayrollSetupRow, fieldKey: string, defaultRequired?: boolean): boolean {
  if (listKey === "periodTemplates" && ["secondCutoff", "secondPayoutDay"].includes(fieldKey)) {
    return row.frequency === "Semi-monthly";
  }
  if (listKey === "policies") {
    if (fieldKey === "graceMinutes") return row.lateMethod === "Grace period";
    if (fieldKey === "breakMinutes") return row.applyBreaktime === "Yes";
  }
  if (listKey === "holidays") {
    if (fieldKey === "province") return row.scope === "Local";
    if (fieldKey === "groupCode") return row.scope === "Selected groups";
  }
  return defaultRequired ?? false;
}

function isVisibleField(listKey: PayrollSetupListKey, row: PayrollSetupRow, fieldKey: string): boolean {
  if (listKey === "periodTemplates" && ["secondCutoff", "secondPayoutDay"].includes(fieldKey)) {
    return row.frequency === "Semi-monthly";
  }

  if (listKey === "policies") {
    if (fieldKey === "graceMinutes") return row.lateMethod === "Grace period";
    if (["minimumHoursBeforeBreak", "breakMinutes"].includes(fieldKey)) return row.applyBreaktime === "Yes";
    if (["minimumOtMinutes", "allowEarlyOt"].includes(fieldKey)) return row.allowOvertime === "Yes";
    if (["minimumEarlyOtMinutes", "fillShiftBeforeEarlyOt"].includes(fieldKey)) {
      return row.allowOvertime === "Yes" && row.allowEarlyOt === "Yes";
    }
    if (fieldKey === "minimumNdMinutes") return row.allowNightDifferential === "Yes";
  }

  if (listKey === "holidays") {
    if (["province", "city"].includes(fieldKey)) return row.scope === "Local";
    if (fieldKey === "groupCode") return row.scope === "Selected groups";
  }

  return true;
}
