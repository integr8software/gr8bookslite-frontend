import { useTransactionApprovalHistory } from "@gr8books/frontend/shared/hooks/approval-management/useTransactionApprovalHistory";

import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { AppTimeline } from "@gr8books/frontend/products/books/ui/transactions/approval/AppTimeline";

export function TransactionApprovalHistory({
  moduleId,
  referenceId,
  transaction,
}: {
  moduleId?: string;
  referenceId?: string;
  transaction?: ApprovalTransactionApiRecord;
}) {
  const historyQuery = useTransactionApprovalHistory(moduleId, referenceId);
  if (historyQuery.isFetching && !historyQuery.data)
    return (
      <AppTimeline
        title="Approval History"
        events={[{ label: "Loading approval history", detail: "Please wait while approval activity loads." }]}
      />
    );
  if (historyQuery.isError)
    return (
      <div role="alert">
        <AppTimeline
          title="Approval History"
          events={[{ label: "Approval history unavailable", detail: "Could not load approval activity." }]}
        />
        <button type="button" className="text-darknavy underline" onClick={() => void historyQuery.refetch()}>
          Retry approval history
        </button>
      </div>
    );
  const approvalEvents = historyQuery.data?.filter((event) => /Approved|Disapproved|Returned for Revision|Approval/i.test(event.label)) ?? [];
  const events = approvalEvents.length
    ? approvalEvents.map((event) => ({
        label: event.label,
        detail: `${event.actor} · ${new Date(event.createdAt).toLocaleString()}${event.remarks ? ` · ${event.remarks}` : ""}`,
      }))
    : !transaction
      ? [{ label: "No approval history", detail: "This transaction has not been submitted for approval." }]
      : [
          { label: "Submitted for approval", detail: new Date(transaction.requestedAt).toLocaleString() },
          ...transaction.approvers
            .slice()
            .sort((first, second) => first.sequence - second.sequence)
            .map((approver) => ({
              label: approver.status,
              detail: `Level ${approver.sequence} · ${approver.name}${approver.approvedAt ? ` · ${new Date(approver.approvedAt).toLocaleString()}` : ""}${approver.remarks ? ` · ${approver.remarks}` : ""}`,
            })),
        ];

  return <AppTimeline title="Approval History" events={events} />;
}
