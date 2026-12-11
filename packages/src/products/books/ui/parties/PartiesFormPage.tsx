"use client";

import { PartyAccountingAccountFieldLabels } from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { useChartOfAccounts } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccounts";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/disbursement-types/useDisbursementType";
import { usePartiesAction } from "@gr8books/frontend/products/books/hooks/parties/usePartiesAction";
import { useAppDialogFormSubmit } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppDialogFormSubmit";
import type { ChartAccount } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import type { PartyAccountingAccountField } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import { ChartAccountQuickAddDialog } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartAccountQuickAddDialog";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeDrawer";
import { BankAccountsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsDrawer";
import { PaymentTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/payment-methods/PaymentTypeDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterDrawer";
import { PaymentTermsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/payment-terms/PaymentTermsDrawer";
import { PartyInformationActionHeader } from "@gr8books/frontend/products/books/ui/parties/forms/PartyInformationActionHeader";
import { PartyInformationDetailsFields } from "@gr8books/frontend/products/books/ui/parties/forms/PartyInformationDetailsFields";
import { PartyInformationNotFound } from "@gr8books/frontend/products/books/ui/parties/forms/PartyInformationNotFound";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { getModuleSavePendingLabel } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { Suspense, useMemo, useState } from "react";
import toast from "react-hot-toast";

const PartiesFormId = "parties-form";

export function PartiesFormPage() {
  return (
    <Suspense fallback={null}>
      <PartiesFormPageInner />
    </Suspense>
  );
}

function PartiesFormPageInner() {
  const page = usePartiesAction();
  const chartAccounts = useChartOfAccounts();
  const disbursementTypes = useDisbursementTypeStore(undefined, { kind: "disbursement" });
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [accountTitleDialog, setAccountTitleDialog] = useState<ChartAccountQuickAddDialogState>(null);
  const [disbursementTypeField, setDisbursementTypeField] = useState<"employeePayableAccount" | null>(null);
  const [termDrawerField, setTermDrawerField] = useState<"termId" | "liquidationTermId" | null>(null);
  const [isRcDialogOpen, setIsRcDialogOpen] = useState(false);
  const [isPaymentTypeDialogOpen, setIsPaymentTypeDialogOpen] = useState(false);
  const [isBankDrawerOpen, setIsBankDrawerOpen] = useState(false);
  const {
    closeDialog: closeSaveDialog,
    isConfirmSubmitPending,
    submitFromDialog,
  } = useAppDialogFormSubmit({
    formId: PartiesFormId,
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
      <form id={PartiesFormId} onSubmit={page.handleSubmit} noValidate className="books-compact-page grid gap-5">
        <PartyInformationActionHeader
          canSave={page.canSave}
          hasDiscardableChanges={page.hasDiscardableChanges}
          editHref={page.editHref}
          isReadonly={page.isReadonly}
          mode={page.mode}
          nextStatus={page.existingRecord ? page.nextStatus : undefined}
          onBack={page.handleBack}
          onDiscardChanges={page.handleDiscardChanges}
          onSave={() => {
            if (page.validateBeforeSubmit()) {
              setIsSaveDialogOpen(true);
            }
          }}
          onStatusChange={page.existingRecord && page.canUpdate ? () => page.setIsStatusDialogOpen(true) : undefined}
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
          canAddDisbursementType={disbursementTypes.permissions.canCreate}
          canAddTerm={page.termPermissions.canCreate}
          canAddResponsibilityCenter
          canAddPaymentType
          onAddAccountTitle={openAccountTitleDialog}
          onAddDisbursementType={(field = "employeePayableAccount") => setDisbursementTypeField(field)}
          onAddTerm={setTermDrawerField}
          onAddResponsibilityCenter={() => setIsRcDialogOpen(true)}
          onAddPaymentType={() => setIsPaymentTypeDialogOpen(true)}
          onAddBank={() => setIsBankDrawerOpen(true)}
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
          onSelectLiquidationTerm={page.selectLiquidationTerm}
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
        title={page.nextStatus === "Inactive" ? "Deactivate party?" : "Activate party?"}
        description={`This will mark ${partyName ?? "the selected party"} as ${page.nextStatus.toLowerCase()}.`}
        confirmLabel={page.nextStatus === "Inactive" ? "Deactivate" : "Activate"}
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
      <DisbursementTypeDrawer
        isOpen={disbursementTypeField !== null}
        kind="disbursement"
        mode="add"
        permissions={disbursementTypes.permissions}
        onClose={() => setDisbursementTypeField(null)}
        onSaved={(record) => {
          if (record && disbursementTypeField) {
            page.updateField(disbursementTypeField, record.id);
          }
          void page.accountOptionsRefetch();
          setDisbursementTypeField(null);
        }}
      />
      <PaymentTermsDrawer
        isOpen={termDrawerField !== null}
        mode="add"
        onClose={() => setTermDrawerField(null)}
        onSaved={(term) => {
          if (termDrawerField === "liquidationTermId") {
            page.updateField("liquidationTermId", term.id);
            page.updateField("liquidationTermName", term.name);
          } else {
            page.setSelectedTerm(term.id, term.name);
          }
          void page.refreshTermOptions();
          setTermDrawerField(null);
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
      <BankAccountsDrawer
        isOpen={isBankDrawerOpen}
        mode="add"
        onClose={() => setIsBankDrawerOpen(false)}
        onSaved={(bank) => page.updateField("defaultBankAccountId", bank.id)}
      />
    </>
  );
}

type ChartAccountQuickAddDialogState = {
  field: PartyAccountingAccountField;
  parentAccount: ChartAccount;
} | null;
