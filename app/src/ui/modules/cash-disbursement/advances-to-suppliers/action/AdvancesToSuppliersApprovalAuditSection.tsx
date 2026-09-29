"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import toast from "react-hot-toast";
import { useHasActiveApprovalWorkflow } from "@/app/src/hooks/shared/approval-management/useHasActiveApprovalWorkflow";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { ApproveApprovalTransaction, DisapproveApprovalTransaction, GetApprovalTransactionHistory, GetApprovalTransactions } from "@/app/src/services/modules/approval-management/ApprovalManagementApi";
import { ApprovalManagementQueryKeys } from "@/app/src/services/modules/approval-management/ApprovalManagementQueryKeys";
import { fetchAdvancesToSuppliersAuditTrail } from "@/app/src/services/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersApi";
import { recordAdvancesToSuppliersAuditLog } from "@/app/src/services/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersAuditLog";
import type { AdvancesToSuppliersActionPageState } from "@/app/src/types/modules/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersTypes";
import { AppDialog } from "@/app/src/ui/shared/app/AppDialog";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { ModuleApprovalAuditPanel } from "@/app/src/ui/shared/module/transaction-layout/ModuleApprovalAuditPanel";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";
import { AdvancesToSuppliersFileAttachmentFields } from "./AdvancesToSuppliersFileAttachmentFields";

type Decision = "approve" | "disapprove";

