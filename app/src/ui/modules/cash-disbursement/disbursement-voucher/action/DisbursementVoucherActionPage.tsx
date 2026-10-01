"use client";

import { Suspense } from "react";
import type { ReactNode } from "react";
import {
  DisbursementVoucherCopySources,
  DisbursementVoucherStatuses,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { WorkspaceAuditLogsHref } from "@/app/src/constants/workspace/audit-logs/WorkspaceAuditLogConstants";
import { useDisbursementVoucherActionPage } from "@/app/src/hooks/modules/cash-disbursement/disbursement-voucher/useDisbursementVoucherActionPage";
import { useTransactionAuditTrail } from "@/app/src/hooks/shared/audit-logs/useTransactionAuditTrail";
import type {
  DisbursementVoucherActionMode,
  DisbursementVoucherActionPageState,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { BankMasterfileDrawer } from "@/app/src/ui/modules/financial-maintenance/bank-masterfile/BankMasterfileDrawer";
import { DisbursementTypeDrawer } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PaymentTypeDrawer } from "@/app/src/ui/modules/financial-maintenance/payment-type/PaymentTypeDrawer";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/ui/modules/project-maintenance/ProjectMaintenanceDrawer";
import { DisbursementVoucherActionHeader } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherActionHeader";
import { DisbursementVoucherBankInformationFields } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherBankInformationFields";
import { getPaymentTypeDetailKind } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherPaymentFields";
import { DisbursementVoucherEntrySection } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherEntrySection";
import { DisbursementVoucherDetailsFields } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherDetailsFields";
import { DisbursementVoucherFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherFileAttachmentFields";
import { DisbursementVoucherNotFound } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/action/DisbursementVoucherNotFound";
import { openDisbursementVoucherPdf } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/reports/DisbursementVoucherPdf";
import { DisbursementVoucherReportPreview } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/reports/DisbursementVoucherReportPreview";
import { AppSkeleton, AppSkeletonCard } from "@/app/src/ui/shared/app/AppSkeleton";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

export function DisbursementVoucherActionPage({ mode }: { mode: DisbursementVoucherActionMode }) {
  return (
    <Suspense fallback={<DisbursementVoucherActionSkeleton />}>
      <DisbursementVoucherActionInner mode={mode} />
    </Suspense>
  );
}

function DisbursementVoucherActionInner({ mode }: { mode: DisbursementVoucherActionMode }) {
  const voucherAction = useDisbursementVoucherActionPage(mode);

  if (voucherAction.isRecordMissing) {
    return <DisbursementVoucherNotFound />;
  }

  return (
    <>
      <DisbursementVoucherActionShell voucherAction={voucherAction}>
        <DisbursementVoucherActionContent voucherAction={voucherAction} />
      </DisbursementVoucherActionShell>
      <DisbursementVoucherActionDialogs voucherAction={voucherAction} />
    </>
  );
}

function DisbursementVoucherActionShell({
  children,
  voucherAction,
}: {
  children: ReactNode;
  voucherAction: DisbursementVoucherActionPageState;
}) {
  if (voucherAction.isReadonly) {
    return <section className="grid min-w-0 gap-5">{children}</section>;
  }

  return (
    <form className="grid min-w-0 gap-5" onSubmit={voucherAction.handleSubmit}>
      {children}
    </form>
  );
}

function DisbursementVoucherActionContent({ voucherAction }: { voucherAction: DisbursementVoucherActionPageState }) {
  const paymentDetailKind = getPaymentTypeDetailKind(voucherAction.values.paymentMethod, voucherAction.selectedPaymentTypeRecord);
  const requiresBankInformation = paymentDetailKind !== "" && paymentDetailKind !== "cash";
  const audit = useTransactionAuditTrail(
    "Disbursement Voucher",
    voucherAction.existingVoucher?.id ?? voucherAction.selectedTransaction?.id,
  );
  const auditTrailHref = `${WorkspaceAuditLogsHref}?module=${encodeURIComponent("Disbursement Voucher")}&dateRange=all`;
  const status = voucherAction.values.status;
  const approvalHistory = [
    {
      label: "Voucher created",
      detail: "Disbursement voucher was created.",
      completed: true,
    },
    {
      label: status === DisbursementVoucherStatuses.Draft ? "Submit for approval" : "Submitted for approval",
      detail: status === DisbursementVoucherStatuses.Draft ? "Waiting for submission." : "Voucher entered the approval workflow.",
      completed: status !== DisbursementVoucherStatuses.Draft,
      active: status === DisbursementVoucherStatuses.Draft,
    },
    {
      label:
        status === DisbursementVoucherStatuses.Posted
          ? "Approved"
          : status === DisbursementVoucherStatuses.Disapproved
            ? "Disapproved"
            : status === DisbursementVoucherStatuses.Cancelled
              ? "Cancelled"
              : "Approval routing",
      detail:
        status === DisbursementVoucherStatuses.ForApproval
          ? "Waiting for an approver to be assigned."
          : `Current transaction status: ${status}.`,
      completed: status === DisbursementVoucherStatuses.Posted,
      rejected: status === DisbursementVoucherStatuses.Disapproved,
      active: status === DisbursementVoucherStatuses.ForApproval,
    },
  ];

  return (
    <>
      <DisbursementVoucherActionHeader
        copyFromRecords={voucherAction.copyFromRecords}
        copyFromSources={DisbursementVoucherCopySources}
        partyName={voucherAction.values.partyName}
        hasDiscardableChanges={voucherAction.hasDiscardableChanges}
        mode={voucherAction.isReadonly ? "view" : voucherAction.mode}
        isSubmitting={voucherAction.isSubmitting}
        pendingSubmitStatus={voucherAction.pendingSubmitStatus}
        returnLink={voucherAction.returnLink}
        transaction={voucherAction.selectedTransaction}
        voucher={voucherAction.existingVoucher}
        onBack={voucherAction.saveDraft}
        onDiscard={voucherAction.discardDraft}
        onCancelSubmit={voucherAction.cancelDisbursementVoucherSubmit}
        onConfirmSubmit={voucherAction.confirmDisbursementVoucherSubmit}
        onCopyFrom={voucherAction.handleCopyFrom}
        onPreview={() => voucherAction.setIsReportPreviewOpen(true)}
        onSaveDraft={() => voucherAction.requestDisbursementVoucherSubmit(DisbursementVoucherStatuses.Draft)}
        onSubmit={() => voucherAction.requestDisbursementVoucherSubmit(DisbursementVoucherStatuses.ForApproval)}
        onUpdateStatus={voucherAction.handleUpdateStatus}
      />
      <DisbursementVoucherDetailsFields
        bankInformation={requiresBankInformation ? (
          <DisbursementVoucherBankInformationFields
            bankAccounts={voucherAction.bankAccounts}
            canAddBankAccount={voucherAction.bankMasterfileStore.permissions.canCreate}
            errors={voucherAction.errors}
            isMultiCheckNumber={Boolean(voucherAction.values.paymentDetails.isMultiCheckNumber)}
            isReadonly={voucherAction.isReadonly}
            paymentType={voucherAction.values.paymentMethod}
            paymentTypeRecord={voucherAction.selectedPaymentTypeRecord}
            paymentTypeRecords={voucherAction.paymentTypeRecords}
            values={voucherAction.values}
            onOpenBankAccountDrawer={() => voucherAction.setIsBankMasterfileDrawerOpen(true)}
            onUpdateBankAccount={voucherAction.handleBankAccountChange}
            onUpdatePaymentDetails={voucherAction.updatePaymentDetails}
          />
        ) : undefined}
        canAddPartyName={voucherAction.partyStore.permissions.canCreate}
        canAddPaymentType={voucherAction.paymentTypeStore.permissions.canCreate}
        canAddProjectName={voucherAction.projectStore.permissions.canCreate}
        currencyOptions={voucherAction.currencyOptions}
        errors={voucherAction.errors}
        isExchangeRateLoading={voucherAction.isExchangeRateLoading}
        isReadonly={voucherAction.isReadonly}
        partyOptions={voucherAction.partyOptions}
        paymentTypeOptions={voucherAction.paymentTypeOptions}
        paymentTypeRecords={voucherAction.paymentTypeRecords}
        projectOptions={voucherAction.projectOptions}
        values={voucherAction.values}
        onOpenPartyNameDrawer={() => voucherAction.setIsPartyNameDrawerOpen(true)}
        onOpenPaymentTypeDrawer={() => voucherAction.setIsPaymentTypeDrawerOpen(true)}
        onOpenProjectNameDrawer={() => voucherAction.setIsProjectNameDrawerOpen(true)}
        onCurrencyChange={voucherAction.handleCurrencyChange}
        onPartyChange={voucherAction.handlePartyChange}
        onPaymentTypeChange={voucherAction.handlePaymentTypeChange}
        onUpdateField={voucherAction.updateField}
      />
      <ModuleSection number={3} title="Accounting Entries" flush collapsible>
        <DisbursementVoucherEntrySection
          bankAccount={voucherAction.selectedBankAccount}
          canAddExpenseType={voucherAction.defaultAccountStore.permissions.canCreate}
          canAddPartyName={voucherAction.partyStore.permissions.canCreate}
          canAddResponsibilityCenter={voucherAction.responsibilityCenterStore.permissions.canCreate}
          chartAccountOptions={voucherAction.chartAccountOptions}
          defaultAccounts={voucherAction.defaultAccounts}
          entries={voucherAction.values.lineEntries}
          errors={voucherAction.errors}
          isMultiCheckNumber={Boolean(voucherAction.values.paymentDetails.isMultiCheckNumber)}
          isReadonly={voucherAction.isReadonly}
          partyCode={voucherAction.values.partyCode}
          partyName={voucherAction.values.partyName}
          paymentMethod={voucherAction.values.paymentMethod}
          paymentTypeRecord={voucherAction.selectedPaymentTypeRecord}
          partyOptions={voucherAction.partyOptions}
          responsibilityCenterOptions={voucherAction.responsibilityCenterOptions}
          totalCredit={voucherAction.totalCredit}
          totalDebit={voucherAction.totalDebit}
          onAddEntries={voucherAction.handleAddEntries}
          onAddExpenseType={() => voucherAction.setIsDisbursementTypeDrawerOpen(true)}
          onAddPartyName={() => voucherAction.setIsPartyNameDrawerOpen(true)}
          onAddResponsibilityCenter={voucherAction.handleOpenResponsibilityCenterDrawer}
          onClearEntries={voucherAction.handleClearEntries}
          onDuplicateEntry={voucherAction.handleDuplicateEntry}
          onInsertEntry={voucherAction.handleInsertEntry}
          onMoveEntry={voucherAction.handleMoveEntry}
          onRemoveEntry={voucherAction.handleRemoveEntry}
          onReplaceEntries={voucherAction.handleReplaceLineEntries}
          onUpdateEntry={voucherAction.handleUpdateEntry}
          onUpdateEntryFields={voucherAction.handleUpdateEntryFields}
        />
      </ModuleSection>
      <ModuleSection number={4} title="Attachments, Approval & Audit" flush collapsible>
        <ModuleApprovalAuditPanel
          compact
          layout="three-column"
          currentApprover={status === DisbursementVoucherStatuses.ForApproval ? "Pending approver" : "-"}
          approvalLevel="Level 1"
          remarks={voucherAction.values.remarks}
          approvalHistory={approvalHistory}
          auditTrail={audit.timeline}
          auditTrailTotalCount={audit.total}
          auditTrailHref={auditTrailHref}
          attachments={
            <DisbursementVoucherFileAttachmentFields
              attachments={voucherAction.values.attachments}
              isReadonly={voucherAction.isReadonly}
              onAttachmentsChange={(attachments) => voucherAction.updateField("attachments", attachments)}
            />
          }
        />
      </ModuleSection>
    </>
  );
}

function DisbursementVoucherActionDialogs({ voucherAction }: { voucherAction: DisbursementVoucherActionPageState }) {
  return (
    <>
      <DisbursementVoucherReportPreview
        isOpen={voucherAction.isReportPreviewOpen}
        values={voucherAction.values}
        onClose={() => voucherAction.setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openDisbursementVoucherPdf(voucherAction.values)}
      />
      <PaymentTypeDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isPaymentTypeDrawerOpen}
        mode="add"
        onClose={() => voucherAction.setIsPaymentTypeDrawerOpen(false)}
      />
      <BankMasterfileDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isBankMasterfileDrawerOpen}
        mode="add"
        onClose={() => voucherAction.setIsBankMasterfileDrawerOpen(false)}
      />
      <PartyManagementDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isPartyNameDrawerOpen}
        isPending={voucherAction.partyStore.isMutating}
        records={voucherAction.partyStore.records}
        title="Add Party Name"
        onAddRecord={voucherAction.partyStore.addRecord}
        onClose={() => voucherAction.setIsPartyNameDrawerOpen(false)}
        onCreateParty={voucherAction.handleCreateParty}
      />
      <ProjectMaintenanceDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isProjectNameDrawerOpen}
        mode="add"
        onClose={() => voucherAction.setIsProjectNameDrawerOpen(false)}
        onSaved={(project) => {
          voucherAction.updateField("projectCode", project.projectCode);
          voucherAction.updateField("costCenter", project.projectCode);
          voucherAction.updateField("projectName", project.projectName);
        }}
      />
      <ResponsibilityCenterDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={voucherAction.handleCloseResponsibilityCenterDrawer}
        onSaved={voucherAction.handleCreateResponsibilityCenter}
      />
      <DisbursementTypeDrawer
        isOpen={!voucherAction.isReadonly && voucherAction.isDisbursementTypeDrawerOpen}
        kind="disbursement"
        mode="add"
        permissions={voucherAction.defaultAccountStore.permissions}
        onClose={() => voucherAction.setIsDisbursementTypeDrawerOpen(false)}
      />
    </>
  );
}

function DisbursementVoucherActionSkeleton() {
  return (
    <section className="grid gap-5 p-6">
      <AppSkeletonCard className="grid gap-3 rounded-lg p-5">
        <AppSkeleton className="h-4 w-40" />
        <AppSkeleton className="h-7 w-80 max-w-full" />
        <AppSkeleton className="h-4 w-full max-w-2xl" />
      </AppSkeletonCard>
      <AppSkeletonCard className="grid gap-4 rounded-lg p-5">
        <AppSkeleton className="h-10 w-full" />
        <AppSkeleton className="h-80 w-full rounded-lg" />
      </AppSkeletonCard>
    </section>
  );
}
