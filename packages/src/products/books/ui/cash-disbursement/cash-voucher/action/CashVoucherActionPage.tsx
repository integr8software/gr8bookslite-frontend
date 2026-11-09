"use client";

import { Suspense } from "react";
import type { ReactNode } from "react";
import {
  CashVoucherCopySources,
  CashVoucherStatuses,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { useCashVoucherActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherActionPage";
import type { CashVoucherActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/project-maintenance/ProjectMaintenanceDrawer";
import { CashVoucherActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/action/CashVoucherActionHeader";
import { CashVoucherReferenceSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/action/CashVoucherReferenceSection";
import { CashVoucherApprovalAuditSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/action/CashVoucherApprovalAuditSection";
import { CashVoucherEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/entries/CashVoucherEntrySection";
import { CashVoucherDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/action/CashVoucherDetailsFields";
import { CashVoucherFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/action/CashVoucherFileAttachmentFields";
import { CashVoucherNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/action/CashVoucherNotFound";
import { openCashVoucherPdf } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/reports/CashVoucherPdf";
import { CashVoucherReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/reports/CashVoucherReportPreview";
import { AppSkeleton, AppSkeletonCard } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";
import { applyCashVoucherOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/CashVoucherOcrMapper";
import { getPettyCashReplenishmentReference, usePettyCashWorkflowSource } from "@gr8books/frontend/products/books/hooks/cash-disbursement/shared/usePettyCashWorkflowSource";
import { PettyCashWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/PettyCashWorkflowTracker";
import { getRevolvingFundReplenishmentReference, useRevolvingFundWorkflowSource } from "@gr8books/frontend/products/books/hooks/cash-disbursement/shared/useRevolvingFundWorkflowSource";
import { RevolvingFundWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/RevolvingFundWorkflowTracker";
import { getCashAdvanceReference, useCashAdvanceWorkflowSource } from "@gr8books/frontend/products/books/hooks/cash-disbursement/shared/useCashAdvanceWorkflowSource";
import { CashAdvanceWorkflowTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashAdvanceWorkflowTracker";
import { ModuleStickyActionHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStickyActionHeader";
import { useCashAdvanceWorkflowJournal } from "@gr8books/frontend/products/books/hooks/cash-disbursement/shared/useCashAdvanceWorkflowJournal";
import { useRouter } from "next/navigation";
import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import toast from "react-hot-toast";

export function CashVoucherActionPage() {
  return (
    <Suspense fallback={<CashVoucherActionSkeleton />}>
      <CashVoucherActionInner />
    </Suspense>
  );
}

function CashVoucherActionInner() {
  const voucherAction = useCashVoucherActionPage();

  if (voucherAction.isLoading) {
    return <CashVoucherActionSkeleton />;
  }

  if (voucherAction.isRecordMissing) {
    return <CashVoucherNotFound />;
  }

  return (
    <>
      <CashVoucherActionShell voucherAction={voucherAction}>
        <CashVoucherActionContent voucherAction={voucherAction} />
      </CashVoucherActionShell>
      <CashVoucherActionDialogs voucherAction={voucherAction} />
    </>
  );
}

function CashVoucherActionShell({ children, voucherAction }: { children: ReactNode; voucherAction: CashVoucherActionPageState }) {
  if (voucherAction.isReadonly) {
    return <section className="grid min-w-0 gap-5">{children}</section>;
  }

  return (
    <form className="grid min-w-0 gap-5" onSubmit={voucherAction.handleSubmit}>
      {children}
    </form>
  );
}

function CashVoucherActionContent({ voucherAction }: { voucherAction: CashVoucherActionPageState }) {
  const router = useRouter();
  const pettyCashSource = usePettyCashWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourcePcrId);
  const revolvingFundSource = useRevolvingFundWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourceRfrId);
  const cashAdvanceSource = useCashAdvanceWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourceCaNo, { type: "CV", id: voucherAction.existingVoucher?.id });
  const linkedJournal = useCashAdvanceWorkflowJournal("CV", voucherAction.existingVoucher?.id ?? "");
  const isPettyCashFlow = Boolean(voucherAction.sourcePcrId || getPettyCashReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isRevolvingFundFlow = Boolean(voucherAction.sourceRfrId || getRevolvingFundReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isCashAdvanceFlow = voucherAction.values.referenceModule !== "Cash Advance Reimbursement" && Boolean(voucherAction.sourceCaNo || getCashAdvanceReference(voucherAction.values.voucherReferenceNo));
  async function handleCreateJournal() {
    const savedVoucher = voucherAction.isReadonly
      ? voucherAction.existingVoucher
      : await voucherAction.saveForWorkflow();
    if (!savedVoucher) return;
    if (savedVoucher.status !== CashVoucherStatuses.Posted) {
      toast.error("The Cash Voucher must be posted before continuing to JV.");
      router.push(getCashVoucherViewLink(savedVoucher.id));
      return;
    }
    const query = new URLSearchParams({ sourceVoucherKind: "CV", sourceVoucherId: savedVoucher.id, sourceVoucherNo: savedVoucher.voucherNo });
    router.push(`${JournalVoucherHref}/add?${query}`);
  }
  return (
    <>
      <ModuleStickyActionHeader>
      <CashVoucherActionHeader
        hasApprovalSetup={voucherAction.hasApprovalSetup}
        copyFromRecords={voucherAction.copyFromRecords}
        isCopyFromLoading={voucherAction.isCopyFromLoading}
        copyFromSources={CashVoucherCopySources}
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
        onCancelSubmit={voucherAction.cancelCashVoucherSubmit}
        onConfirmSubmit={voucherAction.confirmCashVoucherSubmit}
        onCopyFrom={voucherAction.handleCopyFrom}
        onCopyFromOpen={voucherAction.refreshCopyFromRecords}
        onCopyFromRefresh={voucherAction.refreshCopyFromRecords}
        onPreview={() => voucherAction.setIsReportPreviewOpen(true)}
        onSaveDraft={() => voucherAction.requestCashVoucherSubmit(CashVoucherStatuses.Draft)}
        onSubmit={() => voucherAction.requestCashVoucherSubmit(voucherAction.hasApprovalSetup ? CashVoucherStatuses.ForApproval : CashVoucherStatuses.Posted)}
        onUpdateStatus={voucherAction.handleUpdateStatus}
      />
      {isPettyCashFlow ? (
        <PettyCashWorkflowTracker
          currentStep="CV"
          pcv={pettyCashSource.data?.pcv}
          pcr={pettyCashSource.data?.pcr ?? { no: getPettyCashReplenishmentReference(voucherAction.values.voucherReferenceNo) }}
          paymentNo={voucherAction.values.voucherNo}
        />
      ) : null}
      {isRevolvingFundFlow ? (
        <RevolvingFundWorkflowTracker
          currentStep="CV"
          rf={revolvingFundSource.data?.rf}
          rfr={revolvingFundSource.data?.rfr ?? { no: getRevolvingFundReplenishmentReference(voucherAction.values.voucherReferenceNo) }}
          paymentNo={voucherAction.values.voucherNo}
        />
      ) : null}
      {isCashAdvanceFlow ? (
        <CashAdvanceWorkflowTracker
          currentStep="CV"
          cashAdvance={cashAdvanceSource.data ?? { no: voucherAction.sourceCaNo || getCashAdvanceReference(voucherAction.values.voucherReferenceNo) }}
          payment={{ id: voucherAction.existingVoucher?.id, no: voucherAction.values.voucherNo, kind: "CV" }}
          journalVoucher={linkedJournal.data ?? undefined}
          canCreateJournal={!voucherAction.isSubmitting && !linkedJournal.isLoading && !linkedJournal.isError && !linkedJournal.data &&
            (voucherAction.existingVoucher?.status === "Posted" || (!voucherAction.isReadonly && !voucherAction.hasApprovalSetup))}
          onCreateJournal={() => void handleCreateJournal()}
        />
      ) : null}
      </ModuleStickyActionHeader>
      <CashVoucherDetailsSection voucherAction={voucherAction} />
      <CashVoucherApprovalAuditSection
        attachments={
          <CashVoucherFileAttachmentFields
            attachments={voucherAction.values.attachments}
            isReadonly={voucherAction.isReadonly}
            onAttachmentsChange={(attachments) => voucherAction.updateField("attachments", attachments)}
            onOcrApply={(attachments) => {
              const mapped = applyCashVoucherOcr(
                voucherAction.values,
                attachments,
                voucherAction.partyOptions,
              );
              if (mapped.partyCode !== voucherAction.values.partyCode) {
                voucherAction.updateField("partyCode", mapped.partyCode);
              }
              if (mapped.partyName !== voucherAction.values.partyName) {
                voucherAction.updateField("partyName", mapped.partyName);
              }
              if (mapped.voucherDate !== voucherAction.values.voucherDate) {
                voucherAction.updateField("voucherDate", mapped.voucherDate);
              }
              if (mapped.amount !== voucherAction.values.amount) {
                voucherAction.updateField("amount", mapped.amount);
              }
              if (mapped.remarks !== voucherAction.values.remarks) {
                voucherAction.updateField("remarks", mapped.remarks);
              }
              voucherAction.updateField("lineEntries", mapped.lineEntries);
            }}
          />
        }
        record={voucherAction.existingVoucher ?? undefined}
      />
    </>
  );
}

function CashVoucherDetailsSection({ voucherAction }: { voucherAction: CashVoucherActionPageState }) {
  const values = voucherAction.values;

  return (
    <>
      <CashVoucherDetailsFields
        canAddPartyName={voucherAction.partyStore.permissions.canCreate}
        canAddProjectName={voucherAction.projectStore.permissions.canCreate}
        currencyOptions={voucherAction.currencyOptions}
        errors={voucherAction.errors}
        isExchangeRateLoading={voucherAction.isExchangeRateLoading}
        isReadonly={voucherAction.isReadonly}
        values={values}
        onOpenPartyNameDrawer={() => voucherAction.setIsPartyNameDrawerOpen(true)}
        onOpenProjectNameDrawer={() => voucherAction.setIsProjectNameDrawerOpen(true)}
        onCurrencyChange={voucherAction.handleCurrencyChange}
        onPartyChange={voucherAction.handlePartyChange}
        onUpdateField={voucherAction.updateField}
      />
      <CashVoucherReferenceSection recordId={voucherAction.existingVoucher?.id} values={values} />
      <CashVoucherEntrySection
        currency={voucherAction.values.currency}
        canAddDisbursementType={voucherAction.defaultAccountStore.permissions.canCreate}
        canAddPartyName={voucherAction.partyStore.permissions.canCreate}
        canAddResponsibilityCenter={voucherAction.responsibilityCenterStore.permissions.canCreate}
        entries={values.lineEntries}
        errors={voucherAction.errors}
        isReadonly={voucherAction.isReadonly}
        partyOptions={voucherAction.partyOptions}
        partyCode={values.partyCode}
        partyName={values.partyName}
        responsibilityCenterOptions={voucherAction.responsibilityCenterOptions}
        totalCredit={voucherAction.totalCredit}
        totalDebit={voucherAction.totalDebit}
        onAddEntries={voucherAction.handleAddEntries}
        onAddDisbursementType={() => voucherAction.setIsDisbursementTypeDrawerOpen(true)}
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
    </>
  );
}

function CashVoucherActionDialogs({ voucherAction }: { voucherAction: CashVoucherActionPageState }) {
  return (
    <>
      <CashVoucherReportPreview
        isOpen={voucherAction.isReportPreviewOpen}
        values={voucherAction.values}
        onClose={() => voucherAction.setIsReportPreviewOpen(false)}
        onGeneratePdf={() => openCashVoucherPdf(voucherAction.values)}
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

function CashVoucherActionSkeleton() {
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
