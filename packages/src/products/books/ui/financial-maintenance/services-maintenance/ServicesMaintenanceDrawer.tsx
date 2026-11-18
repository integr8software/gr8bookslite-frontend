"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ServicesMaintenanceActionCopy,
  ServicesMaintenanceDrawerFormId,
  ServicesMaintenanceTitle,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/services-maintenance/ServicesMaintenanceConstants";
import { useServicesMaintenanceFormPage } from "@gr8books/frontend/products/books/hooks/financial-maintenance/services-maintenance/useServicesMaintenanceFormPage";
import type {
  AccountLevel,
  ChartAccount,
} from "@gr8books/frontend/products/books/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";
import type {
  ServicesMaintenance,
  ServicesMaintenanceDrawerProps,
} from "@gr8books/frontend/products/books/types/financial-maintenance/services-maintenance/ServicesMaintenanceTypes";
import { ChartAccountQuickAddDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartAccountQuickAddDialog";
import { ServicesMaintenanceAccountingSetupTab } from "@gr8books/frontend/products/books/ui/financial-maintenance/services-maintenance/ServicesMaintenanceAccountingSetupTab";
import { ServicesMaintenanceFields } from "@gr8books/frontend/products/books/ui/financial-maintenance/services-maintenance/ServicesMaintenanceFields";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleDrawer, getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { getAccountLevelLabel } from "@gr8books/frontend/shared/utils/accounts.util";
import { MaintenanceActiveStatusSwitchOption, MaintenanceInactiveStatusSwitchOption } from "@gr8books/frontend/shared/utils/status.util";

export function ServicesMaintenanceDrawer({ isOpen, mode, onClose, onSaved, service }: ServicesMaintenanceDrawerProps) {
  return (
    <ServicesMaintenanceDrawerPanel
      key={`${mode}-${service?.id ?? "new"}`}
      isOpen={isOpen}
      mode={mode}
      onClose={onClose}
      onSaved={onSaved}
      service={service}
    />
  );
}

type ServicesMaintenanceExpenseSubAccountDialogState = {
  accountLevel: AccountLevel;
  parentAccount: ChartAccount;
} | null;

function ServicesMaintenanceDrawerPanel({
  isOpen,
  mode,
  onClose,
  onSaved,
  service,
}: {
  isOpen: boolean;
  mode: ServicesMaintenanceDrawerProps["mode"];
  onClose: () => void;
  onSaved?: (service: ServicesMaintenance) => void;
  service?: ServicesMaintenance;
}) {
  const [isAccountTitleDialogOpen, setIsAccountTitleDialogOpen] = useState(false);
  const [expenseSubAccountDialog, setExpenseSubAccountDialog] = useState<ServicesMaintenanceExpenseSubAccountDialogState>(null);
  const page = useServicesMaintenanceFormPage({
    existingService: service,
    isOpen,
    mode,
    onSaved: (savedService) => {
      if (onSaved) onSaved(savedService);
      else onClose();
    },
  });
  const copy = ServicesMaintenanceActionCopy[mode];
  const serviceRevenueParentAccount = createServiceRevenueParentAccount(page.nextAccountCode);

  const expenseParentOptions: AppAdvancedDropdownOption[] = page.expenseParentOptions.map((account) => ({
    value: account.id,
    name: account.accountTitle,
    label: account.accountCode,
    description: getAccountLevelLabel(account.accountLevel),
  }));
  const selectedExpenseParentId = page.values.expenseParentCoaId || page.expenseParentOptions[0]?.id || "";
  const selectedExpenseParentAccount = useMemo(
    () => page.expenseParentOptions.find((account) => account.id === selectedExpenseParentId) ?? null,
    [page.expenseParentOptions, selectedExpenseParentId],
  );
  const nextExpenseSubAccountLevel = getExpenseSubAccountLevel(selectedExpenseParentAccount?.accountLevel);
  const canAddExpenseTypeSubAccount =
    !page.isReadonly &&
    page.permissions.canCreate &&
    page.values.serviceType === "Purchase of Service" &&
    page.values.accountSetupMode === "Auto" &&
    Boolean(selectedExpenseParentAccount && nextExpenseSubAccountLevel);

  function openAccountTitleDialog() {
    if (!serviceRevenueParentAccount) {
      toast.error("Could not find the Service Revenues parent account.");
      return;
    }

    setIsAccountTitleDialogOpen(true);
  }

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
        eyebrow={ServicesMaintenanceTitle}
        formId={ServicesMaintenanceDrawerFormId}
        isOpen={isOpen}
        isReadonly={page.isReadonly}
        isSaving={page.isSubmitting}
        onBeforeSaveConfirm={page.validateBeforeSubmit}
        onCancel={handleCancel}
        onClose={handleClose}
        savingLabel={getModuleSavePendingLabel(mode)}
        submitLabel={mode === "edit" ? "Update Service" : "Save Service"}
        title={copy.title}
      >
        <form id={ServicesMaintenanceDrawerFormId} onSubmit={page.handleSubmit} className="grid gap-2 px-6 py-5">
          <ServicesMaintenanceFields
            errors={page.errors}
            isReadonly={page.isReadonly}
            values={page.values}
            onInputChange={page.handleInputChange}
          />

          <hr className="my-1 border-darknavy/10" />

          <section className="grid gap-4">
            <ServicesMaintenanceAccountingSetupTab
              accountOptions={page.accountOptions}
              canAddExpenseTypeSubAccount={canAddExpenseTypeSubAccount}
              errors={page.errors}
              expenseNextAccountCode={page.expenseNextAccountCode}
              expenseParentOptions={expenseParentOptions}
              isAccountCodeLoading={page.isNextAccountCodeLoading}
              isExpenseNextAccountCodeLoading={page.isExpenseNextAccountCodeLoading}
              isLoadingExpenseParentOptions={page.isLoadingExpenseParentOptions}
              isReadonly={page.isReadonly}
              mode={mode}
              nextAccountCode={page.nextAccountCode}
              nextExpenseSubAccountLevel={nextExpenseSubAccountLevel}
              selectedService={service}
              values={page.values}
              onAccountSetupModeChange={page.setAccountSetupMode}
              onAddAccountTitle={openAccountTitleDialog}
              onExpenseParentChange={page.handleExpenseParentChange}
              onOpenExpenseSubAccountDialog={() => {
                if (selectedExpenseParentAccount && nextExpenseSubAccountLevel) {
                  setExpenseSubAccountDialog({
                    accountLevel: nextExpenseSubAccountLevel,
                    parentAccount: {
                      id: selectedExpenseParentAccount.id,
                      accountNumber: selectedExpenseParentAccount.accountCode,
                      accountName: selectedExpenseParentAccount.accountTitle,
                      accountLevel: selectedExpenseParentAccount.accountLevel as AccountLevel,
                      accountGroup: ["Expenses"],
                      parentId: selectedExpenseParentAccount.parentAccountId,
                      accountType: "EXPENSE",
                      statementGroup: "Income Statement",
                      statementSection: "Expenses",
                      reportAlias: "",
                      normalBalance: "DEBIT",
                      description: selectedExpenseParentAccount.accountTitle,
                      status: "Active",
                      showInReports: true,
                      isPostingAccount: false,
                      isSystemDefault: false,
                      isUserCreated: true,
                      isBankLinked: false,
                      createdBy: null,
                      createdAt: "",
                      updatedBy: null,
                      updatedAt: "",
                    },
                  });
                }
              }}
              onRevenueAccountChange={page.setRevenueAccount}
            />
          </section>

          <hr className="my-1 border-darknavy/10" />

          <FormField label="Description" error={page.errors.description}>
            <AppLimitedTextarea
              id="services-maintenance-description"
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
      <ChartAccountQuickAddDialog
        accountGroup={["Revenue", "Service Revenues"]}
        accountLabel="Account"
        isOpen={isAccountTitleDialogOpen}
        parentAccount={serviceRevenueParentAccount}
        onClose={() => setIsAccountTitleDialogOpen(false)}
        onSaved={(accountId) => {
          page.setRevenueAccount(accountId);
          page.refreshSetup();
          setIsAccountTitleDialogOpen(false);
        }}
      />
      <ChartAccountQuickAddDialog
        accountGroup={["Expenses"]}
        accountLabel="Sub Account"
        isOpen={Boolean(expenseSubAccountDialog)}
        parentAccount={expenseSubAccountDialog?.parentAccount ?? null}
        onClose={() => setExpenseSubAccountDialog(null)}
        onSaved={async (accountId) => {
          await page.refreshExpenseParentOptions();
          page.handleExpenseParentChange(accountId);
          setExpenseSubAccountDialog(null);
        }}
      />
    </>
  );
}

