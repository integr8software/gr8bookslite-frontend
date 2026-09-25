import { useEffect, useState } from "react";
import type { ApprovalTransactionApiRecord } from "@/app/src/types/modules/approval-management/ApprovalTransactionTypes";
import { PettyCashVoucherStatuses } from "@/app/src/constants/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import type {
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherStatus,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";

export function PettyCashVoucherApprovalDetail({
  hasApprovalSetup,
  onRequestConfirmation,
  isActionPending,
  status,
  transaction,
}: {
  hasApprovalSetup: boolean;
  isActionPending: boolean;
  onRequestConfirmation: (action: PettyCashVoucherConfirmationAction, remarks?: string) => void;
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
  const canAct = Boolean(hasApprovalSetup && status === PettyCashVoucherStatuses.ForApproval && transaction?.canUpdateStatus);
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
          readOnly={!canAct}
          disabled={isActionPending}
          maxLength={500}
          placeholder="No remarks yet."
          className="min-h-20 resize-y rounded-md border-darknavy/10 px-3 py-2 read-only:bg-offwhite"
        />
      </div>
      {hasApprovalSetup && status === PettyCashVoucherStatuses.ForApproval ? (
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={!canAct || isActionPending}
            onClick={() => onRequestConfirmation("disapprove", remarks)}
            className="inline-flex h-9 min-w-40 items-center justify-center gap-2 rounded-md border border-coralpink/25 px-3 text-sm font-semibold text-coralpink transition hover:bg-coralpink/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ThumbsDown className="h-4 w-4" aria-hidden="true" />
            Disapprove
          </button>
          <button
            type="button"
            disabled={!canAct || isActionPending}
            onClick={() => onRequestConfirmation("approve", remarks)}
            className="inline-flex h-9 min-w-40 items-center justify-center gap-2 rounded-md bg-skyblue px-3 text-sm font-semibold text-white transition hover:bg-skyblue/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ThumbsUp className="h-4 w-4" aria-hidden="true" />
            Approve
          </button>
        </div>
      ) : null}
      {hasApprovalSetup && status === PettyCashVoucherStatuses.Saved ? (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            disabled={isActionPending}
            onClick={() => onRequestConfirmation("undoApprove")}
            className="inline-flex h-9 min-w-40 items-center justify-center gap-2 rounded-md border border-darknavy/10 px-3 text-sm font-semibold text-darknavy transition hover:bg-darknavy/5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            Undo Approved
          </button>
        </div>
      ) : null}
      {hasApprovalSetup && status === PettyCashVoucherStatuses.Disapproved ? (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            disabled={isActionPending}
            onClick={() => onRequestConfirmation("undoDisapprove")}
            className="inline-flex h-9 min-w-40 items-center justify-center gap-2 rounded-md border border-darknavy/10 px-3 text-sm font-semibold text-darknavy transition hover:bg-darknavy/5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            Undo Disapproved
          </button>
        </div>
      ) : null}
    </div>
  );
}
