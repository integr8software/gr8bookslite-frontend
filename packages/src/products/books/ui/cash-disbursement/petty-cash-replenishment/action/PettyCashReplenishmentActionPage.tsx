"use client";
import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  PettyCashReplenishmentLink,
  PettyCashReplenishmentStatuses,
  getPettyCashReplenishmentViewLink,
  PettyCashReplenishmentAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePettyCashReplenishmentActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentActionPage";
import { usePettyCashReplenishmentApprovalActions } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentApprovalActions";
import { usePettyCashReplenishmentConfirmation } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentConfirmation";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import type {
  PettyCashReplenishmentActionMode,
  PettyCashReplenishmentConfirmationAction,
  PettyCashReplenishmentStatus,
  PettyCashReplenishmentWorkflowDocument,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { PettyCashReplenishmentActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentActionHeader";
import { PettyCashReplenishmentApprovalDetail } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentApprovalDetail";
import { PettyCashReplenishmentFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentFileAttachmentFields";
import { PettyCashReplenishmentDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentDetailsFields";
import { PettyCashReplenishmentEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntrySection";
import { TransactionActionPageSkeleton } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionActionPageSkeleton";
import { PettyCashReplenishmentNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentNotFound";
import { PettyCashReplenishmentReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/reports/PettyCashReplenishmentReportPreview";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceDrawer";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useFormSignatories } from "@gr8books/frontend/shared/hooks/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { ModuleScopePcv } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/usePettyCashVoucherApprovalAudit";
import { ModuleScopePcr, usePettyCashReplenishmentApprovalAudit } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentApprovalAudit";

import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import {
  CashVoucherAddLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import {
  DisbursementVoucherAddLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { useWorkflowSaveConfirmation } from "@gr8books/frontend/products/books/hooks/approval-management/useWorkflowSaveConfirmation";
import { WorkflowSaveConfirmDialog } from "@gr8books/frontend/products/books/ui/transaction-screen/WorkflowSaveConfirmDialog";
import { useCashVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucher";
import { useDisbursementVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucher";
import { getPettyCashReplenishmentReference } from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";

import {
  ModuleTransactionTracker,
  type ModuleTransactionTrackerStep,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function PettyCashReplenishmentActionPage({ mode }: { mode: PettyCashReplenishmentActionMode }) {
  // Search params are read during render; the boundary shows the page skeleton meanwhile (same as Purchase Request).
  return (
    <Suspense fallback={<TransactionActionPageSkeleton />}>
      <PettyCashReplenishmentActionPageContent mode={mode} />
    </Suspense>
  );
}

function PettyCashReplenishmentActionPageContent({ mode }: { mode: PettyCashReplenishmentActionMode }) {
  const router = useRouter();
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isSupplierDrawerOpen, setIsSupplierDrawerOpen] = useState(false);
  const [pendingSupplierEntryId, setPendingSupplierEntryId] = useState<string | null>(null);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterEntryId, setPendingResponsibilityCenterEntryId] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<PettyCashReplenishmentConfirmationAction | null>(null);
  const [approvalRemarks, setApprovalRemarks] = useState("");
  const partyStore = usePartyManagementStore();
  const projectStore = useProjectMaintenanceStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const page = usePettyCashReplenishmentActionPage({
    mode,
    onSaved: () => router.push(PettyCashReplenishmentLink),
  });
  const cashVouchers = useCashVoucherStore((state) => state.vouchers);
  const disbursementVouchers = useDisbursementVoucherStore((state) => state.vouchers);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const companyQuery = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined);
  const company = companyQuery.data;
  const { signatories } = useFormSignatories(ModuleScopePcr);
  const hasApprovalSetup = useHasActiveApprovalWorkflow(ModuleScopePcr);
  const approvalActions = usePettyCashReplenishmentApprovalActions();
  const { approvalHistory, approvalTransaction, auditTrail } = usePettyCashReplenishmentApprovalAudit(page.record);
  const confirmationActions = usePettyCashReplenishmentConfirmation({
    approvalActions,
    approvalTransaction,
    hasApprovalSetup,
    page,
  });
  const firstPettyCashVoucher = page.values.entries.find((entry) => entry.pettyCashVoucherId || entry.pettyCashNo);
  const sourcePettyCashVoucherId = firstPettyCashVoucher?.pettyCashVoucherId || page.sourcePcvId;
  const sourcePettyCashVoucherNo = firstPettyCashVoucher?.pettyCashNo || page.sourcePcvNo;
  const linkedDisbursementVoucher = disbursementVouchers.find((voucher) =>
    page.record?.transactionNo && getPettyCashReplenishmentReference(voucher.voucherReferenceNo).toLowerCase() === page.record.transactionNo.toLowerCase(),
  );
  const linkedCashVoucher = cashVouchers.find((voucher) =>
    page.record?.transactionNo && getPettyCashReplenishmentReference(voucher.voucherReferenceNo).toLowerCase() === page.record.transactionNo.toLowerCase(),
  );
  const linkedPayment = linkedDisbursementVoucher
    ? { id: linkedDisbursementVoucher.id, no: linkedDisbursementVoucher.voucherNo, kind: "DV" as const }
    : linkedCashVoucher
      ? { id: linkedCashVoucher.id, no: linkedCashVoucher.voucherNo, kind: "CV" as const }
      : undefined;
  const saveConfirmation = useWorkflowSaveConfirmation({ moduleCode: ModuleScopePcr, amount: page.totals.totalAmount, documentLabel: "petty cash replenishment", completedVerb: "approve" });
  async function saveDraftBeforeLeaving() {
    if (!page.record) {
      page.draft.clearDraft();
      return undefined;
    }
    if (page.record.status === PettyCashReplenishmentStatuses.Draft && page.isDirty) {
      return await page.saveForWorkflow(PettyCashReplenishmentStatuses.Draft);
    }
    return page.record;
  }
  async function handleBack() {
    if (page.isSubmitting) return;
    const savedPcr = await saveDraftBeforeLeaving();
    if (page.record && !savedPcr) return;
    router.push(PettyCashReplenishmentLink);
  }
  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if ((step.code === "CV" || step.code === "DV") && step.href) {
      router.push(step.href);
      return;
    }
    if (step.code !== ModuleScopePcv || page.isSubmitting) return;
    if (!sourcePettyCashVoucherId) {
      toast.error("Copy from a Petty Cash Voucher before navigating to its source.");
      return;
    }
    const savesDraft = page.record?.status === PettyCashReplenishmentStatuses.Draft && page.isDirty;
    if (savesDraft && !(await saveConfirmation.confirm({ asDraft: true }))) return;
    const savedPcr = await saveDraftBeforeLeaving();
    if (page.record && !savedPcr) return;
    const target = new URL(step.href ?? getPettyCashVoucherViewLink(sourcePettyCashVoucherId), window.location.origin);
    if (savedPcr) {
      target.searchParams.set("workflowPcrId", savedPcr.id);
      target.searchParams.set("workflowPcrNo", savedPcr.transactionNo);
    }
    router.push(`${target.pathname}${target.search}`);
  }
  async function handleCreatePayment(kind: "CV" | "DV") {
    if (page.isSubmitting) return;
    if (!firstPettyCashVoucher) {
      toast.error("Copy from a Petty Cash Voucher before creating a payment.");
      return;
    }
    if (!page.isReadonly && !(await saveConfirmation.confirm())) return;
    const savedPcr = page.isReadonly
      ? page.record
      : await page.saveForWorkflow(PettyCashReplenishmentStatuses.ForApproval);
    if (!savedPcr) return;
    const query = new URLSearchParams({ sourcePcrId: savedPcr.id, sourcePcrNo: savedPcr.transactionNo });
    const nextHref = `${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${query.toString()}`;
    if (savedPcr.status === PettyCashReplenishmentStatuses.ForApproval) {
      if (!page.record) router.replace(getPettyCashReplenishmentViewLink(savedPcr.id));
      showApprovalRequiredToast({
        moduleCode: ModuleScopePcr,
        moduleLabel: "Petty Cash Replenishment",
        documentNo: savedPcr.transactionNo,
        referenceId: savedPcr.id,
        returnTo: nextHref,
        navigate: router.push,
      });
      return;
    }
    if (savedPcr.status !== PettyCashReplenishmentStatuses.Approved) {
      toast.error("Save this Petty Cash Replenishment before creating a payment.");
      return;
    }
    router.push(nextHref);
  }
  async function handleConfirmStatusAction() {
    if (!confirmation) return;
    const isSuccessful = await confirmationActions.execute(confirmation, approvalRemarks);
    // Close on failure too: the error toast says what to fix; approval remarks are kept for a retry.
    if (isSuccessful) if (confirmation === "approve" || confirmation === "disapprove") setApprovalRemarks("");
    setConfirmation(null);
  }
  if (page.isRecordLoading) return <TransactionActionPageSkeleton />;
  if (page.isRecordMissing) return <PettyCashReplenishmentNotFound />;
  function handleCreateParty(record: PartyInformationRecord) {
    page.selectParty(record.partyCodeNo, getPartyDisplayName(record), record);
    setIsPartyDrawerOpen(false);
  }
  function handleOpenSupplierDrawer(rowId: string) {
    setPendingSupplierEntryId(rowId);
    setIsSupplierDrawerOpen(true);
  }
  function handleCreateSupplier(record: PartyInformationRecord) {
    if (pendingSupplierEntryId) {
      page.updateEntry(pendingSupplierEntryId, {
        employee: getPartyDisplayName(record),
        supplierCode: record.partyCodeNo,
        supplierName: getPartyDisplayName(record),
      });
    }
    setPendingSupplierEntryId(null);
    setIsSupplierDrawerOpen(false);
  }
  function handleOpenResponsibilityCenterDrawer(rowId: string) {
    setPendingResponsibilityCenterEntryId(rowId);
    setIsResponsibilityCenterDrawerOpen(true);
  }
  return (
    <>
      <WorkflowSaveConfirmDialog dialog={saveConfirmation.dialog} />
      <section className="grid gap-5">
        <PettyCashReplenishmentActionHeader
          canDecideApproval={Boolean(approvalTransaction?.canUpdateStatus)}
          confirmation={confirmation}
          hasApprovalSetup={hasApprovalSetup}
          isApprovalActionPending={approvalActions.isPending}
          page={page}
          onConfirm={handleConfirmStatusAction}
          onConfirmationChange={setConfirmation}
          onPreview={() => page.setIsPreviewOpen(true)}
          onBack={handleBack}
          approvalRemarks={approvalRemarks}
          onApprovalRemarksChange={setApprovalRemarks}
        />
        <PettyCashWorkflowTracker
          currentStep={ModuleScopePcr}
          pcv={sourcePettyCashVoucherId ? { id: sourcePettyCashVoucherId, no: sourcePettyCashVoucherNo } : undefined}
          pcr={{ id: page.record?.id, no: page.values.transactionNo }}
          payment={linkedPayment}
          canCreatePayment={!linkedPayment}
          onStepClick={handleTrackerStepClick}
          onCreatePayment={handleCreatePayment}
        />
        <PettyCashReplenishmentDetailsFields
          canAddPartyName={partyStore.permissions.canCreate}
          canAddProjectName={projectStore.permissions.canCreate}
          canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
          page={page}
          onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
          onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
          onOpenResponsibilityCenterDrawer={() => {
            setPendingResponsibilityCenterEntryId(null);
            setIsResponsibilityCenterDrawerOpen(true);
          }}
        />
        <PettyCashReplenishmentEntrySection
          canAddSupplierName={partyStore.permissions.canCreate}
          page={page}
          onOpenSupplierDrawer={handleOpenSupplierDrawer}
          onOpenResponsibilityCenterDrawer={handleOpenResponsibilityCenterDrawer}
        />
        <TransactionSection collapsible number={6} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleName="Petty Cash Replenishment" recordId={page.record?.id} isUnsaved={!page.record?.id}
            attachments={<PettyCashReplenishmentFileAttachmentFields page={page} />}
            approvalDetails={hasApprovalSetup && page.values.status === PettyCashReplenishmentStatuses.ForApproval && approvalTransaction ?
              <PettyCashReplenishmentApprovalDetail
                hasApprovalSetup={hasApprovalSetup}
                isActionPending={approvalActions.isPending}
                onRequestConfirmation={(action, remarks) => {
                  if (remarks !== undefined) setApprovalRemarks(remarks);
                  setConfirmation(action);
                }}
                status={page.values.status as PettyCashReplenishmentStatus}
                transaction={approvalTransaction}
              /> : undefined
            }
            approvalHistory={approvalHistory}
            auditTrail={auditTrail}
          />
        </TransactionSection>
      </section>
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Employee"
        title="Add Custodian Name"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={handleCreateParty}
      />
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isSupplierDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Vendor"
        title="Add Supplier"
        onAddRecord={partyStore.addRecord}
        onClose={() => {
          setPendingSupplierEntryId(null);
          setIsSupplierDrawerOpen(false);
        }}
        onCreateParty={handleCreateSupplier}
      />
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => {
          setPendingResponsibilityCenterEntryId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
        onSaved={(center) => {
          if (pendingResponsibilityCenterEntryId) {
            page.updateEntry(pendingResponsibilityCenterEntryId, {
              responsibilityCenterCode: center.code,
              responsibilityCenterName: center.name,
            });
          } else {
            page.updateField("responsibilityCenterCode", center.code);
            page.updateField("responsibilityCenter", center.name);
          }
          setPendingResponsibilityCenterEntryId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
      />
      <ProjectMaintenanceDrawer
        isOpen={!page.isReadonly && isProjectDrawerOpen}
        mode="add"
        onClose={() => setIsProjectDrawerOpen(false)}
        onSaved={(project) => {
          page.updateField("projectCode", project.projectCode);
          page.updateField("projectName", project.projectName);
          page.updateField("projectId", project.id);
          setIsProjectDrawerOpen(false);
        }}
      />
      <PettyCashReplenishmentReportPreview
        isOpen={page.isPreviewOpen}
        onClose={() => page.setIsPreviewOpen(false)}
        page={page}
        signatories={signatories}
        company={company}
        branchUnitId={activeBranchId}
      />
    </>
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
  currentStep: typeof ModuleScopePcv | typeof ModuleScopePcr | "DV" | "CV";
  pcv?: PettyCashReplenishmentWorkflowDocument;
  pcr?: PettyCashReplenishmentWorkflowDocument;
  canCreateReplenishment?: boolean;
  canCreatePayment?: boolean;
  paymentNo?: string;
  payment?: PettyCashReplenishmentWorkflowDocument & { kind: "CV" | "DV" };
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
          code: ModuleScopePcv,
          label: "Petty Cash Voucher",
          documentNo: pcv?.no,
          href: currentStep !== ModuleScopePcv && pcv?.id ? getPettyCashVoucherViewLink(pcv.id) : undefined,
        },
        {
          code: ModuleScopePcr,
          label: "Petty Cash Replenishment",
          documentNo: pcr?.no,
          href:
            currentStep !== ModuleScopePcr && pcr?.id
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
