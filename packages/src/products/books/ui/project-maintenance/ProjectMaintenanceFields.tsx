import type { ProjectMaintenanceFieldsProps } from "@gr8books/frontend/products/books/types/project-maintenance/ProjectMaintenanceTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function ProjectMaintenanceFields({
  errors,
  isReadonly,
  values,
  onInputChange,
  onStatusChange,
}: ProjectMaintenanceFieldsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <FormField label="Project Code" error={errors.projectCode}>
        <input name="projectCode" value={values.projectCode} readOnly placeholder="Auto-generated" />
      </FormField>

      <FormField label="Project Name" error={errors.projectName} required>
        <input
          name="projectName"
          value={values.projectName}
          onChange={onInputChange}
          readOnly={isReadonly}
          placeholder="Enter Project Name..."
        />
      </FormField>

      <FormField label="Project Budget" error={errors.projectBudget} className="lg:col-span-2">
        <input
          name="projectBudget"
          type="number"
          min="0"
          step="0.01"
          value={values.projectBudget}
          onChange={onInputChange}
          readOnly={isReadonly}
          placeholder="0.00"
        />
      </FormField>

      <FormField label="Address" error={errors.address} className="lg:col-span-2">
        <AppLimitedTextarea
          name="address"
          maxLength={500}
          value={values.address}
          onChange={onInputChange}
          readOnly={isReadonly}
          showCounter={false}
          placeholder="Enter project address..."
          className={isReadonly ? "placeholder:italic" : undefined}
        />
      </FormField>

      <FormField label="Description" error={errors.description} className="lg:col-span-2">
        <AppLimitedTextarea
          name="description"
          maxLength={500}
          value={values.description}
          onChange={onInputChange}
          readOnly={isReadonly}
          showCounter={false}
          className={isReadonly ? "placeholder:italic" : undefined}
        />
      </FormField>

      <FormField label="Status" error={errors.status} required>
        <AppSwitch
          falseOption={MaintenanceInactiveStatusSwitchOption}
          value={values.status}
          onChange={onStatusChange}
          readOnly={isReadonly}
          trueOption={MaintenanceActiveStatusSwitchOption}
        />
      </FormField>
    </div>
  );
}
