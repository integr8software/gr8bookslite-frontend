"use client";

import {
  BankMasterfileActionCopy,
  BankMasterfileDrawerFormId,
  BankMasterfileTitle,
} from "@/app/src/products/accounting/constants/financial-maintenance/bank-masterfile/BankMasterfileConstants";
import { createBankCurrencyOptions } from "@/app/src/products/accounting/data/financial-maintenance/bank-masterfile/BankMasterfileData";
import { useBankMasterfileFormPage } from "@/app/src/products/accounting/hooks/financial-maintenance/bank-masterfile/useBankMasterfileFormPage";
import { useMultiCurrencySetupStore } from "@/app/src/products/accounting/hooks/system-administration/multi-currency-setup/useMultiCurrencySetup";
import type {
  BankMasterfile,
  BankMasterfileDrawerProps,
} from "@/app/src/products/accounting/types/financial-maintenance/bank-masterfile/BankMasterfileTypes";
import { ModuleDrawer, getModuleSavePendingLabel } from "@/app/src/shared/ui/modules/dialogs/ModuleDrawer";
import { BankMasterfileFields } from "@/app/src/products/accounting/ui/financial-maintenance/bank-masterfile/BankMasterfileFields";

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
  const currencySetupRecords = useMultiCurrencySetupStore((state) => state.records);
  const copy = BankMasterfileActionCopy[mode];
  const accountCode = mode === "add" ? page.nextAccountCode : (bank?.accountCode ?? "");
  const currencyOptions = createBankCurrencyOptions(currencySetupRecords);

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
          onStatusChange={(value) => page.handleFieldChange("status", value)}
        />
      </form>
    </ModuleDrawer>
  );
}
