"use client";

import { PartyAccountingAccountFieldLabels } from "@/app/src/products/accounting/constants/party-management/PartyManagementConstants";
import { getPartyDisplayName } from "@/app/src/products/accounting/data/party-management/PartyManagementData";
import { useChartsOfAccounts } from "@/app/src/products/accounting/hooks/financial-maintenance/charts-of-accounts/useChartsOfAccounts";
import { usePartyManagementAction } from "@/app/src/products/accounting/hooks/party-management/usePartyManagementAction";
import { useAppDialogFormSubmit } from "@/app/src/platform/app-shell/hooks/app/useAppDialogFormSubmit";
import type { ChartAccount } from "@/app/src/products/accounting/types/financial-maintenance/charts-of-accounts/ChartsOfAccountsTypes";
import type { PartyAccountingAccountField } from "@/app/src/products/accounting/types/party-management/PartyManagementTypes";
import { ChartAccountQuickAddDialog } from "@/app/src/products/accounting/ui/financial-maintenance/charts-of-accounts/ChartAccountQuickAddDialog";
import { PaymentTypeDrawer } from "@/app/src/products/accounting/ui/financial-maintenance/payment-type/PaymentTypeDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/products/accounting/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { TermsMaintenanceQuickAddDialog } from "@/app/src/products/accounting/ui/financial-maintenance/terms-maintenance/TermsMaintenanceQuickAddDialog";
import { PartyInformationActionHeader } from "@/app/src/products/accounting/ui/party-management/forms/PartyInformationActionHeader";
import { PartyInformationDetailsFields } from "@/app/src/products/accounting/ui/party-management/forms/PartyInformationDetailsFields";
import { PartyInformationNotFound } from "@/app/src/products/accounting/ui/party-management/forms/PartyInformationNotFound";
import { AppDialog } from "@/app/src/shared/ui/dialogs/AppDialog";
import { getModuleSavePendingLabel } from "@/app/src/shared/ui/modules/dialogs/ModuleDrawer";
import { Suspense, useMemo, useState } from "react";
import toast from "react-hot-toast";

const PartyManagementFormId = "party-management-form";

export function PartyManagementFormPage() {
  return (
    <Suspense fallback={null}>
      <PartyManagementFormPageInner />
    </Suspense>
  );
}

