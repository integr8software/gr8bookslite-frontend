"use client";

import { CollectionTypeTypeOptions } from "@/app/src/constants/modules/financial-maintenance/collection-type/CollectionTypeConstants";
import type { CollectionTypeFieldsProps } from "@/app/src/types/modules/financial-maintenance/collection-type/CollectionTypeTypes";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { FormField } from "@/app/src/ui/shared/field-management/ModuleFormField";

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
          disabled={isReadonly}
          onChange={onInputChange}
          placeholder="Enter collection type name"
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
