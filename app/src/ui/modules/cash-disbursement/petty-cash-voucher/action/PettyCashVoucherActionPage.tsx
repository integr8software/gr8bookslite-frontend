"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  PettyCashVoucherLink,
  PettyCashVoucherStatuses,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { getPettyCashVoucherUncancelStatus } from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import { createEwtOptions, createVatOptions } from "@/app/src/data/shared/tax/TaxData";
import { useAlphanumericTaxCodes } from "@/app/src/hooks/shared/tax/useAlphanumericTaxCodeOptions";
import { usePettyCashVoucherActionPage } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherActionPage";
import { usePettyCashVoucherApprovalActions } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherApprovalActions";
import { usePettyCashVoucherActionHandlers } from "@/app/src/hooks/modules/cash-disbursement/petty-cash-voucher/usePettyCashVoucherActionHandlers";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useDisbursementTypeStore } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementType";
import { useProjectMaintenanceStore } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenter";
import type {
  PettyCashVoucherActionMode,
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherStatus,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { DisbursementTypeDrawer } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/ui/modules/project-maintenance/ProjectMaintenanceDrawer";
import { TransactionSection } from "@/app/src/ui/shared/transaction-setup/TransactionSection";
import { PettyCashVoucherActionHeader } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherActionHeader";
import { PettyCashVoucherDetailsFields } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherDetailsFields";
import { PettyCashVoucherFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherFileAttachmentFields";
import { PettyCashVoucherApprovalDetail } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherApprovalDetail";
import { PettyCashVoucherApprovalHistory } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherApprovalHistory";
import { PettyCashVoucherAuditTrail } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherAuditTrail";
import { PettyCashVoucherEntrySection } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/entries/PettyCashVoucherEntrySection";
import { PettyCashVoucherNotFound } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherNotFound";
import { PettyCashVoucherReportPreview } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/reports/PettyCashVoucherReportPreview";
import { openPettyCashVoucherPdf } from "@/app/src/ui/modules/cash-disbursement/petty-cash-voucher/reports/PettyCashVoucherPdf";
import { useHasActiveApprovalWorkflow } from "@/app/src/hooks/shared/approval-management/useHasActiveApprovalWorkflow";
import { GetApprovalTransactions } from "@/app/src/services/modules/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@/app/src/services/modules/approval-management/ApprovalManagementQueryKeys";
import { fetchPettyCashVoucherAuditTrail } from "@/app/src/services/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherApi";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useFormSignatories } from "@/app/src/hooks/shared/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@/app/src/hooks/workspace/companies/useWorkspaceCompanyRecord";

export function PettyCashVoucherActionPage({ mode }: { mode: PettyCashVoucherActionMode }) {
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
  const page = usePettyCashVoucherActionPage({ mode, onSaved: () => router.push(PettyCashVoucherLink) });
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
    let isSuccessful = false;
    switch (confirmation) {
      case "save":
        isSuccessful = await page.save(PettyCashVoucherStatuses.ForApproval);
        break;
      case "draft":
        isSuccessful = await page.save(PettyCashVoucherStatuses.Draft);
        break;
      case "approve":
      case "disapprove": {
        if (!approvalTransaction?.canUpdateStatus) {
          break;
        }
        isSuccessful = await approvalActions.decide(confirmation, approvalTransaction.id, approvalRemarks);
        if (isSuccessful) setApprovalRemarks("");
        break;
      }
      case "undoApprove":
      case "undoDisapprove":
        isSuccessful = await page.updateStatus(PettyCashVoucherStatuses.ForApproval);
        break;
      case "returnDraft":
      case "uncancelDraft":
        isSuccessful = await page.updateStatus(PettyCashVoucherStatuses.Draft);
        break;
      case "cancel":
        isSuccessful = await page.updateStatus(PettyCashVoucherStatuses.Cancelled);
        break;
      default:
        isSuccessful = await page.updateStatus(getPettyCashVoucherUncancelStatus(confirmation));
    }
    if (isSuccessful) setConfirmation(null);
  }
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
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
  const company = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined).data;
  const { signatories } = useFormSignatories("PCV");

  if (page.isRecordMissing) return <PettyCashVoucherNotFound />;

  return (
    <>
      <section className="grid gap-3">
        <PettyCashVoucherActionHeader
          confirmation={confirmation}
          hasApprovalSetup={hasApprovalSetup}
          isApprovalActionPending={approvalActions.isPending}
          onConfirm={handleConfirmStatusAction}
          onConfirmationChange={setConfirmation}
          onPreview={() => page.setIsPreviewOpen(true)}
          page={page}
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
        <TransactionSection number={5} title="Attachments, Approve & Audit">
          <div className="grid min-w-0 gap-4 2xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)]">
            <div className="rounded-md border border-darknavy/10 p-4">
              <h3 className="mb-3 text-sm font-semibold text-darknavy">Attachments</h3>
              <PettyCashVoucherFileAttachmentFields page={page} />
            </div>
            <div className="grid min-w-0 gap-3">
              <PettyCashVoucherApprovalDetail
                hasApprovalSetup={hasApprovalSetup}
                isActionPending={approvalActions.isPending}
                onRequestConfirmation={(action, remarks) => {
                  if (remarks !== undefined) setApprovalRemarks(remarks);
                  setConfirmation(action);
                }}
                status={page.values.status as PettyCashVoucherStatus}
                transaction={approvalTransaction}
              />
              <div className="grid min-w-0 gap-4 rounded-md border border-darknavy/10 p-4 lg:grid-cols-2">
                <PettyCashVoucherApprovalHistory transaction={approvalTransaction} referenceId={page.record?.id} />
                <PettyCashVoucherAuditTrail record={page.record} auditEvents={auditTrailQuery.data} />
              </div>
            </div>
          </div>
        </TransactionSection>
      </section>
      <PartyManagementDrawer
        isOpen={!page.isReadonly && actionHandlers.isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Employee"
        title="Add Custodian"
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
        onGeneratePdf={() => openPettyCashVoucherPdf(page.values, signatories, company)}
        page={page}
        signatories={signatories}
        company={company}
      />
    </>
  );
}
