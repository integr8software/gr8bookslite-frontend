"use client";

import { DisbursementTypeTypeOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/disbursement-type/DisbursementTypeConstants";
import type { DisbursementTypeFieldsProps } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export function DisbursementTypeFields({
  errors,
  hideTypeField = false,
  isReadonly,
  nameLabel = "Expense/Disbursement Type Name",
  mode,
  onInputChange,
  values,
}: DisbursementTypeFieldsProps) {
  return (
    <div className="grid gap-5">
      <FormField label={nameLabel} error={errors.disbursementTypeName} required>
        <input
          name="disbursementTypeName"
          value={values.disbursementTypeName}
          readOnly={isReadonly}
          onChange={onInputChange}
          placeholder="Enter Expense/Disbursement Type Name"
        />
      </FormField>

      {hideTypeField ? null : (
        <FormField label="Type" error={errors.type} required>
          <select
            name="type"
            value={values.type}
            disabled={isReadonly || mode === "edit"}
            onChange={onInputChange}
          >
            {DisbursementTypeTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
      )}
    </div>
  );
}
