import { useEffect, useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { RevolvingFundReplenishmentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import type {
  RevolvingFundReplenishmentConfirmationAction,
  RevolvingFundReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";

export function RevolvingFundReplenishmentApprovalDetail({
  hasApprovalSetup,
  isActionPending,
  onRequestConfirmation,
  status,
  transaction,
}: {
  hasApprovalSetup: boolean;
  isActionPending: boolean;
  onRequestConfirmation: (action: RevolvingFundReplenishmentConfirmationAction, remarks?: string) => void;
  status: RevolvingFundReplenishmentStatus;
  transaction?: ApprovalTransactionApiRecord;
}) {
  const currentApprover = transaction?.approvers.find((approver) => approver.userId === transaction.currentApproverId);
  const currentApproverLabel =
    currentApprover?.name ??
    transaction?.blockerName ??
    (transaction ? "Approval completed" : hasApprovalSetup ? "No pending approval" : "No approval workflow configured");
  const approvalLevel = currentApprover ? `Level ${currentApprover.sequence} - ${currentApprover.name}` : transaction ? "Completed" : "—";
  const canAct = Boolean(hasApprovalSetup && status === RevolvingFundReplenishmentStatuses.ForApproval && transaction?.canUpdateStatus);
  const [remarks, setRemarks] = useState(currentApprover?.remarks ?? "");

  useEffect(() => setRemarks(currentApprover?.remarks ?? ""), [currentApprover?.remarks, transaction?.id]);

  return (
    <div className="rounded-md border border-darknavy/10 p-4">
      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <ReadonlyField label="Current Approver" value={currentApproverLabel} />
        <ReadonlyField label="Approval Level" value={approvalLevel} />
      </div>
      <div className="mt-3">
        <label htmlFor="rfr-approval-remarks" className="mb-1.5 block text-sm font-medium text-darknavy">Remarks</label>
        <AppLimitedTextarea
          id="rfr-approval-remarks"
          value={remarks}
          onChange={(event) => setRemarks(event.target.value)}
          readOnly={!canAct}
          disabled={isActionPending}
          maxLength={500}
          placeholder={!canAct ? "" : "No remarks yet."}
          className="min-h-20 resize-y rounded-md border-darknavy/10 px-3 py-2 read-only:bg-offwhite"
        />
      </div>
      {hasApprovalSetup && status === RevolvingFundReplenishmentStatuses.ForApproval ? (
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <ApprovalButton disabled={!canAct || isActionPending} label="Disapprove" tone="danger" onClick={() => onRequestConfirmation("disapprove", remarks)} />
          <ApprovalButton disabled={!canAct || isActionPending} label="Approve" onClick={() => onRequestConfirmation("approve", remarks)} />
        </div>
      ) : null}
    </div>
  );
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return <div><div className="mb-1.5 text-sm font-medium text-darknavy">{label}</div><div className="rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-sm text-darknavy/70">{value}</div></div>;
}

function ApprovalButton({ disabled, label, onClick, tone = "primary" }: { disabled: boolean; label: string; onClick: () => void; tone?: "danger" | "primary" }) {
  const Icon = tone === "danger" ? ThumbsDown : ThumbsUp;
  return <button type="button" disabled={disabled} onClick={onClick} className={tone === "danger" ? "inline-flex h-9 min-w-40 items-center justify-center gap-2 rounded-md border border-coralpink/25 px-3 text-sm font-semibold text-coralpink transition hover:bg-coralpink/10 disabled:cursor-not-allowed disabled:opacity-50" : "inline-flex h-9 min-w-40 items-center justify-center gap-2 rounded-md bg-skyblue px-3 text-sm font-semibold text-white transition hover:bg-skyblue/90 disabled:cursor-not-allowed disabled:opacity-50"}><Icon className="h-4 w-4" aria-hidden="true" />{label}</button>;
}
