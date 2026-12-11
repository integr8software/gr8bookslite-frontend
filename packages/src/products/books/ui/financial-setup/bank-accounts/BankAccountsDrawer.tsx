"use client";

import {
  BankAccountsActionCopy,
  BankAccountsDrawerFormId,
  BankAccountsTitle,
} from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { useBankAccountsFormPage } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccountsFormPage";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import type {
  BankAccounts,
  BankAccountsDrawerProps,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { BankAccountsFields } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsFields";

export function BankAccountsDrawer({ bank, isOpen, mode, onClose, onSaved }: BankAccountsDrawerProps) {
  return <BankAccountsDrawerPanel key={`${mode}-${bank?.id ?? "new"}`} bank={bank} isOpen={isOpen} mode={mode} onClose={onClose} onSaved={onSaved} />;
}

function BankAccountsDrawerPanel({
  bank,
  isOpen,
  mode,
  onClose,
  onSaved,
}: {
  bank?: BankAccounts;
  isOpen: boolean;
  mode: BankAccountsDrawerProps["mode"];
  onClose: () => void;
  onSaved?: (bank: BankAccounts) => void;
}) {
  const page = useBankAccountsFormPage({
    existingBank: bank,
    isOpen,
    mode,
    onSaved: (savedBank) => {
      onSaved?.(savedBank);
      onClose();
    },
  });
  const { currencyOptions } = useTransactionCurrency();
  const copy = BankAccountsActionCopy[mode];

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
      eyebrow={BankAccountsTitle}
      formId={BankAccountsDrawerFormId}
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
      <form id={BankAccountsDrawerFormId} onSubmit={page.handleSubmit} className="px-6 py-5">
        <BankAccountsFields
          accountOptions={page.accountOptions}
          currencyOptions={currencyOptions}
          errors={page.errors}
          isAccountOptionsLoading={page.isAccountOptionsLoading}
          isReadonly={page.isReadonly}
          values={page.values}
          onAccountChange={page.handleAccountChange}
          isBaseCurrency={page.isBaseCurrency}
          isExchangeRateLoading={page.isExchangeRateLoading}
          onCurrencyChange={(value) => void page.handleCurrencyChange(value)}
          onExchangeRateChange={(value) => page.handleFieldChange("currencyExchangeRate", value)}
          onDefaultChange={(value) => page.handleFieldChange("isDefault", value)}
          onInputChange={page.handleInputChange}
          onTextFieldChange={page.handleFieldChange}
          onStatusChange={(value) => page.handleFieldChange("status", value)}
        />
      </form>
    </ModuleDrawer>
  );
}
