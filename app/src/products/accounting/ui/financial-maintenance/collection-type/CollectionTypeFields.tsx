"use client";

import { CollectionTypeTypeOptions } from "@/app/src/products/accounting/constants/financial-maintenance/collection-type/CollectionTypeConstants";
import type { CollectionTypeFieldsProps } from "@/app/src/products/accounting/types/financial-maintenance/collection-type/CollectionTypeTypes";
import { FormField } from "@/app/src/shared/ui/form-controls/field-management/ModuleFormField";

export function CollectionTypeFields({
  errors,
  hideTypeField = false,
  isReadonly,
  nameLabel = "Collection Type Name",
  mode,
  onInputChange,
  values,
}: CollectionTypeFieldsProps) {
  return (
    <div className="grid gap-5">
      <FormField label={nameLabel} error={errors.collectionTypeName} required>
        <input
          name="collectionTypeName"
          value={values.collectionTypeName}
          readOnly={isReadonly}
          onChange={onInputChange}
          placeholder="Enter collection type name"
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
            {CollectionTypeTypeOptions.map((option) => (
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
