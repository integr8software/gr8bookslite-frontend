"use client";

import {
  BankMasterfileActionCopy,
  BankMasterfileDrawerFormId,
  BankMasterfileTitle,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/bank-masterfile/BankMasterfileConstants";
import { useBankMasterfileFormPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfileFormPage";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import type {
  BankMasterfile,
  BankMasterfileDrawerProps,
} from "@gr8books/frontend/products/books/types/financial-maintenance/bank-masterfile/BankMasterfileTypes";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { BankMasterfileFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileFields";

export function BankMasterfileDrawer({ bank, isOpen, mode, onClose, onSaved }: BankMasterfileDrawerProps) {
  return <BankMasterfileDrawerPanel key={`${mode}-${bank?.id ?? "new"}`} bank={bank} isOpen={isOpen} mode={mode} onClose={onClose} onSaved={onSaved} />;
}

function BankMasterfileDrawerPanel({
  bank,
  isOpen,
  mode,
  onClose,
  onSaved,
}: {
  bank?: BankMasterfile;
  isOpen: boolean;
  mode: BankMasterfileDrawerProps["mode"];
  onClose: () => void;
  onSaved?: (bank: BankMasterfile) => void;
}) {
  const page = useBankMasterfileFormPage({
    existingBank: bank,
    isOpen,
    mode,
    onSaved: (savedBank) => {
      onSaved?.(savedBank);
      onClose();
    },
  });
  const { currencyOptions } = useTransactionCurrency();
  const copy = BankMasterfileActionCopy[mode];
  const accountCode = mode === "add" ? page.nextAccountCode : (bank?.accountCode ?? "");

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
      eyebrow={BankMasterfileTitle}
      formId={BankMasterfileDrawerFormId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isSubmitting}
      maxWidthClassName="max-w-4xl"
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      onCancel={handleCancel}
      onClose={handleClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      submitLabel={mode === "edit" ? "Update Bank" : "Save Bank"}
      title={copy.title}
    >
      <form id={BankMasterfileDrawerFormId} onSubmit={page.handleSubmit} className="px-6 py-5">
        <BankMasterfileFields
          accountCode={accountCode}
          currencyOptions={currencyOptions}
          errors={page.errors}
          isAccountCodeLoading={page.isNextAccountCodeLoading}
          isReadonly={page.isReadonly}
          mode={mode}
          values={page.values}
          onCurrencyChange={(value) => page.handleFieldChange("currencyCode", value)}
          onDefaultChange={(value) => page.handleFieldChange("isDefault", value)}
          onInputChange={page.handleInputChange}
          onTextFieldChange={page.handleFieldChange}
          onStatusChange={(value) => page.handleFieldChange("status", value)}
        />
      </form>
    </ModuleDrawer>
  );
}
