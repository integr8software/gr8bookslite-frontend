"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { RevolvingFundReplenishmentLink, RevolvingFundReplenishmentStatuses, getRevolvingFundReplenishmentViewLink } from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { getRevolvingFundViewLink } from "@/app/src/constants/modules/cash-disbursement/revolving-fund/RevolvingFundConstants";
import { CashVoucherAddLink } from "@/app/src/constants/modules/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { RevolvingFundWorkflowTracker } from "@/app/src/ui/modules/cash-disbursement/shared/RevolvingFundWorkflowTracker";
import { ModuleStickyActionHeader } from "@/app/src/ui/shared/module/layout/ModuleStickyActionHeader";
import { getRevolvingFundReplenishmentReference } from "@/app/src/hooks/modules/cash-disbursement/shared/useRevolvingFundWorkflowSource";
import { showApprovalRequiredToast } from "@/app/src/ui/shared/module/transaction-layout/ApprovalRequiredToast";
import { useCashVoucherStore } from "@/app/src/hooks/modules/cash-disbursement/cash-voucher/useCashVoucher";
import { useDisbursementVoucherStore } from "@/app/src/hooks/modules/cash-disbursement/disbursement-voucher/useDisbursementVoucher";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { useRevolvingFundReplenishmentActionPage } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund-replenishment/useRevolvingFundReplenishmentActionPage";
import { useRevolvingFundReplenishmentApprovalActions } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund-replenishment/useRevolvingFundReplenishmentApprovalActions";
import { useRevolvingFundReplenishmentConfirmation } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund-replenishment/useRevolvingFundReplenishmentConfirmation";
import { useHasActiveApprovalWorkflow } from "@/app/src/hooks/shared/approval-management/useHasActiveApprovalWorkflow";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useProjectMaintenanceStore } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenter";
import type {
  RevolvingFundReplenishmentActionMode,
  RevolvingFundReplenishmentConfirmationAction,
  RevolvingFundReplenishmentStatus,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import { RevolvingFundReplenishmentActionHeader } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentActionHeader";
import { RevolvingFundReplenishmentApprovalDetail } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentApprovalDetail";
import { RevolvingFundReplenishmentFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentFileAttachmentFields";
import { RevolvingFundReplenishmentDetailsFields } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentDetailsFields";
import { RevolvingFundReplenishmentEntrySection } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/entries/RevolvingFundReplenishmentEntrySection";
import { RevolvingFundReplenishmentNotFound } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentNotFound";
import { RevolvingFundReplenishmentReportPreview } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/reports/RevolvingFundReplenishmentReportPreview";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/ui/modules/project-maintenance/ProjectMaintenanceDrawer";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useFormSignatories } from "@/app/src/hooks/shared/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@/app/src/hooks/workspace/companies/useWorkspaceCompanyRecord";
import {
  GetApprovalTransactionHistory,
  GetApprovalTransactions,
} from "@/app/src/services/modules/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@/app/src/services/modules/approval-management/ApprovalManagementQueryKeys";
import { fetchRevolvingFundReplenishmentAuditTrail } from "@/app/src/services/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
export function RevolvingFundReplenishmentActionPage({ mode }: { mode: RevolvingFundReplenishmentActionMode }) {
  const router = useRouter();
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isSupplierDrawerOpen, setIsSupplierDrawerOpen] = useState(false);
  const [pendingSupplierEntryId, setPendingSupplierEntryId] = useState<string | null>(null);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterEntryId, setPendingResponsibilityCenterEntryId] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<RevolvingFundReplenishmentConfirmationAction | null>(null);
  const [approvalRemarks, setApprovalRemarks] = useState("");
  const partyStore = usePartyManagementStore();
  const projectStore = useProjectMaintenanceStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const page = useRevolvingFundReplenishmentActionPage({
    mode,
    onSaved: () => router.push(RevolvingFundReplenishmentLink),
  });
  const cashVouchers = useCashVoucherStore((state) => state.vouchers);
  const disbursementVouchers = useDisbursementVoucherStore((state) => state.vouchers);
  const firstRevolvingFund = page.values.entries.find((entry) => entry.revolvingFundId || entry.revolvingFundNo);
  const linkedDisbursementVoucher = disbursementVouchers.find((voucher) =>
    page.record?.transactionNo && getRevolvingFundReplenishmentReference(voucher.voucherReferenceNo).toLowerCase() === page.record.transactionNo.toLowerCase(),
  );
  const linkedCashVoucher = cashVouchers.find((voucher) =>
    page.record?.transactionNo && getRevolvingFundReplenishmentReference(voucher.voucherReferenceNo).toLowerCase() === page.record.transactionNo.toLowerCase(),
  );
  const linkedPayment = linkedDisbursementVoucher
    ? { id: linkedDisbursementVoucher.id, no: linkedDisbursementVoucher.voucherNo, kind: "DV" as const }
    : linkedCashVoucher
      ? { id: linkedCashVoucher.id, no: linkedCashVoucher.voucherNo, kind: "CV" as const }
      : undefined;
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const companyQuery = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined);
  const company = companyQuery.data;
  const { signatories } = useFormSignatories("RFR");
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RFR");
  const approvalActions = useRevolvingFundReplenishmentApprovalActions();
  const approvalTransactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId),
    queryFn: GetApprovalTransactions,
    enabled: activeCompanyId !== null && Boolean(page.record),
    placeholderData: [],
  });
  const approvalTransaction = approvalTransactionsQuery.data?.find(
    (transaction) =>
      transaction.moduleScope === "RFR" &&
      (transaction.referenceId === page.record?.id || transaction.referenceNo === page.record?.transactionNo),
  );
  const approvalHistoryQuery = useQuery({
    queryKey: ["approval-management", "transaction-history", "RFR", page.record?.id],
    queryFn: () => GetApprovalTransactionHistory({ moduleId: "RFR", referenceId: String(page.record?.id) }),
    enabled: Boolean(page.record?.id),
  });
  const auditTrailQuery = useQuery({
    queryKey: ["revolving-fund-replenishment", "audit-trail", page.record?.id],
    queryFn: () => fetchRevolvingFundReplenishmentAuditTrail(String(page.record?.id)),
    enabled: Boolean(activeCompanyId && page.record?.id),
  });
  const confirmationActions = useRevolvingFundReplenishmentConfirmation({ approvalActions, approvalTransaction, hasApprovalSetup, page });
  async function handleTrackerStepClick(step: { code: string; href?: string }) {
    if ((step.code === "CV" || step.code === "DV") && step.href) {
      router.push(step.href);
      return;
    }
    if (step.code !== "RF" || page.isSubmitting) return;
    if (!firstRevolvingFund?.revolvingFundId) {
      toast.error("Copy from a Revolving Fund before navigating to its source.");
      return;
    }
    const savedRfr = !page.isReadonly && (page.isDirty || !page.record)
      ? await page.saveForWorkflow(RevolvingFundReplenishmentStatuses.ForApproval)
      : page.record;
    if (!savedRfr) return;
    const target = new URL(step.href ?? getRevolvingFundViewLink(firstRevolvingFund.revolvingFundId), window.location.origin);
    target.searchParams.set("workflowRfrId", savedRfr.id);
    target.searchParams.set("workflowRfrNo", savedRfr.transactionNo);
    router.push(`${target.pathname}${target.search}`);
  }
  async function handleCreatePayment(kind: "CV" | "DV") {
    if (page.isSubmitting) return;
    if (!firstRevolvingFund) {
      toast.error("Copy from a Revolving Fund before creating a payment.");
      return;
    }
    const savedRfr = page.isReadonly ? page.record : await page.saveForWorkflow(RevolvingFundReplenishmentStatuses.ForApproval);
    if (!savedRfr) return;
    const query = new URLSearchParams({ sourceRfrId: savedRfr.id, sourceRfrNo: savedRfr.transactionNo });
    const nextHref = `${kind === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${query}`;
    if (savedRfr.status === RevolvingFundReplenishmentStatuses.ForApproval) {
      if (!page.record) router.replace(getRevolvingFundReplenishmentViewLink(savedRfr.id));
      showApprovalRequiredToast({ moduleCode: "RFR", moduleLabel: "Revolving Fund Replenishment", documentNo: savedRfr.transactionNo, referenceId: savedRfr.id, returnTo: nextHref, navigate: router.push });
      return;
    }
    if (savedRfr.status !== RevolvingFundReplenishmentStatuses.Saved) {
      toast.error("Save this Revolving Fund Replenishment before creating a payment.");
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
  if (page.isRecordMissing) return <RevolvingFundReplenishmentNotFound />;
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
        <RevolvingFundReplenishmentActionHeader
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
        <RevolvingFundWorkflowTracker
          currentStep="RFR"
          rf={firstRevolvingFund ? { id: firstRevolvingFund.revolvingFundId, no: firstRevolvingFund.revolvingFundNo } : undefined}
          rfr={{ id: page.record?.id, no: page.values.transactionNo }}
          payment={linkedPayment}
          canCreatePayment={!linkedPayment}
          onStepClick={handleTrackerStepClick}
          onCreatePayment={handleCreatePayment}
        />
        </ModuleStickyActionHeader>
        <RevolvingFundReplenishmentDetailsFields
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
        <RevolvingFundReplenishmentEntrySection
          canAddSupplierName={partyStore.permissions.canCreate}
          page={page}
          onOpenSupplierDrawer={handleOpenSupplierDrawer}
          onOpenResponsibilityCenterDrawer={handleOpenResponsibilityCenterDrawer}
        />
        <ModuleSection collapsible number={5} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleName="Revolving Fund Replenishment" recordId={page.record?.id}
            attachments={<RevolvingFundReplenishmentFileAttachmentFields page={page} />}
            approvalDetails={hasApprovalSetup && page.values.status === RevolvingFundReplenishmentStatuses.ForApproval && approvalTransaction ?
              <RevolvingFundReplenishmentApprovalDetail
                hasApprovalSetup={hasApprovalSetup}
                isActionPending={approvalActions.isPending}
                onRequestConfirmation={(action, remarks) => {
                  if (remarks !== undefined) setApprovalRemarks(remarks);
                  setConfirmation(action);
                }}
                status={page.values.status as RevolvingFundReplenishmentStatus}
                transaction={approvalTransaction}
              /> : undefined
            }
            approvalHistory={(() => {
              const events = approvalHistoryQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)) ?? [];
              if (events.length) {
                return events.map((event) => ({
                  label: event.label,
                  detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
                }));
              }
              if (!approvalTransaction) {
                return [{ label: "No approval history", detail: "This replenishment has not been submitted for approval." }];
              }
              return [
                { label: "Submitted for approval", detail: new Date(approvalTransaction.requestedAt).toLocaleString(), completed: true },
                ...approvalTransaction.approvers
                  .slice()
                  .sort((first, second) => first.sequence - second.sequence)
                  .map((approver) => ({
                    label: approver.status,
                    detail: `Level ${approver.sequence} · ${approver.name}${approver.approvedAt ? ` · ${new Date(approver.approvedAt).toLocaleString()}` : ""}${approver.remarks ? ` · ${approver.remarks}` : ""}`,
                    active: approver.userId === approvalTransaction.currentApproverId,
                    completed: approver.status.toLowerCase() === "approved",
                  })),
              ];
            })()}
            auditTrail={
              auditTrailQuery.data?.length
                ? auditTrailQuery.data.map((event) => ({
                    label: event.label,
                    detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
                  }))
                : page.record
                  ? [
                      {
                        label: "Created",
                        detail: `${page.record.createdBy} · ${new Date(page.record.createdAt).toLocaleString()}`,
                        completed: true,
                      },
                    ]
                  : [{ label: "Not saved", detail: "Audit events will appear after this replenishment is saved." }]
            }
          />
        </ModuleSection>
      </section>
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        title="Add Party"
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
      <RevolvingFundReplenishmentReportPreview
        isOpen={page.isPreviewOpen}
        onClose={() => page.setIsPreviewOpen(false)}
        page={page}
        signatories={signatories}
        company={company}
      />
    </>
  );
}