function PartyManagementFormPageInner() {
  const page = usePartyManagementAction();
  const chartAccounts = useChartsOfAccounts();
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [accountTitleDialog, setAccountTitleDialog] = useState<ChartAccountQuickAddDialogState>(null);
  const [isTermDialogOpen, setIsTermDialogOpen] = useState(false);
  const [isRcDialogOpen, setIsRcDialogOpen] = useState(false);
  const [isPaymentTypeDialogOpen, setIsPaymentTypeDialogOpen] = useState(false);
  const {
    closeDialog: closeSaveDialog,
    isConfirmSubmitPending,
    submitFromDialog,
  } = useAppDialogFormSubmit({
    formId: PartyManagementFormId,
    isDialogOpen: isSaveDialogOpen,
    isSubmitting: page.isMutating,
    onDialogOpenChange: setIsSaveDialogOpen,
  });
  const chartAccountById = useMemo(
    () => new Map(chartAccounts.flatAccounts.map(({ account }) => [account.id, account])),
    [chartAccounts.flatAccounts],
  );

  if (page.needsRecord && !page.existingRecord) {
    return <PartyInformationNotFound />;
  }

  const partyName = page.existingRecord ? getPartyDisplayName(page.existingRecord) : undefined;

  function openAccountTitleDialog(field: PartyAccountingAccountField) {
    const selectedAccountId = page.values[field] || page.accountOptions[field][0]?.id || "";
    const selectedAccount = chartAccountById.get(selectedAccountId);
    const parentAccount = selectedAccount?.parentId ? chartAccountById.get(selectedAccount.parentId) : null;

    if (!selectedAccount || !parentAccount) {
      toast.error("Select an account first.");
      return;
    }

    setAccountTitleDialog({ field, parentAccount });
  }

  return (
    <>
      <form id={PartyManagementFormId} onSubmit={page.handleSubmit} noValidate className="grid gap-5">
        <PartyInformationActionHeader
          canSave={page.canSave}
          editHref={page.editHref}
          isReadonly={page.isReadonly}
          mode={page.mode}
          nextStatus={page.existingRecord ? page.nextStatus : undefined}
          onCancel={page.handleCancel}
          onSave={() => {
            if (page.validateBeforeSubmit()) {
              setIsSaveDialogOpen(true);
            }
          }}
          onStatusChange={page.existingRecord ? () => page.setIsStatusDialogOpen(true) : undefined}
        />
        <PartyInformationDetailsFields
          accountOptions={page.accountOptions}
          errors={page.errors}
          isClassificationSelected={page.isClassificationSelected}
          isPartyCodeReadonly={page.isPartyCodeReadonly}
          isReadonly={page.isReadonly}
          partyTypeOptions={page.partyTypeOptions}
          taxDefaultOptionsError={page.taxDefaultOptionsError}
          taxDefaultOptionsLoading={page.taxDefaultOptionsLoading}
          taxDefaultOptions={page.taxDefaultOptions}
          termOptions={page.termOptions}
          responsibilityCenterOptions={page.responsibilityCenterOptions}
          paymentTypeOptions={page.paymentTypeOptions}
          values={page.values}
          syncedAddressSources={page.syncedAddressSources}
          canAddAccountTitle={chartAccounts.permissions.canCreate}
          canAddTerm={page.termPermissions.canCreate}
          canAddResponsibilityCenter
          canAddPaymentType
          onAddAccountTitle={openAccountTitleDialog}
          onAddTerm={() => setIsTermDialogOpen(true)}
          onAddResponsibilityCenter={() => setIsRcDialogOpen(true)}
          onAddPaymentType={() => setIsPaymentTypeDialogOpen(true)}
          onAddressInputChange={page.handleAddressInputChange}
          onCopyAddress={page.copyAddress}
          onInputChange={page.handleInputChange}
          onPartyTypesChange={page.handlePartyTypesChange}
          onSelectBarangay={page.selectBarangay}
          onSelectAutocompleteAddress={page.selectAutocompleteAddress}
          onSyncAutocompleteAddressDetails={page.syncAutocompleteAddressDetails}
          onSelectCityMunicipality={page.selectCityMunicipality}
          onSelectProvince={page.selectProvince}
          onSelectTerm={page.selectTerm}
          onSelectResponsibilityCenter={page.selectResponsibilityCenter}
          onSelectPaymentType={page.selectPaymentType}
          onUpdateField={page.updateField}
        />
      </form>

      <AppDialog
        confirmLabel="Confirm"
        description={
          page.mode === "edit"
            ? "This will update the selected party with your latest changes."
            : "This will create a new party using the details you entered."
        }
        iconTone="question"
        isOpen={isSaveDialogOpen}
        isPending={isConfirmSubmitPending}
        pendingLabel={getModuleSavePendingLabel(page.mode)}
        title={page.mode === "edit" ? "Save party changes?" : "Save this party?"}
        tone="success"
        onCancel={closeSaveDialog}
        onConfirm={submitFromDialog}
      />

      <AppDialog
        isOpen={page.isStatusDialogOpen}
        isPending={page.isMutating}
        title={`Set party as ${page.nextStatus.toLowerCase()}?`}
        description={`This will mark ${partyName ?? "the selected party"} as ${page.nextStatus.toLowerCase()}.`}
        confirmLabel={page.nextStatus === "Inactive" ? "Set as Inactive" : "Set as Active"}
        tone={page.nextStatus === "Inactive" ? "deactivate" : "activate"}
        onCancel={() => page.setIsStatusDialogOpen(false)}
        onConfirm={page.handleConfirmStatusChange}
      />

      <ChartAccountQuickAddDialog
        accountLabel={accountTitleDialog ? PartyAccountingAccountFieldLabels[accountTitleDialog.field] : "Account"}
        isOpen={Boolean(accountTitleDialog)}
        parentAccount={accountTitleDialog?.parentAccount ?? null}
        onClose={() => setAccountTitleDialog(null)}
        onSaved={(accountId) => {
          if (accountTitleDialog) {
            page.updateField(accountTitleDialog.field, accountId);
          }
          chartAccounts.refreshAccounts();
          void page.accountOptionsRefetch();
          setAccountTitleDialog(null);
        }}
      />
      <TermsMaintenanceQuickAddDialog
        isOpen={isTermDialogOpen}
        onClose={() => setIsTermDialogOpen(false)}
        onSaved={(term) => {
          page.setSelectedTerm(term.id, term.name);
          void page.refreshTermOptions();
          setIsTermDialogOpen(false);
        }}
      />
      <ResponsibilityCenterDrawer
        isOpen={isRcDialogOpen}
        mode="add"
        onClose={() => setIsRcDialogOpen(false)}
        onSaved={(savedCenter) => {
          if (savedCenter) {
            page.selectResponsibilityCenter(savedCenter.id);
          }
          void page.refreshResponsibilityCenters();
          setIsRcDialogOpen(false);
        }}
      />
      <PaymentTypeDrawer
        isOpen={isPaymentTypeDialogOpen}
        mode="add"
        onClose={() => {
          void page.refreshPaymentTypes();
          setIsPaymentTypeDialogOpen(false);
        }}
      />
    </>
  );
}

type ChartAccountQuickAddDialogState = {
  field: PartyAccountingAccountField;
  parentAccount: ChartAccount;
} | null;
