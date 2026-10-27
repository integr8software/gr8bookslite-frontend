"use client";

import {
  CollectionTypeActionCopy,
  CollectionTypeDrawerFormId,
  CollectionTypeParentLabel,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/collection-type/CollectionTypeConstants";
import { useCollectionTypeFormPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionTypeFormPage";
import type { CollectionTypeDrawerProps } from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";
import { CollectionTypeAccountingSetupTab } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeAccountingSetupTab";
import { CollectionTypeFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeFields";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

const DefaultCollectionTypeDrawerPermissions = {
  canView: true,
  canCreate: true,
  canUpdate: true,
  canCancel: true,
  canExport: false,
  canImport: false,
};

export function CollectionTypeDrawer({
  collectionType,
  isOpen,
  kind = "collection",
  mode,
  permissions = DefaultCollectionTypeDrawerPermissions,
  onClose,
  onSaved,
}: CollectionTypeDrawerProps) {
  return (
    <CollectionTypeDrawerPanel
      key={`${mode}-${collectionType?.id ?? "new"}`}
      collectionType={collectionType}
      isOpen={isOpen}
      kind={kind}
      mode={mode}
      permissions={permissions}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function CollectionTypeDrawerPanel({
  collectionType,
  isOpen,
  kind = "collection",
  mode,
  permissions = DefaultCollectionTypeDrawerPermissions,
  onClose,
  onSaved,
}: CollectionTypeDrawerProps) {
  const page = useCollectionTypeFormPage({
    existingCollectionType: collectionType,
    isOpen,
    kind,
    mode,
    onSaved: (savedRecord) => {
      onSaved?.(savedRecord);
      onClose();
    },
  });
  const copy = CollectionTypeActionCopy[mode];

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
      eyebrow={CollectionTypeParentLabel}
      formId={CollectionTypeDrawerFormId}
      isOpen={isOpen}
      isReadonly={page.isReadonly}
      isSaving={page.isSubmitting}
      onBeforeSaveConfirm={page.validateBeforeSubmit}
      onCancel={handleCancel}
      onClose={handleClose}
      savingLabel={getModuleSavePendingLabel(mode)}
      submitLabel={mode === "edit" ? "Update Collection Type" : "Save Collection Type"}
      title={copy.title}
    >
      <form id={CollectionTypeDrawerFormId} onSubmit={page.handleSubmit} className="grid gap-5 px-6 py-5">
        <CollectionTypeFields
          errors={page.errors}
          hideTypeField
          isReadonly={page.isReadonly}
          mode={mode}
          nameLabel="Collection Type Name"
          onInputChange={page.handleInputChange}
          values={page.values}
        />

        <hr className="border-darknavy/10" />

        <section className="grid gap-4">
          <CollectionTypeAccountingSetupTab
            accountOptions={page.accountOptions}
            errors={page.errors}
            generatedAccounts={collectionType?.generatedAccounts}
            isReadonly={page.isReadonly}
            mode={mode}
            selectedCollectionType={collectionType}
            onAccountSetupModeChange={page.handleAccountSetupModeChange}
            onRevenueAccountChange={page.handleRevenueAccountChange}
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
