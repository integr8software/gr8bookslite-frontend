"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { RevolvingFundLink } from "@/app/src/constants/modules/cash-disbursement/revolving-fund/RevolvingFundConstants";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import {
  getRevolvingFundPartyResponsibilityCenter,
  getRevolvingFundSupplierAutoFill,
} from "@/app/src/data/modules/cash-disbursement/revolving-fund/RevolvingFundData";
import { createEwtOptions, createVatOptions } from "@/app/src/data/shared/tax/TaxData";
import { useAlphanumericTaxCodes } from "@/app/src/hooks/shared/tax/useAlphanumericTaxCodeOptions";
import { useRevolvingFundActionPage } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund/useRevolvingFundActionPage";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useDisbursementTypeStore } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementType";
import { useProjectMaintenanceStore } from "@/app/src/hooks/modules/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterStore } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { DisbursementTypeQueryKeys } from "@/app/src/services/modules/financial-maintenance/disbursement-type/DisbursementTypeQueryKeys";
import { PartyManagementQueryKeys } from "@/app/src/services/modules/party-management/PartyManagementQueryKeys";
import type { RevolvingFundActionMode } from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type { DisbursementType } from "@/app/src/types/modules/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { ResponsibilityCenter } from "@/app/src/types/modules/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import { DisbursementTypeDrawer } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeDrawer";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { ProjectMaintenanceDrawer } from "@/app/src/ui/modules/project-maintenance/ProjectMaintenanceDrawer";
import { RevolvingFundActionHeader } from "@/app/src/ui/modules/cash-disbursement/revolving-fund/action/RevolvingFundActionHeader";
import { RevolvingFundDetailsFields } from "@/app/src/ui/modules/cash-disbursement/revolving-fund/action/RevolvingFundDetailsFields";
import { RevolvingFundFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/revolving-fund/action/RevolvingFundFileAttachmentFields";
import { RevolvingFundEntrySection } from "@/app/src/ui/modules/cash-disbursement/revolving-fund/entries/RevolvingFundEntrySection";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { RevolvingFundNotFound } from "@/app/src/ui/modules/cash-disbursement/revolving-fund/action/RevolvingFundNotFound";
import { RevolvingFundReportPreview } from "@/app/src/ui/modules/cash-disbursement/revolving-fund/reports/RevolvingFundReportPreview";
import { openRevolvingFundPdf } from "@/app/src/ui/modules/cash-disbursement/revolving-fund/reports/RevolvingFundPdf";
import { useHasActiveApprovalWorkflow } from "@/app/src/hooks/shared/approval-management/useHasActiveApprovalWorkflow";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import {
  GetApprovalTransactionHistory,
  GetApprovalTransactions,
} from "@/app/src/services/modules/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@/app/src/services/modules/approval-management/ApprovalManagementQueryKeys";
import type { ApprovalTransactionApiRecord } from "@/app/src/types/modules/approval-management/ApprovalTransactionTypes";
import type { ModuleApprovalTimelineItem } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";

export function RevolvingFundActionPage({ mode }: { mode: RevolvingFundActionMode }) {
  const router = useRouter();
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RF");
  const queryClient = useQueryClient();
  const [isDisbursementTypeDrawerOpen, setIsDisbursementTypeDrawerOpen] = useState(false);
  const [pendingDisbursementTypeItemId, setPendingDisbursementTypeItemId] = useState<string | null>(null);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isSupplierDrawerOpen, setIsSupplierDrawerOpen] = useState(false);
  const [pendingSupplierItemId, setPendingSupplierItemId] = useState<string | null>(null);
  const [isProjectDrawerOpen, setIsProjectDrawerOpen] = useState(false);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [isEntryResponsibilityCenterDrawerOpen, setIsEntryResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterItemId, setPendingResponsibilityCenterItemId] = useState<string | null>(null);
  const partyStore = usePartyManagementStore();
  const disbursementTypeStore = useDisbursementTypeStore(undefined, { kind: "disbursement" });
  const projectStore = useProjectMaintenanceStore();
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const taxCodesQuery = useAlphanumericTaxCodes();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const vatOptions = useMemo(() => createVatOptions(taxCodes), [taxCodes]);
  const ewtOptions = useMemo(() => createEwtOptions(taxCodes), [taxCodes]);
  const page = useRevolvingFundActionPage({ mode, onSaved: () => router.push(RevolvingFundLink) });
  const approvalTransactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId),
    queryFn: GetApprovalTransactions,
    enabled: activeCompanyId !== null && Boolean(page.record),
    placeholderData: [],
  });
  const approvalTransaction = approvalTransactionsQuery.data?.find(
    (transaction) =>
      transaction.moduleScope === "RF" &&
      (transaction.referenceId === page.record?.id || transaction.referenceNo === page.record?.transactionNo),
  );
  const approvalHistoryQuery = useQuery({
    queryKey: ["approval-management", "transaction-history", "RF", page.record?.id],
    queryFn: () => GetApprovalTransactionHistory({ moduleId: "RF", referenceId: String(page.record?.id) }),
    enabled: Boolean(page.record?.id),
  });
  if (page.isRecordMissing) return <RevolvingFundNotFound />;

  function handleOpenDisbursementTypeDrawer(rowId: string) {
    setPendingDisbursementTypeItemId(rowId);
    setIsDisbursementTypeDrawerOpen(true);
  }

  function handleCreateDisbursementType(record?: DisbursementType) {
    void queryClient.invalidateQueries({ queryKey: DisbursementTypeQueryKeys.all() });
    if (pendingDisbursementTypeItemId) {
      const name =
        record?.disbursementTypeName ||
        (record as unknown as { defaultAccountName?: string })?.defaultAccountName ||
        (record as unknown as { name?: string })?.name ||
        "";
      if (name) {
        const expenseAccount = record?.generatedAccounts?.find((account) => account.role === "EXPENSE") ?? record?.generatedAccounts?.[0];
        const accountCode = expenseAccount?.accountCode || (record as unknown as { accountCode?: string })?.accountCode || "";
        const accountTitle = expenseAccount?.accountTitle || (record as unknown as { accountTitle?: string })?.accountTitle || "";

        page.updateItem(pendingDisbursementTypeItemId, {
          disbursementType: name,
          expenseType: name,
          type: name,
          accountCode,
          accountTitle,
        });
      }
    }
    setPendingDisbursementTypeItemId(null);
    setIsDisbursementTypeDrawerOpen(false);
  }
  function handleCreateParty(record: PartyInformationRecord) {
    const responsibilityCenter = getRevolvingFundPartyResponsibilityCenter(record, responsibilityCenterStore.centers);

    page.updateField("partyCode", record.partyCodeNo);
    page.updateField("partyName", getPartyDisplayName(record));
    if (responsibilityCenter.responsibilityCenterCode || responsibilityCenter.responsibilityCenter) {
      page.updateField("responsibilityCenterCode", responsibilityCenter.responsibilityCenterCode);
      page.updateField("responsibilityCenter", responsibilityCenter.responsibilityCenter);
    } else {
      page.updateField("responsibilityCenterCode", "");
      page.updateField("responsibilityCenter", "");
    }
    setIsPartyDrawerOpen(false);
  }
  function handleOpenSupplierDrawer(rowId: string) {
    setPendingSupplierItemId(rowId);
    setIsSupplierDrawerOpen(true);
  }
  function handleCreateSupplier(record: PartyInformationRecord) {
    void queryClient.invalidateQueries({ queryKey: PartyManagementQueryKeys.all() });

    if (pendingSupplierItemId) {
      const currentItem = page.values.items.find((item) => item.id === pendingSupplierItemId);
      const autoFill = getRevolvingFundSupplierAutoFill(record, currentItem, {
        responsibilityCenters: responsibilityCenterStore.centers,
        vatOptions,
        ewtOptions,
        taxCodes,
      });

      page.updateItem(pendingSupplierItemId, autoFill);
    }
    setPendingSupplierItemId(null);
    setIsSupplierDrawerOpen(false);
  }
  function handleOpenEntryResponsibilityCenterDrawer(rowId: string) {
    setPendingResponsibilityCenterItemId(rowId);
    setIsEntryResponsibilityCenterDrawerOpen(true);
  }

  function handleCreateEntryResponsibilityCenter(center: ResponsibilityCenter) {
    if (pendingResponsibilityCenterItemId) {
      page.updateItem(pendingResponsibilityCenterItemId, {
        responsibilityCenterCode: center.code,
        responsibilityCenterName: center.name,
      });
    }
    setPendingResponsibilityCenterItemId(null);
    setIsEntryResponsibilityCenterDrawerOpen(false);
  }

  return (
    <>
      <section className="grid gap-5">
        <RevolvingFundActionHeader hasApprovalSetup={hasApprovalSetup} page={page} onPreview={() => page.setIsPreviewOpen(true)} />
        <RevolvingFundDetailsFields
          canAddPartyName={partyStore.permissions.canCreate}
          canAddProjectName={projectStore.permissions.canCreate}
          canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
          page={page}
          onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
          onOpenProjectDrawer={() => setIsProjectDrawerOpen(true)}
          onOpenResponsibilityCenterDrawer={() => setIsResponsibilityCenterDrawerOpen(true)}
        />
        <RevolvingFundEntrySection
          canAddDisbursementType={disbursementTypeStore.permissions.canCreate}
          canAddResponsibilityCenter={responsibilityCenterStore.permissions.canCreate}
          canAddSupplier={partyStore.permissions.canCreate}
          page={page}
          onOpenDisbursementTypeDrawer={handleOpenDisbursementTypeDrawer}
          onOpenResponsibilityCenterDrawer={handleOpenEntryResponsibilityCenterDrawer}
          onOpenSupplierDrawer={handleOpenSupplierDrawer}
        />
        <ModuleSection collapsible number={5} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleScope="RF" moduleName="Revolving Fund"
            attachments={<RevolvingFundFileAttachmentFields page={page} />}
            currentApprover={
              approvalTransaction?.approvers.find((approver) => approver.userId === approvalTransaction.currentApproverId)?.name ??
              approvalTransaction?.blockerName ??
              (approvalTransaction ? "Approval completed" : hasApprovalSetup ? "No pending approval" : "No approval workflow configured")
            }
            approvalLevel={(() => {
              const approver = approvalTransaction?.approvers.find((item) => item.userId === approvalTransaction.currentApproverId);
              return approver ? `Level ${approver.sequence} - ${approver.name}` : approvalTransaction ? "Completed" : "—";
            })()}
            remarks={
              approvalTransaction?.approvers.find((approver) => approver.userId === approvalTransaction.currentApproverId)?.remarks ?? ""
            }
            approvalHistory={createApprovalHistory(approvalHistoryQuery.data, approvalTransaction)}
            auditTrail={createAuditTrail(page.record, "fund")}
          />
        </ModuleSection>
      </section>
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isPartyDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Employee"
        title="Add Custodian"
        onAddRecord={partyStore.addRecord}
        onClose={() => setIsPartyDrawerOpen(false)}
        onCreateParty={handleCreateParty}
      />
      <PartyManagementDrawer
        isOpen={!page.isReadonly && isSupplierDrawerOpen}
        isPending={partyStore.isMutating}
        records={partyStore.records}
        suggestedPartyType="Vendor"
        title="Add Supplier/Payee"
        onAddRecord={partyStore.addRecord}
        onClose={() => {
          setPendingSupplierItemId(null);
          setIsSupplierDrawerOpen(false);
        }}
        onCreateParty={handleCreateSupplier}
      />
      <ProjectMaintenanceDrawer
        isOpen={!page.isReadonly && isProjectDrawerOpen}
        mode="add"
        onClose={() => setIsProjectDrawerOpen(false)}
        onSaved={(project) => {
          page.updateField("projectCode", project.projectCode);
          page.updateField("projectName", project.projectName);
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
        isOpen={!page.isReadonly && isEntryResponsibilityCenterDrawerOpen}
        mode="add"
        onClose={() => {
          setPendingResponsibilityCenterItemId(null);
          setIsEntryResponsibilityCenterDrawerOpen(false);
        }}
        onSaved={handleCreateEntryResponsibilityCenter}
      />
      <DisbursementTypeDrawer
        isOpen={!page.isReadonly && isDisbursementTypeDrawerOpen}
        kind="disbursement"
        mode="add"
        permissions={disbursementTypeStore.permissions}
        onClose={() => {
          setPendingDisbursementTypeItemId(null);
          setIsDisbursementTypeDrawerOpen(false);
        }}
        onSaved={handleCreateDisbursementType}
      />
      <RevolvingFundReportPreview
        isOpen={page.isPreviewOpen}
        onClose={() => page.setIsPreviewOpen(false)}
        onGeneratePdf={() => openRevolvingFundPdf(page.values)}
        page={page}
      />
    </>
  );
}

function createApprovalHistory(
  events: Awaited<ReturnType<typeof GetApprovalTransactionHistory>> | undefined,
  transaction?: ApprovalTransactionApiRecord,
): ModuleApprovalTimelineItem[] {
  const approvalEvents = events?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)) ?? [];
  if (approvalEvents.length) {
    return approvalEvents.map((event) => ({
      label: event.label,
      detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
    }));
  }
  if (!transaction) return [{ label: "No approval history", detail: "This fund has not been submitted for approval." }];
  return [
    { label: "Submitted for approval", detail: new Date(transaction.requestedAt).toLocaleString(), completed: true },
    ...transaction.approvers
      .slice()
      .sort((first, second) => first.sequence - second.sequence)
      .map((approver) => ({
        label: approver.status,
        detail: `Level ${approver.sequence} · ${approver.name}${approver.approvedAt ? ` · ${new Date(approver.approvedAt).toLocaleString()}` : ""}${approver.remarks ? ` · ${approver.remarks}` : ""}`,
        active: approver.userId === transaction.currentApproverId,
        completed: approver.status.toLowerCase() === "approved",
      })),
  ];
}

function createAuditTrail(
  record: { createdAt: string; createdBy: string; updatedAt: string; updatedBy: string } | null | undefined,
  label: string,
): ModuleApprovalTimelineItem[] {
  if (!record) return [{ label: "Not saved", detail: `Audit events will appear after this ${label} is saved.` }];
  const events: ModuleApprovalTimelineItem[] = [
    { label: "Created", detail: `${record.createdBy || "System"} · ${new Date(record.createdAt).toLocaleString()}`, completed: true },
  ];
  if (record.updatedAt && record.updatedAt !== record.createdAt) {
    events.push({
      label: "Last updated",
      detail: `${record.updatedBy || "System"} · ${new Date(record.updatedAt).toLocaleString()}`,
      completed: true,
    });
  }
  return events;
}
