"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { RevolvingFundReplenishmentLink } from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { useRevolvingFundReplenishmentActionPage } from "@/app/src/hooks/modules/cash-disbursement/revolving-fund-replenishment/useRevolvingFundReplenishmentActionPage";
import { useHasActiveApprovalWorkflow } from "@/app/src/hooks/shared/approval-management/useHasActiveApprovalWorkflow";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import type { RevolvingFundReplenishmentActionMode } from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { PartyInformationRecord } from "@/app/src/types/modules/party-management/PartyManagementTypes";
import { RevolvingFundReplenishmentActionHeader } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentActionHeader";
import { RevolvingFundReplenishmentFileAttachmentFields } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentFileAttachmentFields";
import { RevolvingFundReplenishmentDetailsFields } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentDetailsFields";
import { RevolvingFundReplenishmentEntrySection } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/entries/RevolvingFundReplenishmentEntrySection";
import { RevolvingFundReplenishmentNotFound } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/action/RevolvingFundReplenishmentNotFound";
import { RevolvingFundReplenishmentReportPreview } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/reports/RevolvingFundReplenishmentReportPreview";
import { openRevolvingFundReplenishmentPdf } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/reports/RevolvingFundReplenishmentPdf";
import { PartyManagementDrawer } from "@/app/src/ui/modules/party-management/dialogs/PartyManagementDrawer";
import { ResponsibilityCenterDrawer } from "@/app/src/ui/modules/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useFormSignatories } from "@/app/src/hooks/shared/form-signatory/useFormSignatories";
import { useWorkspaceCompanyRecord } from "@/app/src/hooks/workspace/companies/useWorkspaceCompanyRecord";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import type { ModuleApprovalTimelineItem } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import {
  GetApprovalTransactionHistory,
  GetApprovalTransactions,
} from "@/app/src/services/modules/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@/app/src/services/modules/approval-management/ApprovalManagementQueryKeys";
import type { ApprovalTransactionApiRecord } from "@/app/src/types/modules/approval-management/ApprovalTransactionTypes";

export function RevolvingFundReplenishmentActionPage({ mode }: { mode: RevolvingFundReplenishmentActionMode }) {
  const router = useRouter();
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isSupplierDrawerOpen, setIsSupplierDrawerOpen] = useState(false);
  const [pendingSupplierEntryId, setPendingSupplierEntryId] = useState<string | null>(null);
  const [isResponsibilityCenterDrawerOpen, setIsResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterEntryId, setPendingResponsibilityCenterEntryId] = useState<string | null>(null);
  const partyStore = usePartyManagementStore();
  const page = useRevolvingFundReplenishmentActionPage({
    mode,
    onSaved: () => router.push(RevolvingFundReplenishmentLink),
  });
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const companyQuery = useWorkspaceCompanyRecord(activeCompanyId ? String(activeCompanyId) : undefined);
  const company = companyQuery.data;
  const { signatories } = useFormSignatories("RFR");
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RFR");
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
  if (page.isRecordMissing) return <RevolvingFundReplenishmentNotFound />;
  function handleCreateParty(record: PartyInformationRecord) {
    page.updateField("partyCode", record.partyCodeNo);
    page.updateField("partyName", getPartyDisplayName(record));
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
        <RevolvingFundReplenishmentActionHeader
          hasApprovalSetup={hasApprovalSetup}
          page={page}
          onPreview={() => page.setIsPreviewOpen(true)}
        />
        <RevolvingFundReplenishmentDetailsFields
          canAddPartyName={partyStore.permissions.canCreate}
          page={page}
          onOpenPartyDrawer={() => setIsPartyDrawerOpen(true)}
        />
        <RevolvingFundReplenishmentEntrySection
          canAddSupplierName={partyStore.permissions.canCreate}
          page={page}
          onOpenSupplierDrawer={handleOpenSupplierDrawer}
          onOpenResponsibilityCenterDrawer={handleOpenResponsibilityCenterDrawer}
        />
        <ModuleSection collapsible number={5} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleScope="RFR" moduleName="Revolving Fund Replenishment"
            attachments={<RevolvingFundReplenishmentFileAttachmentFields page={page} />}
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
            auditTrail={createAuditTrail(page.record, "replenishment")}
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
          }
          setPendingResponsibilityCenterEntryId(null);
          setIsResponsibilityCenterDrawerOpen(false);
        }}
      />
      <RevolvingFundReplenishmentReportPreview
        isOpen={page.isPreviewOpen}
        onClose={() => page.setIsPreviewOpen(false)}
        onGeneratePdf={() => openRevolvingFundReplenishmentPdf(page.values, signatories, company)}
        page={page}
        signatories={signatories}
        company={company}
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
  if (!transaction) {
    return [{ label: "No approval history", detail: "This replenishment has not been submitted for approval." }];
  }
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
    {
      label: "Created",
      detail: `${record.createdBy || "System"} · ${new Date(record.createdAt).toLocaleString()}`,
      completed: true,
    },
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
