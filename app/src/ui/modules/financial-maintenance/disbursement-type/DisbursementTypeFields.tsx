"use client";

import { DisbursementTypeTypeOptions } from "@/app/src/constants/modules/financial-maintenance/disbursement-type/DisbursementTypeConstants";
import type { DisbursementTypeFieldsProps } from "@/app/src/types/modules/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { FormField } from "@/app/src/ui/shared/field-management/ModuleFormField";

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
          disabled={isReadonly}
          onChange={onInputChange}
          placeholder="Enter Expense/Disbursement Type Name"
        />
      </FormField>

      <FormField label="Description" error={errors.description}>
        <AppLimitedTextarea
          name="description"
          value={values.description}
          readOnly={isReadonly}
          onChange={onInputChange}
          counterMode="used"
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
