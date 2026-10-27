import Link from "next/link";
import { Eye, FileText, UserCheck } from "lucide-react";
import { DoneStatus } from "@gr8books/frontend/products/books/constants/approval-management/ApprovalTransactionConstants";
import { getApprovalTransactionSourceHref } from "@gr8books/frontend/products/books/data/approval-management/ApprovalTransactionData";
import type { ApprovalTransactionRow } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import {
  ModuleTableActionButton,
  ModuleTableActionLink,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { joinClasses, moduleAccentClassNames } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function ApprovalTransactionTableRow({
  onPreview,
  record,
}: {
  onPreview: (record: ApprovalTransactionRow) => void;
  record: ApprovalTransactionRow;
}) {
  const voucherHref = getApprovalTransactionSourceHref(record);

  return (
    <tr className="module-table-row">
      <td className="align-middle">
        {voucherHref ? (
          <Link href={voucherHref} className="font-semibold text-skyblue transition hover:underline hover:text-skyblue/80">
            {record.referenceNo}
          </Link>
        ) : (
          <div className="font-semibold text-darknavy">{record.referenceNo}</div>
        )}
        <div className="mt-1 text-xs font-medium text-darknavy/45">{record.requestedAt}</div>
      </td>
      <td className="align-middle">
        <div className="font-medium text-darknavy">{record.moduleName}</div>
        <div className="mt-1 text-xs font-medium text-darknavy/45">{record.moduleScope}</div>
      </td>
      <td className="align-middle font-semibold text-darknavy">{record.amount}</td>
      <td className="align-middle">
        <span className="line-clamp-2 text-sm font-medium text-darknavy/70">{record.remarks}</span>
      </td>
      <td className="align-middle font-medium text-darknavy">{record.ruleName}</td>
      <td className="align-middle">
        <span className="inline-flex items-center gap-2 font-medium text-darknavy">
          <UserCheck className={joinClasses("h-4 w-4", moduleAccentClassNames.iconText)} aria-hidden="true" />
          {record.currentApproverName}
        </span>
      </td>
      <td className="align-middle">
        <span className="line-clamp-2 text-sm font-medium text-darknavy/70">{record.approvalPath}</span>
      </td>
      <td className="align-middle">
        <ModuleStatusBadge
          status={record.statusLabel}
          className={
            record.statusLabel === DoneStatus
              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }
        />
      </td>
      <td className="align-middle">
        <ModuleTableActions className="justify-center">
          {voucherHref ? (
            <ModuleTooltip align="end" position="top" title={`View ${record.moduleName}`}>
              <ModuleTableActionLink
                href={voucherHref}
                icon={FileText}
                label={`View ${record.moduleName} ${record.referenceNo}`}
                variant="view"
              />
            </ModuleTooltip>
          ) : null}
          <ModuleTooltip align="end" position="top" title="Preview">
            <ModuleTableActionButton icon={Eye} label={`Preview ${record.referenceNo}`} variant="view" onClick={() => onPreview(record)} />
          </ModuleTooltip>
        </ModuleTableActions>
      </td>
    </tr>
  );
}
