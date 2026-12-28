"use client";

import {
  ProjectTemplateActionCopy,
  ProjectTemplateDrawerFormId,
} from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectTemplateConstants";
import { useProjectTemplateForm } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectTemplateForm";
import type { ProjectTemplate } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField, ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function ProjectTemplateDrawer({
  existing,
  isOpen,
  onClose,
  template,
}: {
  existing: ProjectTemplate[];
  isOpen: boolean;
  onClose: () => void;
  template?: ProjectTemplate;
}) {
  const mode = template ? "edit" : "add";
  const form = useProjectTemplateForm({ existing, isOpen, onSaved: onClose, template });

  return (
    <ModuleDrawer
      className="books-compact-drawer"
      description={ProjectTemplateActionCopy[mode].description}
      eyebrow="Projects"
      formId={ProjectTemplateDrawerFormId}
      isOpen={isOpen}
      isSaving={form.isSaving}
      onBeforeSaveConfirm={form.validateBeforeSubmit}
      onCancel={() => {
        form.discardDraft();
        onClose();
      }}
      onClose={() => {
        form.saveDraft();
        onClose();
      }}
      savingLabel={getModuleSavePendingLabel(mode)}
      title={ProjectTemplateActionCopy[mode].title}
    >
      <form id={ProjectTemplateDrawerFormId} onSubmit={(event) => void form.handleSubmit(event)} className="grid gap-4 px-6 py-5">
        <FormField label="Template Name" error={form.errors.templateName} required>
          <input name="templateName" value={form.values.templateName} onChange={form.handleInputChange} placeholder="Enter Template Name..." />
        </FormField>
        <p className="text-xs text-darknavy/65">
          The fields below are optional defaults. They are copied to a new project when this template is selected.
        </p>
        <FormField label="Project Name" error={form.errors.projectName}>
          <input name="projectName" value={form.values.projectName} onChange={form.handleInputChange} placeholder="Enter Default Project Name..." />
        </FormField>
        <FormField label="Project Budget" htmlFor="project-template-budget" error={form.errors.projectBudget}>
          <MoneyNumberField
            id="project-template-budget"
            name="projectBudget"
            min="0"
            showZero
            className={`${ModuleInputDefaultClassName} text-right tabular-nums`}
            value={form.values.projectBudget}
            onValueChange={form.handleBudgetChange}
            placeholder="0.00"
          />
        </FormField>
        <FormField label="Address" error={form.errors.address}>
          <AppLimitedTextarea
            name="address"
            maxLength={500}
            value={form.values.address}
            onChange={form.handleInputChange}
            showCounter={false}
            placeholder="Enter default address..."
          />
        </FormField>
        <FormField label="Description" error={form.errors.description}>
          <AppLimitedTextarea
            name="description"
            maxLength={500}
            value={form.values.description}
            onChange={form.handleInputChange}
            showCounter={false}
          />
        </FormField>
        <FormField label="Project Status" error={form.errors.status} required>
          <AppSwitch
            falseOption={MaintenanceInactiveStatusSwitchOption}
            value={form.values.status}
            onChange={form.handleStatusChange}
            trueOption={MaintenanceActiveStatusSwitchOption}
          />
        </FormField>
      </form>
    </ModuleDrawer>
  );
}
