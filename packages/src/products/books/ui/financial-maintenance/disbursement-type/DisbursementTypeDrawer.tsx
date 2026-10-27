"use client";

import {
  DisbursementTypeActionCopy,
  DisbursementTypeDrawerFormId,
  DisbursementTypeParentLabel,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/disbursement-type/DisbursementTypeConstants";
import { useDisbursementTypeFormPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementTypeFormPage";
import type { DisbursementTypeDrawerProps } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import { DisbursementTypeAccountingSetupTab } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeAccountingSetupTab";
import { DisbursementTypeFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeFields";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { getAccountLevelLabel } from "@gr8books/frontend/shared/utils/accounts.util";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

const DefaultDisbursementTypeDrawerPermissions = {
  canView: true,
  canCreate: true,
  canUpdate: true,
  canCancel: true,
  canExport: false,
  canImport: false,
};

export function DisbursementTypeDrawer({
  disbursementType,
  isOpen,
  kind = "disbursement",
  mode,
  permissions = DefaultDisbursementTypeDrawerPermissions,
  onClose,
  onSaved,
}: DisbursementTypeDrawerProps) {
  return (
    <DisbursementTypeDrawerPanel
      key={`${mode}-${disbursementType?.id ?? "new"}`}
      disbursementType={disbursementType}
      isOpen={isOpen}
      kind={kind}
      mode={mode}
      permissions={permissions}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function DisbursementTypeDrawerPanel({
  disbursementType,
  isOpen,
  kind = "disbursement",
  mode,
  permissions = DefaultDisbursementTypeDrawerPermissions,
  onClose,
  onSaved,
}: DisbursementTypeDrawerProps) {
  const page = useDisbursementTypeFormPage({
    existingDisbursementType: disbursementType,
    isOpen,
    kind,
    mode,
    onSaved: (savedRecord) => {
      onSaved?.(savedRecord);
      onClose();
    },
  });
  const copy = DisbursementTypeActionCopy[mode];
  const expenseParentOptions: AppAdvancedDropdownOption[] = page.expenseParentOptions.map((account) => ({
    value: account.id,
    name: account.accountTitle,
    label: account.accountCode,
    description: getAccountLevelLabel(account.accountLevel),
  }));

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
      eyebrow={DisbursementTypeParentLabel}
      formId={DisbursementTypeDrawerFormId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isSubmitting}
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      onCancel={handleCancel}
      onClose={handleClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      submitLabel={mode === "edit" ? "Update Disbursement Type" : "Save Disbursement Type"}
      title={copy.title}
    >
      <form id={DisbursementTypeDrawerFormId} onSubmit={page.handleSubmit} className="grid gap-5 px-6 py-5">
        <DisbursementTypeFields
          errors={page.errors}
          hideTypeField
          isReadonly={page.isReadonly}
          mode={mode}
          nameLabel="Expense/Disbursement Type Name"
          onInputChange={page.handleInputChange}
          values={page.values}
        />

        <hr className="border-darknavy/10" />

        <section className="grid gap-4">
          <DisbursementTypeAccountingSetupTab
            accountOptions={page.accountOptions}
            errors={page.errors}
            expenseParentOptions={expenseParentOptions}
            generatedAccounts={disbursementType?.generatedAccounts}
            isLoadingExpenseParentOptions={page.isLoadingExpenseParentOptions}
            isReadonly={page.isReadonly}
            mode={mode}
            selectedDisbursementType={disbursementType}
            onAccountSetupModeChange={page.handleAccountSetupModeChange}
            onExpenseAccountChange={page.handleExpenseAccountChange}
            onExpenseParentChange={page.handleExpenseParentChange}
            values={page.values}
          />
        </section>

        <hr className="border-darknavy/10" />

        <FormField label="Description" error={page.errors.description}>
          <AppLimitedTextarea
            name="description"
            value={page.values.description}
            readOnly={page.isReadonly}
            onChange={page.handleInputChange}
            counterMode="used"
          />
        </FormField>

        <hr className="border-darknavy/10" />

        <div className="grid gap-4 lg:grid-cols-2">
          <FormField label="Status" error={page.errors.status} required>
            <AppSwitch
              falseOption={MaintenanceInactiveStatusSwitchOption}
              value={page.values.status}
              readOnly={page.isReadonly || (mode === "edit" && !(permissions?.canCancel ?? true))}
              onChange={page.handleStatusChange}
              trueOption={MaintenanceActiveStatusSwitchOption}
            />
          </FormField>
        </div>
      </form>
    </ModuleDrawer>
  );
}
