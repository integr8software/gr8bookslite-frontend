import Link from "next/link";
import { CheckCircle2, ExternalLink, FileText, Route, ThumbsDown, XCircle } from "lucide-react";
import { ModuleDrawer } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleDrawer";
import { joinClasses, moduleAccentClassNames } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { ApprovedStatus, DoneStatus } from "@gr8books/frontend/products/books/constants/approval-management/ApprovalTransactionConstants";
import {
  formatApproverStatus,
  getApprovalTransactionSourceHref,
} from "@gr8books/frontend/products/books/data/approval-management/ApprovalTransactionData";
import type { ApprovalTransactionRow } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { TransactionApprovalHistory } from "@gr8books/frontend/products/books/ui/transactions/approval/TransactionApprovalHistory";

type Props = {
  isApproving: boolean;
  isDisapproving: boolean;
  record: ApprovalTransactionRow | null;
  onApprove: (record: ApprovalTransactionRow) => void;
  onClose: () => void;
  onDisapprove: (record: ApprovalTransactionRow) => void;
};

export function ApprovalTransactionPreview({ isApproving, isDisapproving, onApprove, onClose, onDisapprove, record }: Props) {
  const isPending = isApproving || isDisapproving;
  const canAct = Boolean(record?.canAct && !isPending);
  const voucherHref = record ? getApprovalTransactionSourceHref(record) : null;

  return (
    <ModuleDrawer
      ariaLabel={record ? `Review approval transaction ${record.referenceNo}` : "Approval transaction review"}
      compactMobileHeader
      isOpen={Boolean(record)}
      title={
        record ? (
          <>
            <span className="sm:hidden">{record.referenceNo}</span>
            <span className="hidden sm:inline">Preview {record.referenceNo}</span>
          </>
        ) : (
          "Transaction Preview"
        )
      }
      description={
        <>
          <span className="sm:hidden">{record?.canAct ? "Ready for your decision" : record?.statusLabel}</span>
          <span className="hidden sm:inline">Review the transaction route before approving or disapproving.</span>
        </>
      }
      eyebrow={
        <span className="inline-flex items-center gap-2">
          <Route className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sm:hidden">Review approval</span>
          <span className="hidden sm:inline">Approval transaction</span>
        </span>
      }
      footer={
        <div className="grid gap-2">
          {record && !record.canAct ? (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-900 sm:hidden" role="status">
              {record.statusLabel === DoneStatus
                ? "This transaction is already complete."
                : `${record.statusLabel}. Only an eligible approver can take action.`}
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="hidden h-10 min-w-28 items-center justify-center rounded-lg border border-darknavy/10 bg-white px-4 text-sm font-semibold text-darknavy transition hover:bg-darknavy/5 disabled:cursor-not-allowed disabled:opacity-60 sm:inline-flex"
            >
              Close
            </button>
            <button
              type="button"
              disabled={!canAct}
              onClick={() => record && onDisapprove(record)}
              className={joinClasses(
                "h-11 min-w-0 items-center justify-center gap-2 rounded-lg border border-coralpink/25 bg-white px-2 text-sm font-semibold text-coralpink transition hover:bg-coralpink/10 disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:min-w-32 sm:px-4",
                "inline-flex",
              )}
            >
              {isDisapproving ? (
                <XCircle className="h-4 w-4 animate-pulse" aria-hidden="true" />
              ) : (
                <ThumbsDown className="h-4 w-4" aria-hidden="true" />
              )}
              Disapprove
            </button>
            <button
              type="button"
              disabled={!canAct}
              onClick={() => record && onApprove(record)}
              className={joinClasses(
                "h-11 min-w-0 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:min-w-32 sm:px-4",
                "inline-flex",
                moduleAccentClassNames.button,
              )}
            >
              <CheckCircle2 className={joinClasses("h-4 w-4", isApproving && "animate-pulse")} aria-hidden="true" />
              Approve
            </button>
          </div>
        </div>
      }
      maxWidthClassName="max-w-xl"
      onClose={onClose}
    >
      {record ? (
        <div className="grid gap-5 p-4 sm:p-6">
          {voucherHref ? (
            <div className="flex items-center justify-between rounded-lg border border-skyblue/25 bg-skyblue/5 p-3.5">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-skyblue" aria-hidden="true" />
                <div>
                  <div className="text-xs font-bold text-darknavy">{record.moduleName}</div>
                  <div className="text-xs text-darknavy/60">View complete transaction details</div>
                </div>
              </div>
              <Link
                href={voucherHref}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-skyblue px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-skyblue/90"
              >
                <span>View record</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          ) : null}

          <div className="grid gap-3 rounded-lg border border-darknavy/10 bg-offwhite/35 p-4 sm:grid-cols-2">
            <PreviewField label="Reference" value={record.referenceNo} />
            <PreviewField label="Status" value={record.statusLabel} />
            <PreviewField label="Module" value={record.moduleName} />
            <PreviewField label="Rule" value={record.ruleName} />
            <PreviewField label="Amount" value={record.amount} />
            <PreviewField label="Remarks" value={record.remarks} />
            <PreviewField label="Requested" value={record.requestedAt} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-darknavy">Approval path</h3>
            <div className="mt-3 grid gap-2">
              {record.transaction.approvers
                .slice()
                .sort((first, second) => first.sequence - second.sequence)
                .map((approver) => (
                  <div
                    key={`${record.id}-${approver.userId}`}
                    className="flex items-center gap-3 rounded-lg border border-darknavy/10 bg-white p-3"
                  >
                    <span
                      className={joinClasses(
                        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                        approver.status === ApprovedStatus
                          ? "bg-emerald-100 text-emerald-700"
                          : record.transaction.currentApproverId === approver.userId
                            ? `${moduleAccentClassNames.softBackground} ${moduleAccentClassNames.iconText}`
                            : "bg-darknavy/5 text-darknavy/55",
                      )}
                    >
                      {approver.sequence}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-darknavy">{approver.name}</div>
                      <div className="mt-0.5 text-xs font-medium text-darknavy/50">{formatApproverStatus(approver)}</div>
                      {approver.remarks ? (
                        <div className="mt-1 line-clamp-2 text-xs font-medium text-darknavy/60">{approver.remarks}</div>
                      ) : null}
                    </div>
                  </div>
                ))}
            </div>
          </div>
          <div className="rounded-lg border border-darknavy/10 p-4">
            <TransactionApprovalHistory
              moduleId={record.moduleScope}
              referenceId={record.transaction.referenceId}
              transaction={record.transaction}
            />
          </div>
        </div>
      ) : null}
    </ModuleDrawer>
  );
}

function PreviewField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wide text-darknavy/45">{label}</div>
      <div className="mt-1 text-sm font-semibold text-darknavy">{value}</div>
    </div>
  );
}
