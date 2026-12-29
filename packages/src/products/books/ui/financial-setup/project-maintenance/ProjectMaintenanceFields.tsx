import type { ProjectMaintenanceFieldsProps } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField, ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function ProjectMaintenanceFields({
  errors,
  isReadonly,
  values,
  onInputChange,
  onBudgetChange,
  onStatusChange,
}: ProjectMaintenanceFieldsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-4">
      <FormField label="Project Name" error={errors.projectName} required className="lg:col-span-3">
        <input
          name="projectName"
          value={values.projectName}
          onChange={onInputChange}
          readOnly={isReadonly}
          placeholder="Enter Project Name..."
        />
      </FormField>

      <FormField label="Project Code" error={errors.projectCode}>
        <input name="projectCode" value={values.projectCode} readOnly placeholder="Auto-generated" />
      </FormField>

      <FormField label="Project Budget" htmlFor="project-budget" error={errors.projectBudget} className="lg:col-span-4">
        <MoneyNumberField
          id="project-budget"
          name="projectBudget"
          min="0"
          showZero
          className={`${ModuleInputDefaultClassName} text-right tabular-nums`}
          value={values.projectBudget}
          onValueChange={onBudgetChange}
          readOnly={isReadonly}
          placeholder="0.00"
        />
      </FormField>

      <FormField label="Address" error={errors.address} className="lg:col-span-4">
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

      <FormField label="Project Manager" error={errors.projectManager} className="lg:col-span-4">
        <input
          name="projectManager"
          maxLength={150}
          value={values.projectManager}
          onChange={onInputChange}
          readOnly={isReadonly}
          placeholder="Enter Project Manager..."
        />
      </FormField>

      <FormField label="Description" error={errors.description} className="lg:col-span-4">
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

      <FormField label="Status" error={errors.status} required className="lg:col-span-2">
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
