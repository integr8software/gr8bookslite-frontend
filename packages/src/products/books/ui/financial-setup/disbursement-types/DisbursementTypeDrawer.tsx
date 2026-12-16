"use client";

import {
  DisbursementTypeActionCopy,
  DisbursementTypeDrawerFormId,
  DisbursementTypeParentLabel,
} from "@gr8books/frontend/products/books/constants/financial-setup/disbursement-types/DisbursementTypeConstants";
import { useDisbursementTypeFormPage } from "@gr8books/frontend/products/books/hooks/financial-setup/disbursement-types/useDisbursementTypeFormPage";
import type { DisbursementTypeDrawerProps } from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeTypes";
import { DisbursementTypeAccountingSetupTab } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeAccountingSetupTab";
import { DisbursementTypeFields } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeFields";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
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
      eyebrow={DisbursementTypeParentLabel}
      formId={DisbursementTypeDrawerFormId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isSubmitting}
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      onCancel={handleCancel}
      onClose={handleClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      title={copy.title}
    >
      <form id={DisbursementTypeDrawerFormId} onSubmit={page.handleSubmit} className="grid gap-2 px-6 py-5">
        <DisbursementTypeFields
          errors={page.errors}
          hideTypeField
          isReadonly={page.isReadonly}
          mode={mode}
          nameLabel="Expense/Disbursement Type Name"
          onInputChange={page.handleInputChange}
          values={page.values}
        />

        <hr className="my-1 border-darknavy/10" />

        <section className="grid gap-4">
          <DisbursementTypeAccountingSetupTab
            accountOptions={page.accountOptions}
            errors={page.errors}
            generatedAccounts={disbursementType?.generatedAccounts}
            isReadonly={page.isReadonly}
            mode={mode}
            selectedDisbursementType={disbursementType}
            onExpenseAccountChange={page.handleExpenseAccountChange}
            values={page.values}
          />
        </section>

        <hr className="my-1 border-darknavy/10" />

        <FormField label="Description" error={page.errors.description}>
          <AppLimitedTextarea
            name="description"
            value={page.values.description}
            readOnly={page.isReadonly}
            onChange={page.handleInputChange}
            counterMode="used"
          />
        </FormField>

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
