"use client";

import { TermsMaintenanceActionCopy, TermsMaintenanceDrawerFormId, TermsMaintenanceTitle } from "@gr8books/frontend/products/books/constants/financial-maintenance/terms-maintenance/TermsMaintenanceConstants";
import { useTermsMaintenanceFormPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermsMaintenanceFormPage";
import type { TermsMaintenanceDrawerProps } from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { TermsMaintenanceFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/terms-maintenance/TermsMaintenanceFields";

export function TermsMaintenanceDrawer({ initialValues, isOpen, mode, onClose, onSaved, term }: TermsMaintenanceDrawerProps) {
  const formKey = initialValues ? `${initialValues.name}-${initialValues.datemode}-${initialValues.period}-${initialValues.status}` : "new";

  return (
    <TermsMaintenanceDrawerPanel
      key={`${mode}-${term?.id ?? formKey}`}
      initialValues={initialValues}
      isOpen={isOpen}
      mode={mode}
      onClose={onClose}
      onSaved={onSaved}
      term={term}
    />
  );
}

function TermsMaintenanceDrawerPanel({ initialValues, isOpen, mode, onClose, onSaved, term }: TermsMaintenanceDrawerProps) {
  const page = useTermsMaintenanceFormPage({
    existingTerm: term,
    initialValues,
    isOpen,
    mode,
    onSaved: (savedTerm) => {
      onSaved?.(savedTerm);
      onClose();
    },
  });
  const copy = TermsMaintenanceActionCopy[mode];

  function handleClose() {
    page.saveDraft();
    onClose();
  }

  function handleCancel() {
    page.discardDraft();
    onClose();
  }

  return (
    <ModuleDrawer className="books-compact-drawer"
      description={copy.description}
      eyebrow={TermsMaintenanceTitle}
      formId={TermsMaintenanceDrawerFormId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isSubmitting}
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      onCancel={handleCancel}
      onClose={handleClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      submitLabel={mode === "edit" ? "Update Term" : "Save Term"}
      title={copy.title}
    >
      <form id={TermsMaintenanceDrawerFormId} onSubmit={page.handleSubmit} className="px-6 py-5">
        <TermsMaintenanceFields
          errors={page.errors}
          isReadonly={page.isReadonly}
          values={page.values}
          onInputChange={page.handleInputChange}
          onStatusChange={page.handleStatusChange}
        />
      </form>
    </ModuleDrawer>
  );
}
