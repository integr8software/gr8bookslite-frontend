import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import {
  WorkspaceReturnRefundStatusLabels,
  WorkspaceReturnReasonOptions,
  WorkspaceReturnRequestStatusOptions,
} from "@gr8books/frontend/platform/constants/workspace/return-and-refund/WorkspaceReturnAndRefundConstants";
import { isMasterRefundRetryable } from "@gr8books/frontend/platform/data/master/refund-requests/MasterRefundRequestData";
import { formatWorkspaceReturnAmount } from "@gr8books/frontend/platform/data/workspace/return-and-refund/WorkspaceReturnAndRefundData";
import type {
  MasterRefundRequestDecision,
  MasterRefundRequestRecord,
} from "@gr8books/frontend/platform/types/master/refund-requests/MasterRefundRequestTypes";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";

type MasterRefundRequestTableRowProps = {
  record: MasterRefundRequestRecord;
  onRetry: (record: MasterRefundRequestRecord) => void;
  onReview: (record: MasterRefundRequestRecord, decision: MasterRefundRequestDecision) => void;
};

export function MasterRefundRequestTableRow({ record, onRetry, onReview }: MasterRefundRequestTableRowProps) {
  const status = WorkspaceReturnRequestStatusOptions.find((option) => option.value === record.status);
  const reason = WorkspaceReturnReasonOptions.find((option) => option.value === record.reason);

  return (
    <tr className="module-table-row">
      <td className="px-4 py-4 text-sm font-semibold text-darknavy">{record.companyName}</td>
      <td className="px-4 py-4 text-sm font-medium text-darknavy">{record.targetLabel}</td>
      <td className="px-4 py-4 text-sm font-medium text-darknavy">{record.invoiceNo}</td>
      <td className="px-4 py-4 text-sm font-medium text-darknavy">{reason?.label ?? record.reason}</td>
      <td className="px-4 py-4 text-sm font-semibold text-darknavy">{formatWorkspaceReturnAmount(record.suggestedAmount)}</td>
      <td className="px-4 py-4 text-sm font-semibold text-darknavy">
        {record.approvedAmount === null ? "-" : formatWorkspaceReturnAmount(record.approvedAmount)}
      </td>
      <td className="px-4 py-4">
        <span className={joinClasses("inline-flex w-fit rounded-md px-2.5 py-1 text-xs font-semibold ring-1", status?.className)}>
          {status?.label ?? record.status}
        </span>
      </td>
      <td className="px-4 py-4 text-sm font-medium text-darknavy">
        {record.refundStatus ? WorkspaceReturnRefundStatusLabels[record.refundStatus] : "-"}
      </td>
      <td className="px-4 py-4 text-sm font-medium text-darknavy">{formatDate(record.createdAt)}</td>
      <td className="px-4 py-4">
        {record.status === "PENDING_REVIEW" ? (
          <ModuleActionMenu
            label={`Open actions for refund request ${record.invoiceNo}`}
            items={[
              { icon: CheckCircle2, label: "Approve", onSelect: () => onReview(record, "approve"), type: "button" },
              { icon: XCircle, label: "Reject", onSelect: () => onReview(record, "reject"), tone: "danger", type: "button" },
            ]}
          />
        ) : isMasterRefundRetryable(record) ? (
          <ModuleActionMenu
            label={`Open actions for refund request ${record.invoiceNo}`}
            items={[{ icon: RotateCcw, label: "Retry refund", onSelect: () => onRetry(record), type: "button" }]}
          />
        ) : null}
      </td>
    </tr>
  );
}
