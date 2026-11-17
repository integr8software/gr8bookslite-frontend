"use client";
import { CashAdvanceDuplicateReleaseDialog } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceDuplicateReleaseDialog";

import { Suspense, type ReactNode } from "react";

import {
  CashVoucherCopySources,
  CashVoucherStatuses,
  getCashVoucherViewLink,
  CashVoucherAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { useCashVoucherActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherActionPage";
import type {
  CashVoucherActionPageState,
  CashVoucherWorkflowDocument,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/project-maintenance/ProjectMaintenanceDrawer";
import { CashVoucherActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/action/CashVoucherActionHeader";
import { CashVoucherProcessTracker } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/action/CashVoucherProcessTracker";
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

import { ModuleStickyActionHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStickyActionHeader";

import { useRouter } from "next/navigation";

import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import toast from "react-hot-toast";
import {
  getPettyCashReplenishmentReference,
  getRevolvingFundReplenishmentReference,
  getCashAdvanceReference,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherData";
import {
  usePettyCashWorkflowSource,
  useRevolvingFundWorkflowSource,
  useCashAdvanceWorkflowSource,
  useCashAdvanceWorkflowJournal,
} from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherWorkflowSources";

import {
  DisbursementVoucherAddLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";

import {
  PettyCashReplenishmentAddLink,
  getPettyCashReplenishmentViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";

import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import {
  ModuleTransactionTracker,
  type ModuleTransactionTrackerStep,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

import {
  RevolvingFundReplenishmentAddLink,
  getRevolvingFundReplenishmentViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";

import { getRevolvingFundViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";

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
  const cashAdvanceSource = useCashAdvanceWorkflowSource(voucherAction.values.voucherReferenceNo, voucherAction.sourceCaNo, { type: "CV", id: voucherAction.existingVoucher?.id });
  const linkedJournal = useCashAdvanceWorkflowJournal("CV", voucherAction.existingVoucher?.id ?? "");
  const isPettyCashFlow = Boolean(voucherAction.sourcePcrId || getPettyCashReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isRevolvingFundFlow = Boolean(voucherAction.sourceRfrId || getRevolvingFundReplenishmentReference(voucherAction.values.voucherReferenceNo));
  const isReimbursement = voucherAction.values.referenceModule === "Cash Advance Reimbursement";
  const isCashAdvanceRelease = !isReimbursement && Boolean(voucherAction.sourceCaNo || getCashAdvanceReference(voucherAction.values.voucherReferenceNo));
  const isCashAdvanceFlow = isCashAdvanceRelease || isReimbursement;
  async function handleCreateJournal() {
    if (voucherAction.isSubmitting) return;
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
    router.push(nextHref);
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
      ) : isRevolvingFundFlow ? (
        <RevolvingFundWorkflowTracker
          currentStep="CV"
          rf={revolvingFundSource.data?.rf}
          rfr={revolvingFundSource.data?.rfr ?? { no: getRevolvingFundReplenishmentReference(voucherAction.values.voucherReferenceNo) }}
          paymentNo={voucherAction.values.voucherNo}
        />
      ) : voucherAction.isReadonly ? (
        <CashVoucherProcessTracker
          documentId={voucherAction.existingVoucher?.id}
          voucherNo={voucherAction.values.voucherNo}
        />
      ) : isCashAdvanceRelease ? (
        <CashAdvanceWorkflowTracker
          currentStep="CV"
          cashAdvance={cashAdvanceSource.data ?? { no: voucherAction.sourceCaNo || getCashAdvanceReference(voucherAction.values.voucherReferenceNo) }}
          payment={{ id: voucherAction.existingVoucher?.id, no: voucherAction.values.voucherNo, kind: "CV" }}
          journalVoucher={linkedJournal.data ?? undefined}
          canCreateJournal={!voucherAction.isSubmitting && !linkedJournal.isLoading && !linkedJournal.isError && !linkedJournal.data &&
            (!voucherAction.isReadonly || voucherAction.existingVoucher?.status === CashVoucherStatuses.Posted || voucherAction.existingVoucher?.status === CashVoucherStatuses.ForApproval)}
          onCreateJournal={() => void handleCreateJournal()}
        />
      ) : null}
      </ModuleStickyActionHeader>
      <CashVoucherDetailsSection voucherAction={voucherAction} isCashAdvanceFlow={isCashAdvanceFlow} />
      <CashVoucherApprovalAuditSection
        number={isCashAdvanceFlow ? 6 : 7}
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

function CashVoucherDetailsSection({ voucherAction, isCashAdvanceFlow }: { voucherAction: CashVoucherActionPageState; isCashAdvanceFlow: boolean }) {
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
        reimbursementReference={values.referenceModule === "Cash Advance Reimbursement" && values.voucherReferenceNo.startsWith("JV:") ? values.voucherReferenceNo : undefined}
        isCashAdvanceFlow={isCashAdvanceFlow}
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

function PettyCashWorkflowTracker({
  currentStep,
  pcv,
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
        {
          code: "PCV",
          label: "Petty Cash Voucher",
          documentNo: pcv?.no,
          href: currentStep !== "PCV" && pcv?.id ? getPettyCashVoucherViewLink(pcv.id) : undefined,
        },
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

function CashAdvanceWorkflowTracker({
  currentStep,
  cashAdvance,
  payment,
  journalVoucher,
  canCreatePayment = false,
  canCreateCv = canCreatePayment,
  canCreateDv = canCreatePayment,
  canCreateJournal = false,
  onCreatePayment,
  onCreateJournal,
}: {
  currentStep: "CA" | "CV" | "DV" | "JV";
  cashAdvance?: CashVoucherWorkflowDocument;
  payment?: CashVoucherWorkflowDocument & { kind: "CV" | "DV" };
  journalVoucher?: CashVoucherWorkflowDocument;
  canCreatePayment?: boolean;
  canCreateCv?: boolean;
  canCreateDv?: boolean;
  canCreateJournal?: boolean;
  onCreatePayment?: (kind: "CV" | "DV") => void;
  onCreateJournal?: () => void;
}) {
  const router = useRouter();
  const paymentKind = currentStep === "CV" || currentStep === "DV" ? currentStep : (payment?.kind ?? "DV/CV");
  const sourceCaQuery = cashAdvance?.no ? new URLSearchParams({ sourceCaNo: cashAdvance.no }) : null;
  const paymentHref = payment?.id
    ? payment.kind === "CV"
      ? getCashVoucherViewLink(payment.id)
      : getDisbursementVoucherViewLink(payment.id)
    : undefined;
  const sourceVoucherQuery =
    payment?.id && payment.no
      ? new URLSearchParams({ sourceVoucherKind: payment.kind, sourceVoucherId: payment.id, sourceVoucherNo: payment.no })
      : null;

  return (
    <ModuleTransactionTracker
      label="Cash advance workflow"
      currentStep={currentStep}
      onStepClick={
        (canCreatePayment && onCreatePayment) || (canCreateJournal && onCreateJournal)
          ? (step) => {
              if (step.code === "JV" && canCreateJournal && onCreateJournal && !journalVoucher?.id) onCreateJournal();
              else if (((step.code === "DV" && canCreateDv) || (step.code === "CV" && canCreateCv)) && onCreatePayment && !payment?.id)
                onCreatePayment(step.code as "DV" | "CV");
              else if (step.href) router.push(step.href);
            }
          : undefined
      }
      steps={[
        {
          code: "CA",
          label: "Cash Advance",
          documentNo: cashAdvance?.no,
          href: currentStep !== "CA" && cashAdvance?.id ? getCashAdvanceViewLink(cashAdvance.id) : undefined,
        },
        ...(paymentKind === "DV/CV"
          ? [
              {
                code: "DV",
                label: "Disbursement Voucher",
                href:
                  currentStep === "CA" && canCreateDv
                    ? `${DisbursementVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}`
                    : undefined,
              },
              {
                code: "CV",
                label: "Cash Voucher",
                href: currentStep === "CA" && canCreateCv ? `${CashVoucherAddLink}${sourceCaQuery ? `?${sourceCaQuery}` : ""}` : undefined,
                alternativeToPrevious: true,
              },
            ]
          : [
              {
                code: paymentKind,
                label: paymentKind === "DV" ? "Disbursement Voucher" : "Cash Voucher",
                documentNo: payment?.no,
                href: currentStep !== paymentKind ? paymentHref : undefined,
              },
            ]),
        {
          code: "JV",
          label: "Journal Voucher",
          documentNo: journalVoucher?.no,
          href:
            currentStep !== "JV" && journalVoucher?.id
              ? `${JournalVoucherHref}/view/${journalVoucher.id}`
              : canCreateJournal && onCreateJournal
                ? `${JournalVoucherHref}/add`
                : canCreateJournal && sourceVoucherQuery
                  ? `${JournalVoucherHref}/add?${sourceVoucherQuery}`
                  : undefined,
        },
      ]}
    />
  );
}
