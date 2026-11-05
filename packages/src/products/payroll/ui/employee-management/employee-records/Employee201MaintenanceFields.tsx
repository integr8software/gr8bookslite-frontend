import type { ReactNode } from "react";
import { FileSignature, ImageIcon } from "lucide-react";
import { getEmployee201ReferenceOptions } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201ReferenceData";
import { PayrollCompactFormField, PayrollFieldClassName } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";
import { TransactionDateInput } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import {
  Employee201DateFields,
  Employee201NumberFields,
  Employee201RequiredMasterFields,
  Employee201RequiredSectionFields,
  getEmployee201FieldOptions,
} from "@gr8books/frontend/products/payroll/constants/employee-management/employee-records/Employee201MaintenanceConstants";
import type {
  Employee201Field,
  Employee201SectionId,
} from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";
import type { PayrollSetupValues } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

export function Employee201MaintenanceFields({
  sectionId,
  fields,
  values,
  setup,
  beforeFields,
  errors = {},
  onChange,
  className,
}: {
  sectionId: Employee201SectionId | "master";
  fields: Employee201Field[];
  values: Record<string, string>;
  setup: PayrollSetupValues;
  beforeFields?: ReactNode;
  errors?: Record<string, string>;
  onChange: (key: string, value: string) => void;
  className?: string;
}) {
  return (
    <div className={joinClasses("transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5", className)}>
      {beforeFields}
      {fields
        .filter((field) => {
          if (sectionId === "lifecycle" && field.key === "type") return values.event === "Separation";
          if (sectionId === "contacts" && ["personToNotify", "relationship"].includes(field.key)) return values.kind === "Emergency";
          if (sectionId === "payments" && ["bank", "accountNumber", "accountName"].includes(field.key)) {
            return ["Bank Transfer", "ATM"].includes(values.paymentMode);
          }
          return true;
        })
        .map((field) => {
          const id = `employee-201-${sectionId}-${field.key}`;
          const referenceOptions = getEmployee201ReferenceOptions(setup, sectionId, field.key, values);
          const staticOptions = getEmployee201FieldOptions(sectionId, field.key);
          const options = referenceOptions ?? staticOptions?.map((value) => ({ value, label: value }));
          const currentValue = values[field.key] ?? "";
          const hasLegacyValue = Boolean(
            referenceOptions && currentValue && !referenceOptions.some((option) => option.value === currentValue),
          );
          const required =
            sectionId === "master"
              ? Employee201RequiredMasterFields.has(field.key)
              : Boolean(Employee201RequiredSectionFields[sectionId]?.includes(field.key)) ||
                (sectionId === "contacts" && values.kind === "Emergency" && ["personToNotify", "relationship"].includes(field.key)) ||
                (sectionId === "payments" &&
                  ["Bank Transfer", "ATM"].includes(values.paymentMode) &&
                  ["bank", "accountNumber", "accountName"].includes(field.key)) ||
                (sectionId === "lifecycle" && values.event === "Separation" && field.key === "type");
          const isFile = sectionId === "master" && ["picture", "signature"].includes(field.key);
          const helper = isFile
            ? `${field.key === "picture" ? "PNG, JPG, or WebP" : "PNG, JPG, WebP, or PDF"} (mock filename only)`
            : referenceOptions
              ? referenceOptions.length
                ? undefined
                : "Set up this reference first in Setup."
              : field.sensitive
                ? "Use fictitious data in preview."
                : undefined;

          return (
            <PayrollCompactFormField
              key={field.key}
              htmlFor={id}
              label={field.label}
              required={required}
              error={errors[field.key]}
              helper={helper}
            >
              {isFile ? (
                <div className="relative flex min-w-0 items-center">
                  <input
                    id={id}
                    type="file"
                    accept={field.key === "picture" ? "image/png,image/jpeg,image/webp" : "image/png,image/jpeg,image/webp,application/pdf"}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) onChange(field.key, `${file.name} (mock filename only)`);
                    }}
                    className="peer sr-only"
                  />
                  <label
                    htmlFor={id}
                    className="flex h-8 w-full cursor-pointer items-center overflow-hidden border border-darknavy/10 bg-white text-sm text-darknavy transition hover:border-skyblue/45 focus-within:ring-2 focus-within:ring-skyblue/20"
                  >
                    <span className="flex h-full w-9 shrink-0 items-center justify-center border-r border-darknavy/10 bg-offwhite text-darknavy/50">
                      {field.key === "picture" ? (
                        <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <FileSignature className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1 truncate px-2.5 text-xs text-darknavy/75">
                      {values[field.key] ? values[field.key] : `Choose ${field.label.toLowerCase()} file`}
                    </span>
                  </label>
                </div>
              ) : options ? (
                <select
                  id={id}
                  className={PayrollFieldClassName}
                  value={currentValue}
                  onChange={(event) => onChange(field.key, event.target.value)}
                >
                  <option value="">Select {field.label}</option>
                  {hasLegacyValue ? <option value={currentValue}>{currentValue} (existing mock value)</option> : null}
                  {options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : Employee201DateFields.has(field.key) ? (
                <TransactionDateInput
                  id={id}
                  label={field.label}
                  value={currentValue}
                  onChange={(val) => onChange(field.key, val)}
                  className={PayrollFieldClassName}
                />
              ) : (
                <input
                  id={id}
                  className={PayrollFieldClassName}
                  type={Employee201NumberFields.has(field.key) ? "number" : "text"}
                  inputMode={Employee201NumberFields.has(field.key) ? "decimal" : undefined}
                  min={Employee201NumberFields.has(field.key) ? 0 : undefined}
                  step={Employee201NumberFields.has(field.key) ? (field.key === "numberOfPaydays" ? 1 : "any") : undefined}
                  value={values[field.key] ?? ""}
                  onChange={(event) => onChange(field.key, event.target.value)}
                />
              )}
            </PayrollCompactFormField>
          );
        })}
    </div>
  );
}
