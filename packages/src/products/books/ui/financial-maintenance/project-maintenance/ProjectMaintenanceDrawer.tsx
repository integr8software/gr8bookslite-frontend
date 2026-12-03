"use client";

import {
  ProjectMaintenanceActionCopy,
  ProjectMaintenanceDrawerFormId,
  ProjectMaintenanceTitle,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/project-maintenance/ProjectMaintenanceConstants";
import { useProjectMaintenanceFormPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenanceFormPage";
import type { ProjectMaintenanceDrawerProps } from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";
import { ProjectMaintenanceFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceFields";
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
      submitLabel={mode === "edit" ? "Update Project" : "Save Project"}
      title={copy.title}
    >
      <form id={ProjectMaintenanceDrawerFormId} onSubmit={page.handleSubmit} className="px-6 py-5">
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
