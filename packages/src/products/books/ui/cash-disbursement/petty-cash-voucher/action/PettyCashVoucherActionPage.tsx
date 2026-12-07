"use client";
import { useWorkflowSaveConfirmation } from "@gr8books/frontend/products/books/hooks/approval-management/useWorkflowSaveConfirmation";
import { WorkflowSaveConfirmDialog } from "@gr8books/frontend/products/books/ui/transaction-screen/WorkflowSaveConfirmDialog";
import { useRelatedPettyCashReplenishment } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/useRelatedPettyCashReplenishment";

import toast from "react-hot-toast";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PettyCashVoucherLink, PettyCashVoucherStatuses, getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { createEwtOptions, createVatOptions } from "@gr8books/frontend/shared/data/tax/TaxData";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { usePettyCashVoucherActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/usePettyCashVoucherActionPage";
import { usePettyCashVoucherCopyFrom } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/usePettyCashVoucherCopyFrom";
import { usePettyCashVoucherConfirmation } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/usePettyCashVoucherConfirmation";
import { usePettyCashVoucherApprovalActions } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/usePettyCashVoucherApprovalActions";
import { usePettyCashVoucherActionHandlers } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/usePettyCashVoucherActionHandlers";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useDisbursementTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementType";
import { useProjectMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import type {
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherFormMode,
  PettyCashVoucherStatus,
  PettyCashVoucherWorkflowDocument,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { DisbursementTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PartyManagementDrawer } from "@gr8books/frontend/products/books/ui/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceDrawer";
import { FundMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/fund-maintenance/FundMaintenanceDrawer";
import { useFundMaintenancePermissions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundMaintenancePermissions";
import { FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { useQueryClient } from "@tanstack/react-query";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { PettyCashVoucherActionHeader } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherActionHeader";
import { PettyCashVoucherDetailsFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherDetailsFields";
import { PettyCashVoucherFileAttachmentFields } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherFileAttachmentFields";
import { PettyCashVoucherApprovalDetail } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherApprovalDetail";
import { PettyCashVoucherEntrySection } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-voucher/entries/PettyCashVoucherEntrySection";
import { TransactionActionPageSkeleton } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionActionPageSkeleton";
import { PettyCashVoucherNotFound } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherNotFound";
import { PettyCashVoucherReportPreview } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-voucher/reports/PettyCashVoucherReportPreview";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { ModuleScopePcv, usePettyCashVoucherApprovalAudit } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/usePettyCashVoucherApprovalAudit";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useFormSignatories } from "@gr8books/frontend/shared/hooks/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@gr8books/frontend/platform/hooks/workspace/companies/useWorkspaceCompanyRecord";

import { PettyCashReplenishmentAddLink, PettyCashReplenishmentStatuses, getPettyCashReplenishmentViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { useCashVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucher";
import { useDisbursementVoucherStore } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucher";

import {
  CashVoucherStatuses,
  CashVoucherAddLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import {
  DisbursementVoucherStatuses,
  DisbursementVoucherAddLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { getPettyCashReplenishmentReference } from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";

import {
  ModuleTransactionTracker,
  type ModuleTransactionTrackerStep,
} from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function PettyCashVoucherActionPage({ mode }: { mode?: PettyCashVoucherFormMode } = {}) {
  const router = useRouter();
  const hasApprovalSetup = useHasActiveApprovalWorkflow(ModuleScopePcv);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<PettyCashVoucherConfirmationAction | null>(null);
  const [approvalRemarks, setApprovalRemarks] = useState("");
  const partyStore = usePartyManagementStore();
  const disbursementTypeStore = useDisbursementTypeStore(undefined, { kind: "disbursement" });
  const projectStore = useProjectMaintenanceStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const vatOptions = useMemo(() => createVatOptions(taxCodes), [taxCodes]);
  const ewtOptions = useMemo(() => createEwtOptions(taxCodes.filter((tax) => tax.taxType.trim().toUpperCase() === "EWT")), [taxCodes]);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const page = usePettyCashVoucherActionPage({ mode, onSaved: () => router.push(PettyCashVoucherLink) });
  const queryClient = useQueryClient();
  const [isFundDrawerOpen, setIsFundDrawerOpen] = useState(false);
  const fundPermissions = useFundMaintenancePermissions(!page.isReadonly);
  const relatedPcrQuery = useRelatedPettyCashReplenishment(page.record?.id, activeCompanyId, activeBranchId);
  const relatedPcr = relatedPcrQuery.data?.data.find((record) => record.status !== PettyCashReplenishmentStatuses.Cancelled);
  const cashVouchers = useCashVoucherStore((state) => state.vouchers);
  const disbursementVouchers = useDisbursementVoucherStore((state) => state.vouchers);
  const linkedDisbursementVoucher = disbursementVouchers.find((voucher) =>
    relatedPcr && voucher.status !== DisbursementVoucherStatuses.Cancelled &&
    getPettyCashReplenishmentReference(voucher.voucherReferenceNo).toLowerCase() === relatedPcr.transactionNo.toLowerCase(),
  );
  const linkedCashVoucher = cashVouchers.find((voucher) =>
    relatedPcr && voucher.status !== CashVoucherStatuses.Cancelled &&
    getPettyCashReplenishmentReference(voucher.voucherReferenceNo).toLowerCase() === relatedPcr.transactionNo.toLowerCase(),
  );
  const postedDisbursementVoucher = linkedDisbursementVoucher?.status === DisbursementVoucherStatuses.Posted ? linkedDisbursementVoucher : undefined;
  const postedCashVoucher = linkedCashVoucher?.status === CashVoucherStatuses.Posted ? linkedCashVoucher : undefined;
  const linkedPayment = postedDisbursementVoucher?.journalEntryNo
    ? { id: postedDisbursementVoucher.id, no: postedDisbursementVoucher.voucherNo, kind: "DV" as const }
    : postedCashVoucher?.journalEntryNo
      ? { id: postedCashVoucher.id, no: postedCashVoucher.voucherNo, kind: "CV" as const }
      : postedDisbursementVoucher
        ? { id: postedDisbursementVoucher.id, no: postedDisbursementVoucher.voucherNo, kind: "DV" as const }
        : postedCashVoucher
          ? { id: postedCashVoucher.id, no: postedCashVoucher.voucherNo, kind: "CV" as const }
          : linkedDisbursementVoucher
            ? { id: linkedDisbursementVoucher.id, no: linkedDisbursementVoucher.voucherNo, kind: "DV" as const }
            : linkedCashVoucher
              ? { id: linkedCashVoucher.id, no: linkedCashVoucher.voucherNo, kind: "CV" as const }
              : undefined;
  const journalEntryNo = postedDisbursementVoucher?.journalEntryNo ?? postedCashVoucher?.journalEntryNo;
  const copyFrom = usePettyCashVoucherCopyFrom(page);
  const approvalActions = usePettyCashVoucherApprovalActions();
  const actionHandlers = usePettyCashVoucherActionHandlers({
    ewtOptions,
    page,
    responsibilityCenters: responsibilityCenterStore.centers,
    taxCodes,
    vatOptions,
  });
  async function handleConfirmStatusAction() {
    if (!confirmation) return;
    const isSuccessful = await confirmationActions.execute(confirmation, approvalRemarks);
    // Close on failure too: the error toast says what to fix; approval remarks are kept for a retry.
    if (isSuccessful) if (confirmation === "approve" || confirmation === "disapprove") setApprovalRemarks("");
    setConfirmation(null);
  }
  const { approvalHistory, approvalTransaction, auditTrail } = usePettyCashVoucherApprovalAudit(page.record);
  const confirmationActions = usePettyCashVoucherConfirmation({ approvalActions, approvalTransaction, hasApprovalSetup, page });
  const company = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined).data;
  const { signatories } = useFormSignatories(ModuleScopePcv);
  const saveConfirmation = useWorkflowSaveConfirmation({ moduleCode: ModuleScopePcv, amount: page.totals.disburseAmount, documentLabel: "petty cash voucher", completedVerb: "approve" });
  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if (step.code === ModuleScopePcv || page.isSubmitting) return;
    if ((step.code === "CV" || step.code === "DV" || step.code === "JE") && step.href) {
      router.push(step.href);
      return;
    }
    // Replenishment needs released cash, so a user who may release it can do both from the save dialog.
    const choice = page.isReadonly ? "save" : await saveConfirmation.confirmChoice({ allowRelease: page.canReleaseCash });
    if (!choice) return;
    let savedPcv = page.isReadonly
      ? page.record
      : await page.saveForWorkflow(PettyCashVoucherStatuses.ForApproval);
    if (!savedPcv) return;
    const query = new URLSearchParams({ sourcePcvId: savedPcv.id, sourcePcvNo: savedPcv.transactionNo });
    const nextHref = `${PettyCashReplenishmentAddLink}?${query.toString()}`;
    if (savedPcv.status === PettyCashVoucherStatuses.ForApproval) {
      if (!page.record) router.replace(getPettyCashVoucherViewLink(savedPcv.id));
      showApprovalRequiredToast({
        moduleCode: ModuleScopePcv,
        moduleLabel: "Petty Cash Voucher",
        documentNo: savedPcv.transactionNo,
        referenceId: savedPcv.id,
        returnTo: nextHref,
        navigate: router.push,
      });
      return;
    }
    // A voucher saved from the Add/Edit page leaves the form, so another click cannot save it again.
    const savedPcvId = savedPcv.id;
    const leaveSavedForm = () => {
      if (!page.isReadonly) router.replace(getPettyCashVoucherViewLink(savedPcvId));
    };
    if (savedPcv.status !== PettyCashVoucherStatuses.Approved) {
      toast.error("Save this Petty Cash Voucher before creating a replenishment.");
      leaveSavedForm();
      return;
    }
    if (!savedPcv.releasedAt && choice === "release") savedPcv = (await page.releaseCashForSaved(savedPcv)) ?? savedPcv;
    if (!savedPcv.releasedAt) {
      toast.error(
        page.canReleaseCash
          ? `${savedPcv.transactionNo} is saved, but its cash is not released yet. Use Release Cash on it before creating a Petty Cash Replenishment.`
          : `${savedPcv.transactionNo} cannot be replenished until its cash is released. Ask a user with Release Cash access to release it first.`,
      );
      leaveSavedForm();
      return;
    }
    const existingPcrId = relatedPcr?.id ?? new URLSearchParams(window.location.search).get("workflowPcrId");
    if (existingPcrId) {
      router.push(getPettyCashReplenishmentViewLink(existingPcrId));
      return;
    }
    router.push(nextHref);
  }
  if (page.isRecordLoading) return <TransactionActionPageSkeleton />;
  if (page.isRecordMissing) return <PettyCashVoucherNotFound />;
  return (
    <>
      <WorkflowSaveConfirmDialog dialog={saveConfirmation.dialog} />
      <section className="grid gap-5">
        <PettyCashVoucherActionHeader
          canDecideApproval={Boolean(approvalTransaction?.canUpdateStatus)}
          replenishmentNo={relatedPcr?.transactionNo ?? null}
          copyFromRecords={copyFrom.records}
          isCopyFromApplying={copyFrom.isApplying}
          isCopyFromLoading={copyFrom.isLoading}
          onCopyFrom={copyFrom.apply}
          onCopyFromOpen={copyFrom.refresh}
          onCopyFromRefresh={copyFrom.refresh}
          confirmation={confirmation}
          hasApprovalSetup={hasApprovalSetup}
          isApprovalActionPending={approvalActions.isPending}
          onConfirm={handleConfirmStatusAction}
          onConfirmationChange={setConfirmation}
          onPreview={() => page.setIsPreviewOpen(true)}
          page={page}
          approvalRemarks={approvalRemarks}
          onApprovalRemarksChange={setApprovalRemarks}
        />
        {page.record && (relatedPcrQuery.isLoading ? <p role="status" className="text-sm text-darknavy/60">Loading linked replenishments…</p> : relatedPcrQuery.isError ? <p role="alert" className="text-sm text-darknavy">Could not load linked replenishments. <button type="button" className="underline" onClick={() => void relatedPcrQuery.refetch()}>Retry</button></p> : null)}
        <PettyCashWorkflowTracker
          currentStep={ModuleScopePcv}
          pcv={{ id: page.record?.id, no: page.values.transactionNo }}
          pcr={relatedPcr ? { id: relatedPcr.id, no: relatedPcr.transactionNo } : undefined}
          payment={linkedPayment}
          journalEntryNo={journalEntryNo}
          canCreateReplenishment
          onStepClick={handleTrackerStepClick}
        />
        <PettyCashVoucherDetailsFields
          canAddFund={fundPermissions.canCreate}
          canAddPartyName={partyStore.permissions.canCreate}
          canAddProjectName={projectStore.permissions.canCreate}
          canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
          page={page}
          onOpenFundDrawer={() => setIsFundDrawerOpen(true)}
          onOpenPartyDrawer={actionHandlers.handleOpenPartyDrawer}
          onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
          onOpenResponsibilityCenterDrawer={() => setIsResponsibilityCenterDrawerOpen(true)}
        />
        <ModuleReferenceTable rowNumberColumnWidth={48} collapsible rows={[]} number={3} matchDataEntrySizing />
        <PettyCashVoucherEntrySection
          canAddDisbursementType={disbursementTypeStore.permissions.canCreate}
          canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
          canAddSupplier={partyStore.permissions.canCreate}
          page={page}
          onOpenDisbursementTypeDrawer={actionHandlers.handleOpenDisbursementTypeDrawer}
          onOpenResponsibilityCenterDrawer={actionHandlers.handleOpenEntryResponsibilityCenterDrawer}
          onOpenSupplierDrawer={actionHandlers.handleOpenSupplierDrawer}
        />
        <TransactionSection collapsible number={7} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleName="Petty Cash Voucher" recordId={page.record?.id} isUnsaved={!page.record?.id}
            attachments={<PettyCashVoucherFileAttachmentFields page={page} />}
            approvalDetails={hasApprovalSetup && page.values.status === PettyCashVoucherStatuses.ForApproval && approvalTransaction ?
              <PettyCashVoucherApprovalDetail
                hasApprovalSetup={hasApprovalSetup}
                isActionPending={approvalActions.isPending}
                onRequestConfirmation={(action, remarks) => {
                  if (remarks !== undefined) setApprovalRemarks(remarks);
                  setConfirmation(action);
                }}
                status={page.values.status as PettyCashVoucherStatus}
                transaction={approvalTransaction}
              /> : undefined
            }
            approvalHistory={approvalHistory}
            auditTrail={auditTrail}
          />
        </TransactionSection>
      </section>
      <PartyManagementDrawer
        isOpen={!page.isReadonly && actionHandlers.isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Employee"
        title="Add Requestor Name"
        onAddRecord={partyStore.addRecord}
        onClose={actionHandlers.closePartyDrawer}
        onCreateParty={actionHandlers.handleCreateParty}
      />
      <PartyManagementDrawer
        isOpen={!page.isReadonly && actionHandlers.isSupplierDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Vendor"
        title="Add Supplier/Payee"
        onAddRecord={partyStore.addRecord}
        onClose={actionHandlers.closeSupplierDrawer}
        onCreateParty={actionHandlers.handleCreateSupplier}
      />
      {!page.isReadonly && isFundDrawerOpen ? (
        <FundMaintenanceDrawer
          mode="add"
          branchUnitId={activeBranchId}
          onClose={() => setIsFundDrawerOpen(false)}
          onSaved={() => {
            // A new fund stays Pending until its establishment is paid, so it is not selected here (decision 2026-12-01).
            setIsFundDrawerOpen(false);
            void queryClient.invalidateQueries({ queryKey: FundMaintenanceQueryKeys.all });
          }}
        />
      ) : null}
      <ProjectMaintenanceDrawer
        isOpen={!page.isReadonly && isProjectDrawerOpen}
        mode="add"
        onClose={() => setIsProjectDrawerOpen(false)}
        onSaved={(project) => {
          page.updateField("projectCode", project.projectCode);
          page.updateField("projectName", project.projectName);
          page.updateField("projectId", project.id);
        }}
      />
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && isResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => setIsResponsibilityCenterDrawerOpen(false)}
        onSaved={(center) => {
          page.updateField("responsibilityCenterCode", center.code);
          page.updateField("responsibilityCenter", center.name);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
      />
      <ResponsibilityCenterDrawer
        isOpen={!page.isReadonly && actionHandlers.isEntryResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={actionHandlers.closeEntryResponsibilityCenterDrawer}
        onSaved={actionHandlers.handleCreateEntryResponsibilityCenter}
      />
      <DisbursementTypeDrawer
        isOpen={!page.isReadonly && actionHandlers.isDisbursementTypeDrawerOpen}
        kind="disbursement"
        mode="add"
        permissions={disbursementTypeStore.permissions}
        onClose={actionHandlers.closeDisbursementTypeDrawer}
        onSaved={actionHandlers.handleCreateDisbursementType}
      />
      <PettyCashVoucherReportPreview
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
  currentStep: "PCV" | "PCR" | "DV" | "CV";
  pcv?: PettyCashVoucherWorkflowDocument;
  pcr?: PettyCashVoucherWorkflowDocument;
  canCreateReplenishment?: boolean;
  canCreatePayment?: boolean;
  paymentNo?: string;
  payment?: PettyCashVoucherWorkflowDocument & { kind: "CV" | "DV" };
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
