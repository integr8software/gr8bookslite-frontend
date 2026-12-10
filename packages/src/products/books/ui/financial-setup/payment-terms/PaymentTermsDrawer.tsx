"use client";

import { PaymentTermsActionCopy, PaymentTermsDrawerFormId, PaymentTermsTitle } from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";
import { usePaymentTermsFormPage } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/usePaymentTermsFormPage";
import type { PaymentTermsDrawerProps } from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { PaymentTermsFields } from "@gr8books/frontend/products/books/ui/financial-setup/payment-terms/PaymentTermsFields";

export function PaymentTermsDrawer({ initialValues, isOpen, mode, onClose, onSaved, term }: PaymentTermsDrawerProps) {
  const formKey = initialValues ? `${initialValues.name}-${initialValues.datemode}-${initialValues.period}-${initialValues.status}` : "new";

  return (
    <PaymentTermsDrawerPanel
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

function PaymentTermsDrawerPanel({ initialValues, isOpen, mode, onClose, onSaved, term }: PaymentTermsDrawerProps) {
  const page = usePaymentTermsFormPage({
    existingTerm: term,
    initialValues,
    isOpen,
    mode,
    onSaved: (savedTerm) => {
      onSaved?.(savedTerm);
      onClose();
    },
  });
  const copy = PaymentTermsActionCopy[mode];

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
      eyebrow={PaymentTermsTitle}
      formId={PaymentTermsDrawerFormId}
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
      <form id={PaymentTermsDrawerFormId} onSubmit={page.handleSubmit} className="px-6 py-5">
        <PaymentTermsFields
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
