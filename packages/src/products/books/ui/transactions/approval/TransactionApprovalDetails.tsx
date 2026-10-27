import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";

export function TransactionApprovalDetails({
  hasApprovalSetup,
  transaction,
}: {
  hasApprovalSetup: boolean;
  transaction?: ApprovalTransactionApiRecord;
}) {
  const currentApprover = transaction
    ? transaction.approvers.find((approver) => approver.userId === transaction.currentApproverId)
    : undefined;
  const currentApproverLabel = currentApprover?.name ?? transaction?.blockerName ?? (
    transaction ? "Approval completed" : hasApprovalSetup ? "No pending approval" : "No approval workflow configured"
  );
  const approvalLevel = currentApprover
    ? `Level ${currentApprover.sequence} - ${currentApprover.name}`
    : transaction
      ? "Completed"
      : "—";

  return (
    <div className="rounded-md border border-darknavy/10 p-4">
      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <div>
          <div className="mb-1.5 text-sm font-medium text-darknavy">Current Approver</div>
          <div className="rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-sm text-darknavy/70">
            {currentApproverLabel}
          </div>
        </div>
        <div>
          <div className="mb-1.5 text-sm font-medium text-darknavy">Approval Level</div>
          <div className="rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-sm text-darknavy/70">
            {approvalLevel}
          </div>
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="approval-remarks" className="mb-1.5 block text-sm font-medium text-darknavy">
          Remarks
        </label>
        <AppLimitedTextarea
          id="approval-remarks"
          value={transaction?.remarks ?? ""}
          readOnly
          maxLength={500}
          placeholder="No remarks yet."
          className="min-h-20 resize-y rounded-md border-darknavy/10 px-3 py-2 read-only:bg-offwhite"
        />
      </div>
    </div>
  );
}