function getExpenseSubAccountLevel(parentLevel: string | undefined): AccountLevel | null {
  switch (parentLevel) {
    case "MAJOR":
      return "SUB1";
    case "SUB1":
      return "SUB2";
    case "SUB2":
      return "SUB3";
    default:
      return null;
  }
}

function createServiceRevenueParentAccount(
  nextAccountCode: ReturnType<typeof useServicesMaintenanceFormPage>["nextAccountCode"],
): ChartAccount | null {
  if (!nextAccountCode?.parentAccountId) {
    return null;
  }

  return {
    id: nextAccountCode.parentAccountId,
    accountNumber: nextAccountCode.parentAccountCode,
    accountName: nextAccountCode.parentAccountTitle,
    accountLevel: nextAccountCode.parentAccountLevel,
    accountGroup: ["Revenue", "Service Revenues", "Services Maintenance Revenue Parent"],
    parentId: null,
    accountType: "REVENUE",
    statementGroup: "Income Statement",
    statementSection: "Revenue",
    reportAlias: "",
    normalBalance: "CREDIT",
    description: nextAccountCode.parentAccountTitle,
    status: "Active",
    showInReports: true,
    isPostingAccount: false,
    isSystemDefault: true,
    isUserCreated: false,
    isBankLinked: false,
    createdBy: null,
    createdAt: "",
    updatedBy: null,
    updatedAt: "",
  };
}
