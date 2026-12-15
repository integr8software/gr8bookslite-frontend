import { useEffect, useState } from "react";
import { PettyCashReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import type {
  PettyCashReplenishmentConfirmationAction,
  PettyCashReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";

export function PettyCashReplenishmentApprovalDetail({
  hasApprovalSetup,
  isActionPending,
  status,
  transaction,
}: {
  hasApprovalSetup: boolean;
  isActionPending: boolean;
  status: PettyCashReplenishmentStatus;
  transaction?: ApprovalTransactionApiRecord;
}) {
  const currentApprover = transaction?.approvers.find((approver) => approver.userId === transaction.currentApproverId);
  const currentApproverLabel =
    currentApprover?.name ??
    transaction?.blockerName ??
    (transaction ? "Approval completed" : hasApprovalSetup ? "No pending approval" : "No approval workflow configured");
  const approvalLevel = currentApprover ? `Level ${currentApprover.sequence} - ${currentApprover.name}` : transaction ? "Completed" : "—";
  const [remarks, setRemarks] = useState(currentApprover?.remarks ?? "");

  useEffect(() => setRemarks(currentApprover?.remarks ?? ""), [currentApprover?.remarks, transaction?.id]);

  return (
    <div className="rounded-md border border-darknavy/10 p-4">
      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <ReadonlyField label="Current Approver" value={currentApproverLabel} />
        <ReadonlyField label="Approval Level" value={approvalLevel} />
      </div>
      <div className="mt-3">
        <label htmlFor="pcr-approval-remarks" className="mb-1.5 block text-sm font-medium text-darknavy">Remarks</label>
        <AppLimitedTextarea
          id="pcr-approval-remarks"
          value={remarks}
          onChange={(event) => setRemarks(event.target.value)}
          readOnly
          disabled={isActionPending}
          maxLength={500}
          placeholder=""
          className="min-h-20 resize-y rounded-md border-darknavy/10 px-3 py-2 read-only:bg-offwhite"
        />
      </div>
    </div>
  );
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return <div><div className="mb-1.5 text-sm font-medium text-darknavy">{label}</div><div className="rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-sm text-darknavy/70">{value}</div></div>;
}

