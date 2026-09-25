import { useQuery } from "@tanstack/react-query";
import type { ApprovalTransactionApiRecord } from "@/app/src/types/modules/approval-management/ApprovalTransactionTypes";
import { AppTimeline } from "@/app/src/ui/shared/app/AppTimeline";
import { GetApprovalTransactionHistory } from "@/app/src/services/modules/approval-management/ApprovalManagementApi";

export function TransactionApprovalHistory({
  moduleId,
  referenceId,
  transaction,
}: {
  moduleId?: string;
  referenceId?: string;
  transaction?: ApprovalTransactionApiRecord;
}) {
  const historyQuery = useQuery({
    queryKey: ["approval-management", "transaction-history", moduleId, referenceId],
    queryFn: () => GetApprovalTransactionHistory({ moduleId: moduleId as string, referenceId: referenceId as string }),
    enabled: Boolean(moduleId && referenceId),
  });
  const approvalEvents = historyQuery.data?.filter((event) => /Approved|Disapproved|Approval/i.test(event.label)) ?? [];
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