export function AdvancesToSuppliersApprovalAuditSection({ page }: { page: AdvancesToSuppliersActionPageState }) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const branchName = useAppStore((state) => state.activeBranchName);
  const hasApprovalSetup = useHasActiveApprovalWorkflow("ATS");
  const queryClient = useQueryClient();
  const [remarks, setRemarks] = useState("");
  const [decision, setDecision] = useState<Decision | null>(null);
  const [isPending, setIsPending] = useState(false);
  const record = page.record;
  const transactionsQuery = useQuery({
    queryKey: ApprovalManagementQueryKeys.transactions(companyId),
    queryFn: GetApprovalTransactions,
    enabled: companyId !== null && Boolean(record),
  });
  const transaction = transactionsQuery.data?.find((item) =>
    item.moduleScope === "ATS" && (item.referenceId === record?.id || item.referenceNo === record?.transactionNo),
  );
  const historyQuery = useQuery({
    queryKey: ["approval-management", "transaction-history", "ATS", record?.id],
    queryFn: () => GetApprovalTransactionHistory({ moduleId: "ATS", referenceId: String(record?.id) }),
    enabled: Boolean(record?.id),
  });
  const auditQuery = useQuery({
    queryKey: ["advances-to-suppliers", "audit-trail", record?.id],
    queryFn: () => fetchAdvancesToSuppliersAuditTrail(String(record?.id)),
    enabled: Boolean(companyId && record?.id),
  });
  const currentApprover = transaction?.approvers.find((item) => item.userId === transaction.currentApproverId);
  const canAct = Boolean(hasApprovalSetup && page.values.status === "For Approval" && transaction?.canUpdateStatus);
  const approvalHistory = historyQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)).map((event) => ({
    label: event.label,
    detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
  })) ?? [];
  const fallbackApprovalHistory = transaction ? [
    { label: "Submitted for approval", detail: new Date(transaction.requestedAt).toLocaleString(), completed: true },
    ...transaction.approvers.slice().sort((first, second) => first.sequence - second.sequence).map((approver) => ({
      label: approver.status,
      detail: `Level ${approver.sequence} · ${approver.name}${approver.approvedAt ? ` · ${new Date(approver.approvedAt).toLocaleString()}` : ""}${approver.remarks ? ` · ${approver.remarks}` : ""}`,
      active: approver.userId === transaction.currentApproverId,
      completed: approver.status.toLowerCase() === "approved",
    })),
  ] : [{ label: "No approval history", detail: "This transaction has not been submitted for approval." }];

  async function confirmDecision() {
    if (!decision || !transaction?.canUpdateStatus || !record) return;
    setIsPending(true);
    try {
      const payload = { transactionId: transaction.id, data: { remarks: remarks.trim() || null } };
      if (decision === "approve") await ApproveApprovalTransaction(payload);
      else await DisapproveApprovalTransaction(payload);
      recordAdvancesToSuppliersAuditLog("UPDATE", record, { branchId, branchName },
        `Advances to Suppliers ${record.transactionNo} was ${decision === "approve" ? "approved" : "disapproved"}.`);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(companyId) }),
        queryClient.invalidateQueries({ queryKey: ["approval-management", "transaction-history", "ATS", record.id] }),
        queryClient.invalidateQueries({ queryKey: ["advances-to-suppliers", "audit-trail", record.id] }),
        page.refreshRecord(),
      ]);
      toast.success(decision === "approve" ? "Transaction approved." : "Transaction disapproved.");
      setDecision(null);
      setRemarks("");
    } catch {
      toast.error(decision === "approve" ? "Could not approve this transaction." : "Could not disapprove this transaction.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <ModuleSection collapsible number={5} title="Attachments, Approval & Audit" flush>
          <ModuleApprovalAuditPanel compact layout="three-column" moduleScope="ATS" moduleName="Advances to Suppliers"
        attachments={<AdvancesToSuppliersFileAttachmentFields page={page} />}
        approvalDetails={hasApprovalSetup && page.values.status === "For Approval" && transaction ?
          <div className="rounded-md border border-darknavy/10 p-4">
            <div className="grid gap-3 lg:grid-cols-2">
              <div><div className="mb-1.5 text-sm font-medium text-darknavy">Current Approver</div>
                <div className="rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-sm text-darknavy/70">
                  {currentApprover?.name ?? transaction?.blockerName ?? (hasApprovalSetup ? "No pending approval" : "No approval workflow configured")}
                </div></div>
              <div><div className="mb-1.5 text-sm font-medium text-darknavy">Approval Level</div>
                <div className="rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-sm text-darknavy/70">
                  {currentApprover ? `Level ${currentApprover.sequence} - ${currentApprover.name}` : transaction ? "Completed" : "—"}
                </div></div>
            </div>
            <label htmlFor="ats-approval-remarks" className="mb-1.5 mt-3 block text-sm font-medium text-darknavy">Remarks</label>
            <AppLimitedTextarea id="ats-approval-remarks" value={remarks} onChange={(event) => setRemarks(event.target.value)}
              readOnly={!canAct} disabled={isPending} maxLength={500} placeholder="No remarks yet."
              className="min-h-20 resize-y rounded-md border-darknavy/10 px-3 py-2 read-only:bg-offwhite" />
            {hasApprovalSetup && page.values.status === "For Approval" ? (
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button type="button" disabled={!canAct || isPending} onClick={() => setDecision("disapprove")}
                  className="inline-flex h-9 min-w-40 items-center justify-center gap-2 rounded-md border border-coralpink/25 px-3 text-sm font-semibold text-coralpink hover:bg-coralpink/10 disabled:opacity-50">
                  <ThumbsDown className="h-4 w-4" />Disapprove</button>
                <button type="button" disabled={!canAct || isPending} onClick={() => setDecision("approve")}
                  className="inline-flex h-9 min-w-40 items-center justify-center gap-2 rounded-md bg-skyblue px-3 text-sm font-semibold text-white hover:bg-skyblue/90 disabled:opacity-50">
                  <ThumbsUp className="h-4 w-4" />Approve</button>
              </div>
            ) : null}
          </div> : undefined
        }
        approvalHistory={approvalHistory.length ? approvalHistory : fallbackApprovalHistory}
        auditTrail={auditQuery.data?.length ? auditQuery.data.map((event) => ({
          label: event.label,
          detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
        })) : record ? [{ label: "Created", detail: `${record.createdBy} · ${new Date(record.createdAt).toLocaleString()}` }] :
          [{ label: "Not saved", detail: "Audit events will appear after this advance is saved." }]}
      />
      <AppDialog isOpen={Boolean(decision)} title={decision === "approve" ? "Approve Advances to Suppliers?" : "Disapprove Advances to Suppliers?"}
        description={`This will ${decision === "approve" ? "approve" : "disapprove"} ${record?.transactionNo ?? "this advance"}.`}
        confirmLabel={decision === "approve" ? "Approve" : "Disapprove"} cancelLabel="Cancel"
        isPending={isPending} tone={decision === "approve" ? "success" : "danger"}
        onCancel={() => setDecision(null)} onConfirm={confirmDecision} />
    </ModuleSection>
  );
}
