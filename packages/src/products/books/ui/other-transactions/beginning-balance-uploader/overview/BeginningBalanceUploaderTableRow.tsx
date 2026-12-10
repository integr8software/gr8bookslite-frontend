"use client";

import Link from "next/link";
import type { Row } from "@tanstack/react-table";
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  Eye,
  PackageCheck,
  ThumbsDown,
  Trash2,
  Undo2,
  XCircle,
} from "lucide-react";
import {
  canApproveBeginningBalanceUploader,
  canCancelBeginningBalanceUploader,
  canDisapproveBeginningBalanceUploader,
  canEditBeginningBalanceUploader,
  getBeginningBalanceUploaderEditLink,
  getBeginningBalanceUploaderViewLink,
} from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import { getBeginningBalanceUploaderTotals } from "@gr8books/frontend/products/books/data/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderData";
import type {
  BeginningBalanceUploaderRecord,
  BeginningBalanceUploaderStatus,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";
import { formatExchangeRateInput } from "@gr8books/frontend/shared/utils/number.util";

type BeginningBalanceUploaderTableRowProps = {
  row: Row<BeginningBalanceUploaderRecord>;
  onDeleteRecord: (record: BeginningBalanceUploaderRecord) => void;
  onUpdateStatus: (record: BeginningBalanceUploaderRecord, status: BeginningBalanceUploaderStatus) => void;
};

export function BeginningBalanceUploaderTableRow({
  row,
  onDeleteRecord,
  onUpdateStatus,
}: BeginningBalanceUploaderTableRowProps) {
  const record = row.original;
  const isPosted = record.status === "Posted";
  const isDisapproved = record.status === "Disapproved";
  const isCancelled = record.status === "Cancelled";
  const approvalUndoStatus: BeginningBalanceUploaderStatus = "For Approval";
  const cancelStatus: BeginningBalanceUploaderStatus = isCancelled ? "For Approval" : "Cancelled";

  const actionItems: ModuleActionMenuItem[] = [
    {
      href: getBeginningBalanceUploaderViewLink(record.id),
      icon: Eye,
      label: "View",
      type: "link",
    },
    ...(canEditBeginningBalanceUploader(record.status)
      ? [
          {
            href: getBeginningBalanceUploaderEditLink(record.id),
            icon: Edit3,
            label: "Edit",
            type: "link",
          } satisfies ModuleActionMenuItem,
        ]
      : []),
    ...(record.status === "Draft"
      ? [
          {
            icon: Clock3,
            label: "Submit for Approval",
            onSelect: () => onUpdateStatus(record, "For Approval"),
            type: "button",
          } satisfies ModuleActionMenuItem,
        ]
      : []),
    {
      disabled: !canApproveBeginningBalanceUploader(record.status),
      icon: isPosted ? Undo2 : PackageCheck,
      label: isPosted ? "Undo Posted" : "Approve",
      onSelect: () => onUpdateStatus(record, isPosted ? approvalUndoStatus : "Posted"),
      type: "button",
    },
    {
      disabled: !canDisapproveBeginningBalanceUploader(record.status),
      icon: isDisapproved ? Undo2 : ThumbsDown,
      label: isDisapproved ? "Undo Disapproved" : "Disapprove",
      onSelect: () => onUpdateStatus(record, isDisapproved ? approvalUndoStatus : "Disapproved"),
      tone: isDisapproved ? "default" : "danger",
      type: "button",
    },
    {
      disabled: !canCancelBeginningBalanceUploader(record.status),
      icon: isCancelled ? Undo2 : Ban,
      label: isCancelled ? "Uncancelled" : "Cancel",
      onSelect: () => onUpdateStatus(record, cancelStatus),
      tone: isCancelled ? "default" : "danger",
      type: "button",
    },
    {
      icon: Trash2,
      label: "Delete",
      onSelect: () => onDeleteRecord(record),
      tone: "danger",
      type: "button",
    },
  ];

  return (
    <tr className="module-table-row border-b border-darknavy/8 text-darknavy last:border-b-0 hover:bg-slate-50/70 transition-colors">
      {row.getVisibleCells().map((cell) => (
        <td
          key={cell.id}
          className={joinClasses(
            "px-4 py-4 align-middle text-sm text-darknavy",
            getColumnMetaClassName(cell.column.columnDef.meta),
          )}
        >
          <BeginningBalanceUploaderCellContent
            actionItems={actionItems}
            columnId={cell.column.id}
            record={record}
          />
        </td>
      ))}
    </tr>
  );
}

function BeginningBalanceUploaderCellContent({
  actionItems,
  columnId,
  record,
}: {
  actionItems: ModuleActionMenuItem[];
  columnId: string;
  record: BeginningBalanceUploaderRecord;
}) {
  const totals = getBeginningBalanceUploaderTotals(record.rows);

  switch (columnId) {
    case "transactionNumber":
      return (
        <Link
          href={getBeginningBalanceUploaderViewLink(record.id)}
          className="font-semibold text-skyblue hover:underline"
        >
          {record.transactionNumber}
        </Link>
      );

    case "documentDate":
      return (
        <span className="inline-flex items-center gap-2 font-medium">
          <CalendarDays className="h-4 w-4 text-skyblue" aria-hidden="true" />
          {formatDate(record.documentDate)}
        </span>
      );

    case "remarks":
      return (
        <BeginningBalanceUploaderRemarksCell
          remarks={record.remarks}
          rowCount={record.rows.length}
        />
      );

    case "amount":
      return (
        <span className="font-semibold tabular-nums text-darknavy">
          {formatCurrency(totals.debit)}
        </span>
      );

    case "currencyType":
      return (
        <div>
          <div className="font-medium text-darknavy">{record.currencyType}</div>
          <div className="text-xs text-darknavy/55">
            Exchange Rate {formatExchangeRateInput(record.currencyRate)}
          </div>
        </div>
      );

    case "status":
      return <BeginningBalanceUploaderStatusBadge status={record.status} />;

    case "actions":
      return (
        <ModuleTableActions className="w-full !justify-center">
          <ModuleActionMenu
            items={actionItems}
            label={`Actions for beginning balance ${record.transactionNumber}`}
          />
        </ModuleTableActions>
      );

    default:
      return null;
  }
}

function BeginningBalanceUploaderRemarksCell({
  remarks,
  rowCount,
}: {
  remarks: string;
  rowCount: number;
}) {
  const normalizedRemarks = remarks.trim();
  const displayRemarks = normalizedRemarks || "No remarks";
  const remarksContent = (
    <div>
      <div className="line-clamp-2 max-w-[20rem] font-medium text-darknavy">
        {displayRemarks}
      </div>
      <div className="text-xs text-darknavy/50">
        {rowCount} detail {rowCount === 1 ? "entry" : "entries"}
      </div>
    </div>
  );

  if (!normalizedRemarks) {
    return remarksContent;
  }

  return (
    <ModuleTooltip
      align="start"
      className="min-w-0 max-w-full"
      contentClassName="max-w-sm whitespace-pre-line"
      position="top"
      title="Remarks"
      description={normalizedRemarks}
    >
      {remarksContent}
    </ModuleTooltip>
  );
}

function BeginningBalanceUploaderStatusBadge({
  status,
}: {
  status: BeginningBalanceUploaderStatus;
}) {
  const Icon = statusIconByStatus[status] ?? Clock3;

  return (
    <span
      className={joinClasses(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold",
        statusClassNameByStatus[status] ?? "bg-offwhite text-darknavy/70",
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {status}
    </span>
  );
}

const statusIconByStatus: Record<BeginningBalanceUploaderStatus, typeof Clock3> = {
  Cancelled: Ban,
  Disapproved: XCircle,
  Draft: Clock3,
  "For Approval": CheckCircle2,
  Open: Clock3,
  Posted: PackageCheck,
};

const statusClassNameByStatus: Record<BeginningBalanceUploaderStatus, string> = {
  Cancelled: "bg-darknavy/10 text-darknavy/70",
  Disapproved: "bg-coralpink/15 text-coralpink",
  Draft: "bg-offwhite text-darknavy/70",
  "For Approval": "bg-citron/25 text-darknavy",
  Open: "bg-offwhite text-darknavy/70",
  Posted: "bg-skyblue/20 text-darknavy",
};
