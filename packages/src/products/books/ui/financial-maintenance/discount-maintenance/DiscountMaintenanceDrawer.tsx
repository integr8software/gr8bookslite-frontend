"use client";

import {
  DiscountMaintenanceActionCopy,
  DiscountMaintenanceDrawerFormId,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/discount-maintenance/DiscountMaintenanceConstants";
import { useDiscountMaintenanceFormPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/discount-maintenance/useDiscountMaintenanceFormPage";
import type { DiscountMaintenanceDrawerProps } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { DiscountMaintenanceFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/discount-maintenance/DiscountMaintenanceFields";

export function DiscountMaintenanceDrawer({ discount, isOpen, mode, onClose, onSaved, transactionType }: DiscountMaintenanceDrawerProps) {
  return (
    <DiscountMaintenanceDrawerPanel
      key={`${mode}-${discount?.id ?? "new"}`}
      discount={discount}
      isOpen={isOpen}
      mode={mode}
      onClose={onClose}
      onSaved={onSaved}
      transactionType={transactionType}
    />
  );
}

function DiscountMaintenanceDrawerPanel({ discount, isOpen, mode, onClose, onSaved, transactionType }: DiscountMaintenanceDrawerProps) {
  const page = useDiscountMaintenanceFormPage({ existingDiscount: discount, isOpen, mode, transactionType, onSaved: onSaved ?? onClose });
  const copy = DiscountMaintenanceActionCopy[mode];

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
      eyebrow="Accounting master data"
      formId={DiscountMaintenanceDrawerFormId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isMutating}
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      onCancel={handleCancel}
      onClose={handleClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      title={copy.title}
    >
      <form id={DiscountMaintenanceDrawerFormId} onSubmit={page.handleSubmit} className="px-6 py-5">
        <DiscountMaintenanceFields
          errors={page.errors}
          generatedAccount={page.generatedAccount}
          isReadonly={page.isReadonly}
          isTransactionTypeLocked={Boolean(transactionType)}
          values={page.values}
          onInputChange={page.handleInputChange}
          onStatusChange={page.handleStatusChange}
        />
      </form>
    </ModuleDrawer>
  );
}
