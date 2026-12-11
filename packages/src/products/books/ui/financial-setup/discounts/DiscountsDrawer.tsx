"use client";

import {
  DiscountsActionCopy,
  DiscountsDrawerFormId,
} from "@gr8books/frontend/products/books/constants/financial-setup/discounts/DiscountsConstants";
import { useDiscountsFormPage } from "@gr8books/frontend/products/books/hooks/financial-setup/discounts/useDiscountsFormPage";
import type { DiscountsDrawerProps } from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { DiscountsFields } from "@gr8books/frontend/products/books/ui/financial-setup/discounts/DiscountsFields";

export function DiscountsDrawer({ discount, isOpen, mode, onClose, onSaved, transactionType }: DiscountsDrawerProps) {
  return (
    <DiscountsDrawerPanel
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

function DiscountsDrawerPanel({ discount, isOpen, mode, onClose, onSaved, transactionType }: DiscountsDrawerProps) {
  const page = useDiscountsFormPage({ existingDiscount: discount, isOpen, mode, transactionType, onSaved: onSaved ?? onClose });
  const copy = DiscountsActionCopy[mode];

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
      formId={DiscountsDrawerFormId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isMutating}
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      onCancel={handleCancel}
      onClose={handleClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      title={copy.title}
    >
      <form id={DiscountsDrawerFormId} onSubmit={page.handleSubmit} className="px-6 py-5">
        <DiscountsFields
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
