"use client";
import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { ModuleScopeAts, useAdvancesToSuppliersApprovalAudit } from "@gr8books/frontend/products/books/hooks/cash-disbursements/advances-to-suppliers/useAdvancesToSuppliersApprovalAudit";
import type { AdvancesToSuppliersActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { AdvancesToSuppliersFileAttachmentFields } from "./AdvancesToSuppliersFileAttachmentFields";
type Decision = "approve" | "disapprove";
export function AdvancesToSuppliersApprovalAuditSection({ page }: { page: AdvancesToSuppliersActionPageState }) {
  const [remarks, setRemarks] = useState("");
  const [decision, setDecision] = useState<Decision | null>(null);
  const record = page.record;
  const {
    approvalHistory,
    auditTrail,
    canAct,
    currentApprover,
    handleDecision,
    hasApprovalSetup,
    isPending,
    transaction,
  } = useAdvancesToSuppliersApprovalAudit(page);
  async function confirmDecision() {
    if (!decision) return;
    const ok = await handleDecision(decision, remarks);
    if (ok) {
      setDecision(null);
      setRemarks("");
    }
  }
  return (
    <TransactionSection collapsible number={6} title="Attachments, Approval & Audit" flush>
      <ModuleApprovalAuditPanel
        compact
        layout="three-column"
        moduleName="Advances to Supplier"
        recordId={record?.id} isUnsaved={!record?.id}
        attachments={<AdvancesToSuppliersFileAttachmentFields page={page} />}
        approvalDetails={
          hasApprovalSetup && page.values.status === "For Approval" && transaction ? (
            <div className="rounded-md border border-darknavy/10 p-4">
              <div className="grid gap-3 lg:grid-cols-2">
                <div>
                  <div className="mb-1.5 text-sm font-medium text-darknavy">Current Approver</div>
                  <div className="rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-sm text-darknavy/70">
                    {currentApprover?.name ?? transaction?.blockerName ?? (hasApprovalSetup ? "No pending approval" : "No approval workflow configured")}
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 text-sm font-medium text-darknavy">Approval Level</div>
                  <div className="rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-sm text-darknavy/70">
                    {currentApprover ? `Level ${currentApprover.sequence} - ${currentApprover.name}` : transaction ? "Completed" : "—"}
                  </div>
                </div>
              </div>
              <label htmlFor="ats-approval-remarks" className="mb-1.5 mt-3 block text-sm font-medium text-darknavy">
                Remarks
              </label>
              <AppLimitedTextarea
                id="ats-approval-remarks"
                value={remarks}
                onChange={(event) => setRemarks(event.target.value)}
                readOnly={!canAct}
                disabled={isPending}
                maxLength={500}
                placeholder={!canAct ? "" : "No remarks yet."}
                className="min-h-20 resize-y rounded-md border-darknavy/10 px-3 py-2 read-only:bg-offwhite"
              />
              {hasApprovalSetup && page.values.status === "For Approval" ? (
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    disabled={!canAct || isPending}
                    onClick={() => setDecision("disapprove")}
                    className="inline-flex h-9 min-w-40 items-center justify-center gap-2 rounded-md border border-coralpink/25 px-3 text-sm font-semibold text-coralpink hover:bg-coralpink/10 disabled:opacity-50"
                  >
                    <ThumbsDown className="h-4 w-4" />
                    Disapprove
                  </button>
                  <button
                    type="button"
                    disabled={!canAct || isPending}
                    onClick={() => setDecision("approve")}
                    className="inline-flex h-9 min-w-40 items-center justify-center gap-2 rounded-md bg-skyblue px-3 text-sm font-semibold text-white hover:bg-skyblue/90 disabled:opacity-50"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    Approve
                  </button>
                </div>
              ) : null}
            </div>
          ) : undefined
        }
        approvalHistory={approvalHistory}
        auditTrail={auditTrail}
      />
      <AppDialog
        isOpen={Boolean(decision)}
        title={decision === "approve" ? "Approve Advances to Suppliers?" : "Disapprove Advances to Suppliers?"}
        description={`This will ${decision === "approve" ? "approve" : "disapprove"} ${record?.transactionNo ?? "this advance"}.`}
        confirmLabel={decision === "approve" ? "Approve" : "Disapprove"}
        cancelLabel="Cancel"
        isPending={isPending}
        tone={decision === "approve" ? "success" : "danger"}
        onCancel={() => setDecision(null)}
        onConfirm={confirmDecision}
      />
    </TransactionSection>
  );
}
