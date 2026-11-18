"use client";

import { useRef } from "react";
import { useDisbursementTypeFormPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementTypeFormPage";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import { DisbursementTypeAccountingSetupTab } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeAccountingSetupTab";
import { DisbursementTypeFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeFields";
import { QuickAddDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/QuickAddDialog";
import { getAccountLevelLabel } from "@gr8books/frontend/shared/utils/accounts.util";

type DisbursementTypeQuickAddDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (record: DisbursementType) => void;
};

export function DisbursementTypeQuickAddDialog({ isOpen, onClose, onSaved }: DisbursementTypeQuickAddDialogProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const page = useDisbursementTypeFormPage({
    isOpen,
    kind: "disbursement",
    mode: "add",
    onSaved: (record) => {
      if (record) onSaved(record);
    },
  });

  function handleClose() {
    page.discardDraft();
    onClose();
  }

  return (
    <QuickAddDialog
      className="sm:max-w-3xl sm:p-6"
      isOpen={isOpen}
      isPending={page.isSubmitting}
      title="Add Disbursement Type"
      onClose={handleClose}
      onSave={() => formRef.current?.requestSubmit()}
    >
      <form ref={formRef} className="grid max-h-[65vh] gap-4 overflow-y-auto" onSubmit={page.handleSubmit}>
        <DisbursementTypeFields
          errors={page.errors}
          hideTypeField
          isReadonly={false}
          mode="add"
          onInputChange={page.handleInputChange}
          values={page.values}
        />
        <DisbursementTypeAccountingSetupTab
          accountOptions={page.accountOptions}
          errors={page.errors}
          expenseParentOptions={page.expenseParentOptions.map((account) => ({
            value: account.id,
            name: account.accountTitle,
            label: account.accountCode,
            description: getAccountLevelLabel(account.accountLevel),
          }))}
          isLoadingExpenseParentOptions={page.isLoadingExpenseParentOptions}
          isReadonly={false}
          mode="add"
          onAccountSetupModeChange={page.handleAccountSetupModeChange}
          onExpenseAccountChange={page.handleExpenseAccountChange}
          onExpenseParentChange={page.handleExpenseParentChange}
          values={page.values}
        />
      </form>
    </QuickAddDialog>
  );
}
