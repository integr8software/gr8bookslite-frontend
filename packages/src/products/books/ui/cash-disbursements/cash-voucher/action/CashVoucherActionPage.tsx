"use client";
import { createPettyCashVoucherStep, type PettyCashReplenishmentSourceVoucher } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentSourceData";
import type { RevolvingFundReplenishmentSourceFund } from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentSourceData";
import { createRequestForPaymentSourceSteps } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentSourceData";
import { useRequestForPaymentVoucherSource } from "@gr8books/frontend/products/books/hooks/cash-disbursements/request-for-payment/useRequestForPaymentVoucherSource";
import { getRequestForPaymentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import { useCashAdvanceProcessTracker } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceProcessTracker";
import { CashAdvanceVoucherSummarySection } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceVoucherSummarySection";
import type { CashAdvanceProcessState } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceVoucherSummaryTypes";
import { CashAdvanceDuplicateReleaseDialog } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/action/CashAdvanceDuplicateReleaseDialog";

import { Suspense, type ReactNode } from "react";

import {
  CashVoucherCopySources,
  CashVoucherStatuses,
  getCashVoucherViewLink,
  CashVoucherAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { useCashVoucherActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherActionPage";
import type {
  CashVoucherActionPageState,
  CashVoucherWorkflowDocument,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/disbursement-types/DisbursementTypeDrawer";
import { PartiesDrawer } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceDrawer";
import { CashVoucherActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/action/CashVoucherActionHeader";
import { getCopiedCashAdvanceVoucherSources } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceProcessData";
import { CashVoucherProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/action/CashVoucherProcessTracker";
import { CashVoucherReferenceSection } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/action/CashVoucherReferenceSection";
import { CashVoucherApprovalAuditSection } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/action/CashVoucherApprovalAuditSection";
import { CashVoucherEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/entries/CashVoucherEntrySection";
import { CashVoucherDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/action/CashVoucherDetailsFields";
import { CashVoucherFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/action/CashVoucherFileAttachmentFields";
import { CashVoucherNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/action/CashVoucherNotFound";
import { CashVoucherReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/reports/CashVoucherReportPreview";
import { AppSkeleton, AppSkeletonCard } from "@gr8books/frontend/shared/ui/feedback/AppSkeleton";
import { applyCashVoucherOcr } from "@gr8books/frontend/products/books/services/ocr/mappers/CashVoucherOcrMapper";


import { useRouter } from "next/navigation";

import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import toast from "react-hot-toast";
import {
  getPettyCashReplenishmentReference,
  getRevolvingFundReplenishmentReference,
  getCashAdvanceReference,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import {
  usePettyCashWorkflowSource,
  useRevolvingFundWorkflowSource,
  useCashAdvanceWorkflowJournal,
} from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherWorkflowSources";

import {
  DisbursementVoucherAddLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";

import {
  PettyCashReplenishmentAddLink,
  getPettyCashReplenishmentViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";

import {
  ModuleTransactionTracker,
  type ModuleTransactionTrackerStep,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

import {
  RevolvingFundReplenishmentAddLink,
  getRevolvingFundReplenishmentViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";

import { getRevolvingFundViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";

import { useWorkflowSaveConfirmation } from "@gr8books/frontend/products/books/hooks/approval-management/useWorkflowSaveConfirmation";
import { WorkflowSaveConfirmDialog } from "@gr8books/frontend/products/books/ui/transaction-screen/WorkflowSaveConfirmDialog";
import { useCashVoucherCashRelease } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherCashRelease";
import { CashVoucherCashReleaseDialog, getCashVoucherCashMenuItems } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/action/CashVoucherCashReleaseMenu";
import { getJournalVoucherNotReleasedMessage } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherCopyFromData";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

export function CashVoucherActionPage() {
  return (
    <Suspense fallback={<CashVoucherActionSkeleton />}>
      <CashVoucherActionInner />
    </Suspense>
  );
}

function CashVoucherActionInner() {
  const voucherAction = useCashVoucherActionPage();

  if (voucherAction.isRecordMissing) {
    return <CashVoucherNotFound />;
  }

  return (
    <>
      <CashVoucherActionShell voucherAction={voucherAction}>
        <CashVoucherActionContent voucherAction={voucherAction} />
      </CashVoucherActionShell>
      <CashVoucherActionDialogs voucherAction={voucherAction} />
      <CashAdvanceDuplicateReleaseDialog
        conflict={voucherAction.cashAdvanceReleaseGuard.conflict}
        onCancel={voucherAction.cashAdvanceReleaseGuard.cancel}
        onConfirm={voucherAction.cashAdvanceReleaseGuard.confirm}
      />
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
  const linkedJournal = useCashAdvanceWorkflowJournal("CV", voucherAction.existingVoucher?.id ?? "");
  const isPettyCashFlow = Boolean(voucherAction.sourcePcrId || getPettyCashReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isRevolvingFundFlow = Boolean(voucherAction.sourceRfrId || getRevolvingFundReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isReimbursement = voucherAction.values.sourceModule === "CASH_ADVANCE_REIMBURSEMENT";
  const isCashAdvanceRelease = !isReimbursement && Boolean(voucherAction.sourceCaNo || getCashAdvanceReference(voucherAction.values.voucherReferenceNo));
  const copiedProcessSources = getCopiedCashAdvanceVoucherSources(voucherAction.values.lineEntries, voucherAction.values.cashAdvanceReimbursementId);
  const requestForPaymentSource = useRequestForPaymentVoucherSource({
    sourceModule: voucherAction.values.sourceModule,
    voucherReferenceNo: voucherAction.values.voucherReferenceNo,
    sourceRfpId: voucherAction.sourceRfpId,
  });
  const cashAdvanceProcess = useCashAdvanceProcessTracker({
    documentType: "CV", documentId: voucherAction.existingVoucher?.id,
    documentNo: voucherAction.values.voucherNo,
    copiedSources: voucherAction.isReadonly ? undefined : copiedProcessSources,
  });
  const hasCashAdvanceSummary = cashAdvanceProcess.sources.length > 0;
  const isCashAdvanceFlow = isCashAdvanceRelease || isReimbursement || hasCashAdvanceSummary;
  const saveConfirmation = useWorkflowSaveConfirmation({ moduleCode: "CV", amount: voucherAction.totalDebit, documentLabel: "cash voucher" });
  const savedStatus = voucherAction.existingVoucher?.status;
  const cashRelease = useCashVoucherCashRelease(
    voucherAction.existingVoucher?.id,
    voucherAction.isReadonly && (savedStatus === CashVoucherStatuses.Posted || savedStatus === "Closed"),
  );
  const cashMenuItems = getCashVoucherCashMenuItems(cashRelease);
  async function handleCreateJournal() {
    if (voucherAction.isSubmitting) return;
    if (!voucherAction.isReadonly && !voucherAction.validateCashVoucherSubmit(voucherAction.hasApprovalSetup ? CashVoucherStatuses.ForApproval : CashVoucherStatuses.Posted)) return;
    if (!voucherAction.isReadonly && !(await saveConfirmation.confirm())) return;
    const savedVoucher = voucherAction.isReadonly
      ? voucherAction.existingVoucher
      : await voucherAction.saveForWorkflow();
    if (!savedVoucher) return;
    const query = new URLSearchParams({ sourceVoucherKind: "CV", sourceVoucherId: savedVoucher.id, sourceVoucherNo: savedVoucher.voucherNo });
    const nextHref = `${JournalVoucherHref}/add?${query}`;
    if (savedVoucher.status === CashVoucherStatuses.ForApproval) {
      if (!voucherAction.isReadonly) router.replace(getCashVoucherViewLink(savedVoucher.id));
      showApprovalRequiredToast({ moduleCode: "CV", moduleLabel: "Cash Voucher", documentNo: savedVoucher.voucherNo,
        referenceId: savedVoucher.id, returnTo: nextHref, navigate: router.push });
      return;
    }
    if (savedVoucher.status !== CashVoucherStatuses.Posted) {
      toast.error("The Cash Voucher must be posted before continuing to JV.");
      router.push(getCashVoucherViewLink(savedVoucher.id));
      return;
    }
    const settlement = cashAdvanceProcess.source?.id ? (await cashAdvanceProcess.summary.refetch()).data : undefined;
    if (settlement?.awaitingCheckReleaseDocuments?.some((document) => document.type === "CV" && document.documentId === savedVoucher.id)) {
      if (await cashRelease.releaseForJournal(savedVoucher.id)) {
        router.push(nextHref);
        return;
      }
      toast.error(getJournalVoucherNotReleasedMessage([savedVoucher.voucherNo]));
      if (!voucherAction.isReadonly) router.replace(getCashVoucherViewLink(savedVoucher.id));
      return;
    }
    router.push(nextHref);
  }

  async function handleConfirmSubmit(approveNow = false) {
    if (!isReimbursement) {
      await voucherAction.confirmCashVoucherSubmit(undefined, true, approveNow);
      return;
    }
    const savedVoucher = await voucherAction.confirmCashVoucherSubmit(undefined, false, approveNow);
    if (!savedVoucher) return;
    if (savedVoucher.status === CashVoucherStatuses.Posted) await cashRelease.releaseForJournal(savedVoucher.id);
    router.push(voucherAction.returnLink);
  }
  return (
    <>
      <WorkflowSaveConfirmDialog dialog={saveConfirmation.dialog} />
      <CashVoucherCashReleaseDialog state={cashRelease} />
      <CashVoucherActionHeader
        hasApprovalSetup={voucherAction.hasApprovalSetup}
        approvalAmount={voucherAction.totalDebit}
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
        onConfirmSubmit={handleConfirmSubmit}
        onCopyFrom={voucherAction.handleCopyFrom}
        onCopyFromOpen={voucherAction.refreshCopyFromRecords}
        onCopyFromRefresh={voucherAction.refreshCopyFromRecords}
        onPreview={() => voucherAction.setIsReportPreviewOpen(true)}
        onSaveDraft={() => voucherAction.requestCashVoucherSubmit(CashVoucherStatuses.Draft)}
        onSubmit={() => voucherAction.requestCashVoucherSubmit(voucherAction.hasApprovalSetup ? CashVoucherStatuses.ForApproval : CashVoucherStatuses.Posted)}
        onUpdateStatus={voucherAction.handleUpdateStatus}
        viewActions={cashMenuItems.length > 0 ? (
          <ModuleActionMenu items={cashMenuItems} label={`More actions for cash voucher ${voucherAction.values.voucherNo}`} />
        ) : null}
      />
      {isPettyCashFlow ? (
        <PettyCashWorkflowTracker
          currentStep="CV"
          pcv={pettyCashSource.data?.pcv}
          pcvList={pettyCashSource.data?.pcvs}
          pcr={pettyCashSource.data?.pcr ?? { no: getPettyCashReplenishmentReference(voucherAction.values.voucherReferenceNo) }}
          paymentNo={voucherAction.values.voucherNo}
        />
      ) : isRevolvingFundFlow ? (
        <RevolvingFundWorkflowTracker
          currentStep="CV"
          rf={revolvingFundSource.data?.rf}
          rfList={revolvingFundSource.data?.rfs}
          rfr={revolvingFundSource.data?.rfr ?? { no: getRevolvingFundReplenishmentReference(voucherAction.values.voucherReferenceNo) }}
          paymentNo={voucherAction.values.voucherNo}
        />
      ) : requestForPaymentSource.data ? (
        <ModuleTransactionTracker
          currentStep="CV"
          steps={[
            ...createRequestForPaymentSourceSteps(requestForPaymentSource.data.formValues?.items ?? []),
            {
              code: "RFP",
              label: "Request for Payment",
              documentNo: requestForPaymentSource.data.transactionNo,
              href: getRequestForPaymentViewLink(requestForPaymentSource.data.id),
            },
            {
              code: "CV",
              label: "Cash Voucher",
              documentNo: voucherAction.values.voucherNo || undefined,
              href: voucherAction.existingVoucher?.id ? getCashVoucherViewLink(voucherAction.existingVoucher.id) : undefined,
            },
          ]}
        />
      ) : voucherAction.isReadonly || isCashAdvanceFlow ? (
        <CashVoucherProcessTracker
          tracker={cashAdvanceProcess}
          documentId={voucherAction.existingVoucher?.id}
          voucherNo={voucherAction.values.voucherNo}
          copiedSources={voucherAction.isReadonly ? undefined : copiedProcessSources}
          onCreateJournal={(isCashAdvanceRelease || cashAdvanceProcess.source?.role === "ADVANCE_RELEASE") && !voucherAction.isSubmitting && !linkedJournal.isLoading && !linkedJournal.isError && !linkedJournal.data ? () => void handleCreateJournal() : undefined}
        />
      ) : null}
      <CashVoucherDetailsSection voucherAction={voucherAction} isCashAdvanceFlow={isCashAdvanceFlow} cashAdvanceProcess={cashAdvanceProcess} />
      <CashVoucherApprovalAuditSection
        number={hasCashAdvanceSummary ? 7 : isCashAdvanceFlow || voucherAction.values.fundId ? 6 : 7}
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

function CashVoucherDetailsSection({ voucherAction, isCashAdvanceFlow, cashAdvanceProcess }: { voucherAction: CashVoucherActionPageState; isCashAdvanceFlow: boolean; cashAdvanceProcess: CashAdvanceProcessState }) {
  const values = voucherAction.values;

  return (
    <>
      <CashVoucherDetailsFields
        cashAccountCode={voucherAction.cashAccountCode}
        cashAccountOptions={voucherAction.cashAccountOptions}
        showCashAccount={voucherAction.showCashAccount}
        onCashAccountChange={voucherAction.handleCashAccountChange}
        canAddPartyName={voucherAction.partyStore.permissions.canCreate}
        canAddProjectName={voucherAction.projectStore.permissions.canCreate}
        currencyOptions={voucherAction.currencyOptions}
        errors={voucherAction.errors}
        isExchangeRateLoading={voucherAction.isExchangeRateLoading}
        isReadonly={voucherAction.isReadonly}
        isTransactionNumberReadonly={voucherAction.isTransactionNumberReadonly}
        values={values}
        onOpenPartyNameDrawer={() => voucherAction.setIsPartyNameDrawerOpen(true)}
        onOpenProjectNameDrawer={() => voucherAction.setIsProjectNameDrawerOpen(true)}
        onCurrencyChange={voucherAction.handleCurrencyChange}
        onPartyChange={voucherAction.handlePartyChange}
        onUpdateField={voucherAction.updateField}
      />
      <CashAdvanceVoucherSummarySection tracker={cashAdvanceProcess} documentType="CV" documentId={voucherAction.existingVoucher?.id} status={values.status} entries={values.lineEntries} />
      <CashVoucherReferenceSection recordId={voucherAction.existingVoucher?.id} values={values} number={cashAdvanceProcess.sources.length ? 4 : 3} />
      <CashVoucherEntrySection
        sectionOffset={cashAdvanceProcess.sources.length ? 1 : 0}
        reimbursementReference={values.sourceModule === "CASH_ADVANCE_REIMBURSEMENT" && values.voucherReferenceNo.startsWith("JV:") ? values.voucherReferenceNo : undefined}
        isCashAdvanceFlow={isCashAdvanceFlow || Boolean(values.fundId)}
        fundId={values.fundId}
        currency={voucherAction.values.currency}
        canAddDisbursementType={voucherAction.defaultAccountStore.permissions.canCreate}
        canAddPartyName={voucherAction.partyStore.permissions.canCreate}
        canAddResponsibilityCenter={voucherAction.responsibilityCenterStore.permissions.canCreate}
        defaultAccounts={voucherAction.defaultAccounts}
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
      />
      <PartiesDrawer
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

function PettyCashWorkflowTracker({
  currentStep,
  pcv,
  pcvList = [],
  pcr,
  canCreateReplenishment = false,
  canCreatePayment = false,
  paymentNo,
  payment,
  journalEntryNo,
  onStepClick,
  onCreatePayment,
}: {
  currentStep: "PCV" | "PCR" | "DV" | "CV";
  pcv?: CashVoucherWorkflowDocument;
  pcvList?: PettyCashReplenishmentSourceVoucher[];
  pcr?: CashVoucherWorkflowDocument;
  canCreateReplenishment?: boolean;
  canCreatePayment?: boolean;
  paymentNo?: string;
  payment?: CashVoucherWorkflowDocument & { kind: "CV" | "DV" };
  journalEntryNo?: string | null;
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
  onCreatePayment?: (kind: "CV" | "DV") => void;
}) {
  const pcrSource = pcv?.id ? new URLSearchParams({ sourcePcvId: pcv.id, ...(pcv.no ? { sourcePcvNo: pcv.no } : {}) }) : null;
  const paymentSource = pcr?.id ? new URLSearchParams({ sourcePcrId: pcr.id, ...(pcr.no ? { sourcePcrNo: pcr.no } : {}) }) : null;
  const pcrAddHref = pcrSource ? `${PettyCashReplenishmentAddLink}?${pcrSource}` : undefined;
  const dvAddHref = paymentSource ? `${DisbursementVoucherAddLink}?${paymentSource}` : undefined;
  const cvAddHref = paymentSource ? `${CashVoucherAddLink}?${paymentSource}` : undefined;
  const paymentStep = currentStep === "DV" || currentStep === "CV" ? currentStep : (payment?.kind ?? "DV/CV");
  const paymentHref = payment?.id
    ? payment.kind === "CV"
      ? getCashVoucherViewLink(payment.id)
      : getDisbursementVoucherViewLink(payment.id)
    : canCreatePayment
      ? (dvAddHref ?? DisbursementVoucherAddLink)
      : undefined;

  return (
    <ModuleTransactionTracker
      showAllSteps
      label="Petty cash workflow"
      currentStep={currentStep}
      onStepClick={
        onStepClick || onCreatePayment
          ? (step) => {
              if ((step.code === "DV" || step.code === "CV") && canCreatePayment && !payment?.id && onCreatePayment) {
                onCreatePayment(step.code);
                return;
              }
              onStepClick?.(step);
            }
          : undefined
      }
      steps={[
        createPettyCashVoucherStep(currentStep, pcv, pcvList),
        {
          code: "PCR",
          label: "Petty Cash Replenishment",
          documentNo: pcr?.no,
          href:
            currentStep !== "PCR" && pcr?.id
              ? getPettyCashReplenishmentViewLink(pcr.id)
              : canCreateReplenishment
                ? (pcrAddHref ?? PettyCashReplenishmentAddLink)
                : undefined,
        },
        ...(paymentStep === "DV/CV"
          ? [
              { code: "DV", label: "Disbursement Voucher", href: canCreatePayment ? (dvAddHref ?? DisbursementVoucherAddLink) : undefined },
              {
                code: "CV",
                label: "Cash Voucher",
                href: canCreatePayment ? (cvAddHref ?? CashVoucherAddLink) : undefined,
                alternativeToPrevious: true,
              },
            ]
          : [
              {
                code: paymentStep,
                label: paymentStep === "DV" ? "Disbursement Voucher" : "Cash Voucher",
                documentNo: payment?.no ?? paymentNo,
                href: paymentHref,
              },
            ]),
        ...(journalEntryNo && paymentHref
          ? [{ code: "JE", label: "Journal Entry via CV/DV", documentNo: `JE No. ${journalEntryNo}`, href: paymentHref }]
          : []),
      ]}
    />
  );
}

function RevolvingFundWorkflowTracker({
  currentStep,
  rf,
  rfList = [],
  rfr,
  payment,
  paymentNo,
  canCreateReplenishment = false,
  canCreatePayment = false,
  onStepClick,
  onCreatePayment,
}: {
  currentStep: "RF" | "RFR" | "DV" | "CV";
  rf?: CashVoucherWorkflowDocument;
  rfList?: RevolvingFundReplenishmentSourceFund[];
  rfr?: CashVoucherWorkflowDocument;
  payment?: CashVoucherWorkflowDocument & { kind: "CV" | "DV" };
  paymentNo?: string;
  canCreateReplenishment?: boolean;
  canCreatePayment?: boolean;
  onStepClick?: (step: ModuleTransactionTrackerStep) => void;
  onCreatePayment?: (kind: "CV" | "DV") => void;
}) {
  const replenishmentSource = rf?.id ? new URLSearchParams({ sourceRfId: rf.id, ...(rf.no ? { sourceRfNo: rf.no } : {}) }) : null;
  const paymentSource = rfr?.id ? new URLSearchParams({ sourceRfrId: rfr.id, ...(rfr.no ? { sourceRfrNo: rfr.no } : {}) }) : null;
  const replenishmentAddHref = replenishmentSource
    ? `${RevolvingFundReplenishmentAddLink}?${replenishmentSource}`
    : RevolvingFundReplenishmentAddLink;
  const paymentStep = currentStep === "DV" || currentStep === "CV" ? currentStep : (payment?.kind ?? "DV/CV");
  const paymentHref = payment?.id
    ? payment.kind === "CV"
      ? getCashVoucherViewLink(payment.id)
      : getDisbursementVoucherViewLink(payment.id)
    : canCreatePayment
      ? `${DisbursementVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}`
      : undefined;

  return (
    <ModuleTransactionTracker
      showAllSteps
      label="Revolving fund workflow"
      currentStep={currentStep}
      onStepClick={
        onStepClick || onCreatePayment
          ? (step) => {
              if ((step.code === "DV" || step.code === "CV") && canCreatePayment && !payment?.id && onCreatePayment) {
                onCreatePayment(step.code);
                return;
              }
              onStepClick?.(step);
            }
          : undefined
      }
      steps={[
        {
          code: "RF",
          label: "Revolving Fund",
          documentNo: rf?.no,
          href: currentStep !== "RF" && rf?.id ? getRevolvingFundViewLink(rf.id) : undefined,
          transactions: rfList.map((fund) => ({
            documentNo: fund.no ?? "",
            href: fund.id ? getRevolvingFundViewLink(fund.id) : undefined,
          })),
        },
        {
          code: "RFR",
          label: "Revolving Fund Replenishment",
          documentNo: rfr?.no,
          href:
            currentStep !== "RFR" && rfr?.id
              ? getRevolvingFundReplenishmentViewLink(rfr.id)
              : canCreateReplenishment
                ? replenishmentAddHref
                : undefined,
        },
        ...(paymentStep === "DV/CV"
          ? [
              {
                code: "DV",
                label: "Disbursement Voucher",
                href: canCreatePayment ? `${DisbursementVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}` : undefined,
              },
              {
                code: "CV",
                label: "Cash Voucher",
                href: canCreatePayment ? `${CashVoucherAddLink}${paymentSource ? `?${paymentSource}` : ""}` : undefined,
                alternativeToPrevious: true,
              },
            ]
          : [
              {
                code: paymentStep,
                label: paymentStep === "DV" ? "Disbursement Voucher" : "Cash Voucher",
                documentNo: payment?.no ?? paymentNo,
                href: paymentHref,
              },
            ]),
      ]}
    />
  );
}
