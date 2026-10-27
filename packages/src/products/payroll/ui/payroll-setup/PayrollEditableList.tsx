"use client";

import { Fragment, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { PayrollListDefinition } from "@gr8books/frontend/products/payroll/constants/payroll-setup/PayrollSetupConstants";
import type { PayrollSetupListKey, PayrollSetupRow } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import { PayrollCompactFormField } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

type Props = {
  definition: PayrollListDefinition;
  rows: PayrollSetupRow[];
  groupOptions: string[];
  shiftOptions: string[];
  fieldErrors: Record<string, string>;
  onAdd: (key: PayrollSetupListKey) => void;
  onRemove: (key: PayrollSetupListKey, id: string) => void;
  onUpdate: (key: PayrollSetupListKey, id: string, field: string, value: string) => void;
  onMaskBankAccount: (id: string) => void;
};

export function PayrollEditableList({ definition, rows, groupOptions, shiftOptions, fieldErrors, onAdd, onRemove, onUpdate, onMaskBankAccount }: Props) {
  const [focusedAccountId, setFocusedAccountId] = useState<string | null>(null);
  return (
    <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-darknavy">{definition.title}</h2>
          <p className="mt-1 text-sm text-darknavy/60">{definition.description}</p>
        </div>
        <button type="button" onClick={() => onAdd(definition.key)} className={moduleHeaderActionClassNames.secondary}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add
        </button>
      </div>
      <div className="space-y-3">
        {rows.length === 0 ? (
          <p className="rounded-md bg-offwhite px-4 py-3 text-sm text-darknavy/55">No entries yet. Select Add to create one.</p>
        ) : null}
        {rows.map((row, index) => (
          <div key={row.id} className="rounded-lg border border-darknavy/10 bg-offwhite/50 p-3">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-darknavy/50">Entry {index + 1}</p>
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
            <div className="grid gap-2.5 sm:grid-cols-2">
              {definition.fields.filter((field) => isVisibleField(definition.key, row, field.key)).map((field) => {
                const id = `payroll-${definition.key}-${row.id}-${field.key}`;
                const options =
                  field.optionsFrom === "payrollGroups"
                    ? groupOptions
                    : field.optionsFrom === "shifts"
                      ? ["REST DAY", ...shiftOptions]
                      : field.options;
                const required = isRequiredField(definition.key, row, field.key, field.required);
                const error = fieldErrors[`${definition.key}.${row.id}.${field.key}`];
                return (
                  <Fragment key={field.key}>
                    {field.section ? (
                      <h3 className="border-b border-darknavy/10 pb-2 pt-3 text-sm font-semibold text-darknavy sm:col-span-2">
                        {field.section}
                      </h3>
                    ) : null}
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
                      ) : (
                        <input
                          id={id}
                          aria-invalid={Boolean(error)}
                          type={
                            field.type === "date" || field.type === "month"
                              ? field.type
                              : field.type === "time"
                                ? "time"
                                : field.type === "number"
                                  ? "number"
                                  : field.type === "account" && focusedAccountId === row.id
                                    ? "password"
                                    : "text"
                          }
                          value={row[field.key] ?? ""}
                          min={field.type === "number" ? 0 : undefined}
                          step={field.type === "number" ? "any" : undefined}
                          placeholder={field.type === "account" ? "Enter account number" : undefined}
                          onChange={(event) => onUpdate(definition.key, row.id, field.key, event.target.value)}
                          onBlur={
                            field.type === "account"
                              ? () => {
                                  onMaskBankAccount(row.id);
                                  setFocusedAccountId(null);
                                }
                              : undefined
                          }
                          onFocus={
                            field.type === "account"
                              ? (event) => {
                                  setFocusedAccountId(row.id);
                                  event.target.select();
                                }
                              : undefined
                          }
                        />
                      )}
                    </PayrollCompactFormField>
                  </Fragment>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function isRequiredField(listKey: PayrollSetupListKey, row: PayrollSetupRow, fieldKey: string, defaultRequired?: boolean): boolean {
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
