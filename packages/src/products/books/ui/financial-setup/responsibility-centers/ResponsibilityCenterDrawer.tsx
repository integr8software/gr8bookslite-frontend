"use client";

import {
  ResponsibilityCenterActionCopy,
  ResponsibilityCenterDrawerFormId,
  ResponsibilityCenterTitle,
} from "@gr8books/frontend/products/books/constants/financial-setup/responsibility-centers/ResponsibilityCenterConstants";
import { useResponsibilityCenterFormPage } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenterFormPage";
import type { ResponsibilityCenterDrawerProps } from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import { ResponsibilityCenterFields } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterFields";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";

export function ResponsibilityCenterDrawer(props: ResponsibilityCenterDrawerProps) {
  return (
    <ResponsibilityCenterDrawerPanel
      key={`${props.mode}-${props.center?.id ?? "new"}-${props.initialValues?.classificationId ?? ""}-${props.initialValues?.typeId ?? ""}`}
      {...props}
    />
  );
}

function ResponsibilityCenterDrawerPanel({ center, initialValues, isOpen, mode, onClose, onSaved }: ResponsibilityCenterDrawerProps) {
  const page = useResponsibilityCenterFormPage({
    center,
    initialValues,
    isOpen,
    mode,
    onSaved: (savedCenter) => {
      onSaved?.(savedCenter);
      onClose();
    },
  });
  const copy = ResponsibilityCenterActionCopy[mode];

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
      eyebrow={ResponsibilityCenterTitle}
      formId={ResponsibilityCenterDrawerFormId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isSubmitting}
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      saveConfirmDescription={page.inactiveParentWarning ?? undefined}
      onCancel={handleCancel}
      onClose={handleClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      submitLabel={mode === "edit" ? "Update Responsibility Center" : "Save Responsibility Center"}
      title={copy.title}
    >
      <form id={ResponsibilityCenterDrawerFormId} onSubmit={page.handleSubmit} className="px-6 py-5">
        <ResponsibilityCenterFields
          classifications={page.classifications}
          codePlaceholder={page.codePlaceholder}
          errors={page.errors}
          isReadonly={page.isReadonly}
          nameLabel={page.nameLabel}
          onFieldChange={page.handleFieldChange}
          onInputChange={page.handleInputChange}
          parentOptions={page.parentOptions}
          typeOptions={page.typeOptions}
          values={page.values}
        />
      </form>
    </ModuleDrawer>
  );
}
