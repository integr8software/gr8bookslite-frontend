"use client";

import {
  ProjectMaintenanceActionCopy,
  ProjectMaintenanceDrawerFormId,
  ProjectMaintenanceTitle,
} from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectMaintenanceConstants";
import { useProjectMaintenanceFormPage } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenanceFormPage";
import type { ProjectMaintenanceDrawerProps } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import { ProjectMaintenanceFields } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceFields";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";

export function ProjectMaintenanceDrawer({ initialValues, isOpen, mode, onClose, onSaved, project }: ProjectMaintenanceDrawerProps) {
  const formKey = initialValues ? `${initialValues.projectName}-${initialValues.status}` : "new";

  return (
    <ProjectMaintenanceDrawerPanel
      key={`${mode}-${project?.id ?? formKey}`}
      initialValues={initialValues}
      isOpen={isOpen}
      mode={mode}
      onClose={onClose}
      onSaved={onSaved}
      project={project}
    />
  );
}

function ProjectMaintenanceDrawerPanel({ initialValues, isOpen, mode, onClose, onSaved, project }: ProjectMaintenanceDrawerProps) {
  const page = useProjectMaintenanceFormPage({
    existingProject: project,
    initialValues,
    isOpen,
    mode,
    onSaved: (savedProject) => {
      onSaved?.(savedProject);
      onClose();
    },
  });
  const copy = ProjectMaintenanceActionCopy[mode];

  function handleClose() {
    page.saveDraft();
    onClose();
  }

  function handleCancel() {
    page.discardDraft();
    onClose();
  }

  return (
    <ModuleDrawer
      className="books-compact-drawer"
      description={copy.description}
      eyebrow={ProjectMaintenanceTitle}
      formId={ProjectMaintenanceDrawerFormId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isSubmitting}
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      onCancel={handleCancel}
      onClose={handleClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      title={copy.title}
    >
      <form id={ProjectMaintenanceDrawerFormId} onSubmit={page.handleSubmit} className="px-6 py-5">
        {mode === "add" && page.templates.length > 0 ? (
          <FormField label="Use Template" className="mb-4">
            <AppAdvancedDropdown
              id="project-maintenance-template"
              options={page.templates.map((template) => ({ name: template.templateName, value: template.id }))}
              placeholder="Select a template (optional)"
              searchPlaceholder="Search Templates"
              value={page.selectedTemplateId}
              onChange={(value) => page.handleTemplateChange(String(value))}
            />
          </FormField>
        ) : null}
        <ProjectMaintenanceFields
          errors={page.errors}
          isReadonly={page.isReadonly}
          values={page.values}
          onInputChange={page.handleInputChange}
          onBudgetChange={page.handleBudgetChange}
          onStatusChange={page.handleStatusChange}
        />
      </form>
    </ModuleDrawer>
  );
}
