import { Undo2 } from "lucide-react";
import {
  WorkspaceReturnRefundFailedMessage,
  WorkspaceReturnRefundStatusLabels,
  WorkspaceReturnReasonOptions,
  WorkspaceReturnRequestStatusOptions,
} from "@gr8books/frontend/platform/constants/workspace/return-and-refund/WorkspaceReturnAndRefundConstants";
import { formatWorkspaceReturnAmount } from "@gr8books/frontend/platform/data/workspace/return-and-refund/WorkspaceReturnAndRefundData";
import type { WorkspaceReturnRequestRecord } from "@gr8books/frontend/platform/types/workspace/return-and-refund/WorkspaceReturnAndRefundTypes";
import { ModuleActionMenu } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";

type WorkspaceReturnRequestTableRowProps = {
  record: WorkspaceReturnRequestRecord;
  onCancel: (record: WorkspaceReturnRequestRecord) => void;
};

export function WorkspaceReturnRequestTableRow({ record, onCancel }: WorkspaceReturnRequestTableRowProps) {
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
        <span
          className={joinClasses(
            "inline-flex w-fit rounded-md px-2.5 py-1 text-xs font-semibold ring-1",
            status?.className,
          )}
        >
          {status?.label ?? record.status}
        </span>
        {record.refundStatus === "FAILED" ? (
          <p className="mt-1 text-xs font-medium text-coralpink">{WorkspaceReturnRefundFailedMessage}</p>
        ) : null}
      </td>
      <td className="px-4 py-4 text-sm font-medium text-darknavy">
        {record.refundStatus ? WorkspaceReturnRefundStatusLabels[record.refundStatus] : "-"}
      </td>
      <td className="px-4 py-4 text-sm font-medium text-darknavy">{formatDate(record.createdAt)}</td>
      <td className="px-4 py-4">
        {record.status === "PENDING_REVIEW" ? (
          <ModuleActionMenu
            label={`Open actions for return request ${record.invoiceNo}`}
            items={[
              {
                icon: Undo2,
                label: "Cancel request",
                onSelect: () => onCancel(record),
                tone: "danger",
                type: "button",
              },
            ]}
          />
        ) : null}
      </td>
    </tr>
  );
}
