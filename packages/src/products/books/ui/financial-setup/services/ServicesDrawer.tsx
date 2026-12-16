"use client";

import {
  ServicesActionCopy,
  ServicesDrawerFormId,
  ServicesTitle,
} from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import { useServicesFormPage } from "@gr8books/frontend/products/books/hooks/financial-setup/services/useServicesFormPage";
import type {
  Services,
  ServicesDrawerProps,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import { ServicesAccountingSetupTab } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesAccountingSetupTab";
import { ServicesFields } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesFields";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function ServicesDrawer({ isOpen, mode, onClose, onSaved, service }: ServicesDrawerProps) {
  return (
    <ServicesDrawerPanel
      key={`${mode}-${service?.id ?? "new"}`}
      isOpen={isOpen}
      mode={mode}
      onClose={onClose}
      onSaved={onSaved}
      service={service}
    />
  );
}

function ServicesDrawerPanel({
  isOpen,
  mode,
  onClose,
  onSaved,
  service,
}: {
  isOpen: boolean;
  mode: ServicesDrawerProps["mode"];
  onClose: () => void;
  onSaved?: (service: Services) => void;
  service?: Services;
}) {
  const page = useServicesFormPage({
    existingService: service,
    isOpen,
    mode,
    onSaved: (savedService) => {
      if (onSaved) onSaved(savedService);
      else onClose();
    },
  });
  const copy = ServicesActionCopy[mode];

  function handleClose() {
    page.saveDraft();
    onClose();
  }

  function handleCancel() {
    page.discardDraft();
    onClose();
  }

  return (
    <>
      <ModuleDrawer className="books-compact-drawer"
        description={copy.description}
        eyebrow={ServicesTitle}
        formId={ServicesDrawerFormId}
        isOpen={isOpen}
        isReadonly={page.isReadonly}
        isSaving={page.isSubmitting}
        onBeforeSaveConfirm={page.validateBeforeSubmit}
        onCancel={handleCancel}
        onClose={handleClose}
        savingLabel={getModuleSavePendingLabel(mode)}
        title={copy.title}
      >
        <form id={ServicesDrawerFormId} onSubmit={page.handleSubmit} className="grid gap-2 px-6 py-5">
          <ServicesFields
            errors={page.errors}
            isReadonly={page.isReadonly}
            values={page.values}
            onInputChange={page.handleInputChange}
          />

          <hr className="my-1 border-darknavy/10" />

          <section className="grid gap-4">
            <ServicesAccountingSetupTab
              accountOptions={page.accountOptions}
              errors={page.errors}
              isReadonly={page.isReadonly}
              selectedService={service}
              values={page.values}
              onAccountChange={page.setAccount}
            />
          </section>

          <hr className="my-1 border-darknavy/10" />

          <FormField label="Description" error={page.errors.description}>
            <AppLimitedTextarea
              id="services-description"
              name="description"
              maxLength={500}
              value={page.values.description}
              onChange={page.handleInputChange}
              readOnly={page.isReadonly}
              counterMode="used"
            />
          </FormField>

          <div className="grid gap-4 lg:grid-cols-2">
            <FormField label="Status" error={page.errors.status} required>
              <AppSwitch
                falseOption={MaintenanceInactiveStatusSwitchOption}
                value={page.values.status}
                onChange={page.setStatus}
                readOnly={page.isReadonly}
                trueOption={MaintenanceActiveStatusSwitchOption}
              />
            </FormField>
          </div>
        </form>
      </ModuleDrawer>
    </>
  );
}
