"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { PettyCashReplenishmentLink, PettyCashReplenishmentStatuses, getPettyCashReplenishmentViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { getPartyDisplayName } from "@/app/src/products/accounting/data/party-management/PartyManagementData";
import { usePettyCashReplenishmentActionPage } from "@/app/src/products/accounting/hooks/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentActionPage";
import { usePettyCashReplenishmentApprovalActions } from "@/app/src/products/accounting/hooks/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentApprovalActions";
import { usePettyCashReplenishmentConfirmation } from "@/app/src/products/accounting/hooks/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentConfirmation";
import { useHasActiveApprovalWorkflow } from "@/app/src/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { usePartyManagementStore } from "@/app/src/products/accounting/hooks/party-management/usePartyManagement";
import { useProjectMaintenanceStore } from "@/app/src/products/accounting/hooks/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@/app/src/products/accounting/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import type {
  PettyCashReplenishmentActionMode,
  PettyCashReplenishmentConfirmationAction,
  PettyCashReplenishmentStatus,
} from "@/app/src/products/accounting/types/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { PartyInformationRecord } from "@/app/src/products/accounting/types/party-management/PartyManagementTypes";
import { PettyCashReplenishmentActionHeader } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentActionHeader";
import { PettyCashReplenishmentApprovalDetail } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentApprovalDetail";
import { PettyCashReplenishmentFileAttachmentFields } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentFileAttachmentFields";
import { PettyCashReplenishmentDetailsFields } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentDetailsFields";
import { PettyCashReplenishmentEntrySection } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntrySection";
import { PettyCashReplenishmentNotFound } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-replenishment/action/PettyCashReplenishmentNotFound";
import { PettyCashReplenishmentReportPreview } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-replenishment/reports/PettyCashReplenishmentReportPreview";
import { PartyManagementDrawer } from "@/app/src/products/accounting/ui/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/products/accounting/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/products/accounting/ui/project-maintenance/ProjectMaintenanceDrawer";
import { TransactionSection } from "@/app/src/products/accounting/ui/transaction-screen/TransactionSection";
import { ModuleApprovalAuditPanel } from "@/app/src/products/accounting/ui/transaction-screen/ModuleApprovalAuditPanel";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import { useFormSignatories } from "@/app/src/shared/hooks/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@/app/src/platform/workspace/hooks/companies/useWorkspaceCompanyRecord";
import { ModuleScopePcr, usePettyCashReplenishmentApprovalAudit } from "@/app/src/products/accounting/hooks/cash-disbursement/petty-cash-replenishment/usePettyCashReplenishmentApprovalAudit";
import { PettyCashWorkflowTracker } from "@/app/src/products/accounting/ui/cash-disbursement/shared/PettyCashWorkflowTracker";
import { ModuleStickyActionHeader } from "@/app/src/shared/ui/modules/screen-elements/ModuleStickyActionHeader";
import { getPettyCashVoucherViewLink } from "@/app/src/products/accounting/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { CashVoucherAddLink } from "@/app/src/products/accounting/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { showApprovalRequiredToast } from "@/app/src/products/accounting/ui/transaction-screen/ApprovalRequiredToast";
import { useCashVoucherStore } from "@/app/src/products/accounting/hooks/cash-disbursement/cash-voucher/useCashVoucher";
import { useDisbursementVoucherStore } from "@/app/src/products/accounting/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucher";
import { getPettyCashReplenishmentReference } from "@/app/src/products/accounting/hooks/cash-disbursement/shared/usePettyCashWorkflowSource";
export function PettyCashReplenishmentActionPage({ mode }: { mode: PettyCashReplenishmentActionMode }) {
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
  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if ((step.code === "CV" || step.code === "DV") && step.href) {
      router.push(step.href);
      return;
    }
    if (step.code !== "PCV" || page.isSubmitting) return;
    if (!firstPettyCashVoucher?.pettyCashVoucherId) {
      toast.error("Copy from a Petty Cash Voucher before navigating to its source.");
      return;
    }
    const savedPcr = !page.isReadonly && (page.isDirty || !page.record)
      ? await page.saveForWorkflow(PettyCashReplenishmentStatuses.ForApproval)
      : page.record;
    if (!savedPcr) return;
    const target = new URL(step.href ?? getPettyCashVoucherViewLink(firstPettyCashVoucher.pettyCashVoucherId), window.location.origin);
    target.searchParams.set("workflowPcrId", savedPcr.id);
    target.searchParams.set("workflowPcrNo", savedPcr.transactionNo);
    router.push(`${target.pathname}${target.search}`);
  }
  async function handleCreatePayment(kind: "CV" | "DV") {
    if (page.isSubmitting) return;
    if (!firstPettyCashVoucher) {
      toast.error("Copy from a Petty Cash Voucher before creating a payment.");
      return;
    }
    const savedPcr = page.isReadonly
      ? page.record
      : await page.saveForWorkflow(PettyCashReplenishmentStatuses.ForApproval);
    if (!savedPcr) return;
    const query = new URLSearchParams({ sourcePcrId: savedPcr.id, sourcePcrNo: savedPcr.transactionNo });
    const nextHref = `${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${query.toString()}`;
    if (savedPcr.status === PettyCashReplenishmentStatuses.ForApproval) {
      if (!page.record) router.replace(getPettyCashReplenishmentViewLink(savedPcr.id));
      showApprovalRequiredToast({
        moduleCode: "PCR",
        moduleLabel: "Petty Cash Replenishment",
        documentNo: savedPcr.transactionNo,
        referenceId: savedPcr.id,
        returnTo: nextHref,
        navigate: router.push,
      });
      return;
    }
    if (savedPcr.status !== PettyCashReplenishmentStatuses.Saved) {
      toast.error("Save this Petty Cash Replenishment before creating a payment.");
      return;
    }
    router.push(nextHref);
  }
  async function handleConfirmStatusAction() {
    if (!confirmation) return;
    const isSuccessful = await confirmationActions.execute(confirmation, approvalRemarks);
    if (!isSuccessful) return;
    if (confirmation === "approve" || confirmation === "disapprove") setApprovalRemarks("");
    setConfirmation(null);
  }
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
      <section className="grid gap-5">
        <ModuleStickyActionHeader>
        <PettyCashReplenishmentActionHeader
          confirmation={confirmation}
          hasApprovalSetup={hasApprovalSetup}
          isApprovalActionPending={approvalActions.isPending}
          page={page}
          onConfirm={handleConfirmStatusAction}
          onConfirmationChange={setConfirmation}
          onPreview={() => page.setIsPreviewOpen(true)}
          approvalRemarks={approvalRemarks}
          onApprovalRemarksChange={setApprovalRemarks}
        />
        <PettyCashWorkflowTracker
          currentStep="PCR"
          pcv={firstPettyCashVoucher ? { id: firstPettyCashVoucher.pettyCashVoucherId, no: firstPettyCashVoucher.pettyCashNo } : undefined}
          pcr={{ id: page.record?.id, no: page.values.transactionNo }}
          payment={linkedPayment}
          canCreatePayment={!linkedPayment}
          onStepClick={handleTrackerStepClick}
          onCreatePayment={handleCreatePayment}
        />
        </ModuleStickyActionHeader>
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
        <TransactionSection collapsible number={5} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleName="Petty Cash Replenishment" recordId={page.record?.id}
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
        title="Add Party/Custodian Name"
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
