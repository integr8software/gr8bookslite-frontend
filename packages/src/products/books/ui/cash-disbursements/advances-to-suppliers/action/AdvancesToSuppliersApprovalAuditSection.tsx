"use client";
import { ModuleScopeAts, useAdvancesToSuppliersApprovalAudit } from "@gr8books/frontend/products/books/hooks/cash-disbursements/advances-to-suppliers/useAdvancesToSuppliersApprovalAudit";
import type { AdvancesToSuppliersActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { ModuleApprovalAuditPanel } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleApprovalAuditPanel";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { AdvancesToSuppliersFileAttachmentFields } from "./AdvancesToSuppliersFileAttachmentFields";
export function AdvancesToSuppliersApprovalAuditSection({ page }: { page: AdvancesToSuppliersActionPageState }) {
  const record = page.record;
  const {
    approvalHistory,
    auditTrail,
    currentApprover,
    hasApprovalSetup,
    isPending,
    transaction,
  } = useAdvancesToSuppliersApprovalAudit(page);
  // Approve and Disapprove are decided in Approval Transactions; this panel only shows the approval state.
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
                value={currentApprover?.remarks ?? ""}
                readOnly
                disabled={isPending}
                maxLength={500}
                placeholder=""
                className="min-h-20 resize-y rounded-md border-darknavy/10 px-3 py-2 read-only:bg-offwhite"
              />
            </div>
          ) : undefined
        }
        approvalHistory={approvalHistory}
        auditTrail={auditTrail}
      />
    </TransactionSection>
  );
}
