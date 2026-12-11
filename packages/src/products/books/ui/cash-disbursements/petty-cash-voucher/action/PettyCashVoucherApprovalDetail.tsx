import { useEffect, useState } from "react";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { PettyCashVoucherStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import type {
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";

export function PettyCashVoucherApprovalDetail({
  hasApprovalSetup,
  isActionPending,
  status,
  transaction,
}: {
  hasApprovalSetup: boolean;
  isActionPending: boolean;
  status: PettyCashVoucherStatus;
  transaction?: ApprovalTransactionApiRecord;
}) {
  const currentApprover = transaction
    ? transaction.approvers.find((approver) => approver.userId === transaction.currentApproverId)
    : undefined;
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
        <div>
          <div className="mb-1.5 text-sm font-medium text-darknavy">Current Approver</div>
          <div className="rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-sm text-darknavy/70">{currentApproverLabel}</div>
        </div>
        <div>
          <div className="mb-1.5 text-sm font-medium text-darknavy">Approval Level</div>
          <div className="rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-sm text-darknavy/70">{approvalLevel}</div>
        </div>
      </div>
      <div className="mt-3">
        <label htmlFor="approval-remarks" className="mb-1.5 block text-sm font-medium text-darknavy">
          Remarks
        </label>
        <AppLimitedTextarea
          id="approval-remarks"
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
