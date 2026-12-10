"use client";

import type { ResponsibilityCenterFieldsProps } from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function ResponsibilityCenterFields({
  classifications,
  codePlaceholder,
  errors,
  isReadonly,
  nameLabel,
  onFieldChange,
  onInputChange,
  parentOptions,
  typeOptions,
  values,
}: ResponsibilityCenterFieldsProps) {
  const parentDropdownOptions: AppAdvancedDropdownOption[] = parentOptions.map((center) => ({
    description: center.status === "Inactive" ? `${center.financialType} | Inactive` : center.financialType,
    name: center.name,
    value: center.id,
  }));
  const classificationDropdownOptions: AppAdvancedDropdownOption[] = classifications.map((classification) => ({
    description: classification.code,
    name: classification.name,
    value: classification.id,
  }));
  const typeDropdownOptions: AppAdvancedDropdownOption[] = typeOptions.map((type) => ({
    description: type.description ?? undefined,
    name: type.name,
    value: type.id,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <FormField label="Classification" error={errors.classificationId} required>
        <AppAdvancedDropdown
          name="classificationId"
          options={classificationDropdownOptions}
          placeholder="Select classification"
          readOnly={isReadonly}
          value={values.classificationId}
          onChange={(value) => onFieldChange("classificationId", String(value))}
        />
      </FormField>

      <FormField label="Type" error={errors.typeId} required>
        <AppAdvancedDropdown
          name="typeId"
          disabled={!values.classificationId}
          options={typeDropdownOptions}
          placeholder="Select type"
          readOnly={isReadonly}
          value={values.typeId}
          onChange={(value) => onFieldChange("typeId", String(value))}
        />
      </FormField>

      <FormField label={nameLabel} error={errors.name} required>
        <input
          name="name"
          value={values.name}
          onChange={onInputChange}
          readOnly={isReadonly || !values.classificationId}
          placeholder={values.classificationId ? "Sales Department" : "Select classification first"}
        />
      </FormField>

      <FormField label="Code" error={errors.code}>
        <input
          name="code"
          value={values.code}
          onChange={onInputChange}
          readOnly={isReadonly || !values.typeId}
          placeholder={codePlaceholder}
        />
      </FormField>

      <FormField label="Parent Responsibility Center" error={errors.parentId}>
        <AppAdvancedDropdown
          options={parentDropdownOptions}
          placeholder="No parent center"
          readOnly={isReadonly}
          searchPlaceholder="Search parent center"
          showSelectionIndicator={false}
          showSelectedDetails
          value={values.parentId}
          onChange={(value) => onFieldChange("parentId", String(value))}
        />
      </FormField>

      <FormField label="Manager" error={errors.manager}>
        <input
          name="manager"
          value={values.manager}
          onChange={onInputChange}
          readOnly={isReadonly}
          placeholder="Maria Santos"
        />
      </FormField>

      <FormField label="Description" error={errors.description} className="lg:col-span-2">
        <AppLimitedTextarea
          name="description"
          value={values.description}
          onChange={onInputChange}
          readOnly={isReadonly}
          showCounter={false}
        />
      </FormField>

      <FormField label="Status" required>
        <AppSwitch
          falseOption={MaintenanceInactiveStatusSwitchOption}
          value={values.status}
          onChange={(status) => onFieldChange("status", status)}
          readOnly={isReadonly}
          trueOption={MaintenanceActiveStatusSwitchOption}
        />
      </FormField>
    </div>
  );
}
