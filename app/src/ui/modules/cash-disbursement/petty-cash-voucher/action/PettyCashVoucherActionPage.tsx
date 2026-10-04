"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { PettyCashVoucherLink, PettyCashVoucherStatuses } from "@/app/src/constants/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { createEwtOptions, createVatOptions } from "@/app/src/data/shared/tax/TaxData";
import { useAlphanumericTaxCodes } from "@/app/src/hooks/shared/tax/useAlphanumericTaxCodeOptions";
import { usePettyCashVoucherActionPage } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherActionPage";
import { usePettyCashVoucherCopyFrom } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherCopyFrom";
import { usePettyCashVoucherConfirmation } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherConfirmation";
import { usePettyCashVoucherApprovalActions } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherApprovalActions";
import { usePettyCashVoucherActionHandlers } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherActionHandlers";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useDisbursementTypeStore } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementType";
import { useProjectMaintenanceStore } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenter";
import type {
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherFormMode,
  PettyCashVoucherStatus,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { DisbursementTypeDrawer } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/ui/modules/project-maintenance/ProjectMaintenanceDrawer";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { PettyCashVoucherActionHeader } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherActionHeader";
import { PettyCashVoucherDetailsFields } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherDetailsFields";
import { PettyCashVoucherFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherFileAttachmentFields";
import { PettyCashVoucherApprovalDetail } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherApprovalDetail";
import { PettyCashVoucherEntrySection } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/entries/PettyCashVoucherEntrySection";
import { PettyCashVoucherNotFound } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherNotFound";
import { PettyCashVoucherReportPreview } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/reports/PettyCashVoucherReportPreview";
import { useHasActiveApprovalWorkflow } from "@/app/src/hooks/shared/approval-management/useHasActiveApprovalWorkflow";
import {
  GetApprovalTransactionHistory,
  GetApprovalTransactions,
} from "@/app/src/services/modules/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@/app/src/services/modules/approval-management/ApprovalManagementQueryKeys";
import { fetchPettyCashVoucherAuditTrail } from "@/app/src/services/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherApi";
import { recordPettyCashVoucherAuditLog } from "@/app/src/services/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherAuditLog";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useFormSignatories } from "@/app/src/hooks/shared/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@/app/src/hooks/workspace/companies/useWorkspaceCompanyRecord";

export function PettyCashVoucherActionPage({ mode }: { mode?: PettyCashVoucherFormMode } = {}) {
  const router = useRouter();
  const hasApprovalSetup = useHasActiveApprovalWorkflow("PCV");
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
  const ewtOptions = useMemo(() => createEwtOptions(taxCodes), [taxCodes]);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeBranchName = useAppStore((state) => state.activeBranchName);
  const page = usePettyCashVoucherActionPage({ mode, onSaved: () => router.push(PettyCashVoucherLink) });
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
    if (!isSuccessful) return;
    if ((confirmation === "approve" || confirmation === "disapprove") && page.record) {
      const decision = confirmation === "approve" ? "approved" : "disapproved";
      recordPettyCashVoucherAuditLog(
        "UPDATE",
        page.record,
        { branchId: activeBranchId, branchName: activeBranchName },
        `Petty Cash Voucher ${page.record.transactionNo} was ${decision}.`,
      );
    }
    if (confirmation === "approve" || confirmation === "disapprove") setApprovalRemarks("");
    setConfirmation(null);
  }
  const approvalTransactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId),
    queryFn: GetApprovalTransactions,
    enabled: activeCompanyId !== null && Boolean(page.record),
    placeholderData: [],
  });
  const auditTrailQuery = useQuery({
    queryKey: ["petty-cash-voucher", "audit-trail", page.record?.id],
    queryFn: () => fetchPettyCashVoucherAuditTrail(String(page.record?.id)),
    enabled: Boolean(activeCompanyId && page.record?.id),
  });
  const approvalTransaction = approvalTransactionsQuery.data?.find(
    (transaction) =>
      transaction.moduleScope === "PCV" &&
      (transaction.referenceId === page.record?.id || transaction.referenceNo === page.record?.transactionNo),
  );
  const confirmationActions = usePettyCashVoucherConfirmation({ approvalActions, approvalTransaction, hasApprovalSetup, page });
  const approvalHistoryQuery = useQuery({
    queryKey: ["approval-management", "transaction-history", "PCV", page.record?.id],
    queryFn: () => GetApprovalTransactionHistory({ moduleId: "PCV", referenceId: String(page.record?.id) }),
    enabled: Boolean(page.record?.id),
  });
  const company = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined).data;
  const { signatories } = useFormSignatories("PCV");

  if (page.isRecordMissing) return <PettyCashVoucherNotFound />;

  return (
    <>
      <section className="grid gap-5">
        <PettyCashVoucherActionHeader
          copyFromRecords={copyFrom.records}
          isCopyFromApplying={copyFrom.isApplying}
          onCopyFrom={copyFrom.apply}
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
        <PettyCashVoucherDetailsFields
          canAddPartyName={partyStore.permissions.canCreate}
          canAddProjectName={projectStore.permissions.canCreate}
          canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
          page={page}
          onOpenPartyDrawer={actionHandlers.handleOpenPartyDrawer}
          onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
          onOpenResponsibilityCenterDrawer={() => setIsResponsibilityCenterDrawerOpen(true)}
        />
        <PettyCashVoucherEntrySection
          canAddDisbursementType={disbursementTypeStore.permissions.canCreate}
          canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
          canAddSupplier={partyStore.permissions.canCreate}
          page={page}
          onOpenDisbursementTypeDrawer={actionHandlers.handleOpenDisbursementTypeDrawer}
          onOpenResponsibilityCenterDrawer={actionHandlers.handleOpenEntryResponsibilityCenterDrawer}
          onOpenSupplierDrawer={actionHandlers.handleOpenSupplierDrawer}
        />
        <ModuleSection collapsible number={5} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleScope="PCV" moduleName="Petty Cash Voucher"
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
            approvalHistory={(() => {
              const events = approvalHistoryQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)) ?? [];
              if (events.length)
                return events.map((event) => ({
                  label: event.label,
                  detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
                }));
              if (!approvalTransaction)
                return [{ label: "No approval history", detail: "This transaction has not been submitted for approval." }];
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
                  : [{ label: "Not saved", detail: "Audit events will appear after this voucher is saved." }]
            }
          />
        </ModuleSection>
      </section>
      <PartyManagementDrawer
        isOpen={!page.isReadonly && actionHandlers.isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Employee"
        title="Add Party/Requestor Name"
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
        vatOptions={vatOptions}
      />
    </>
  );
}
