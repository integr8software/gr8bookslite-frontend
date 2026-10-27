import { Ban, CheckCircle2, Clock3, Edit3, Eye, PackageCheck, ThumbsDown, Undo2, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import type { Row } from "@tanstack/react-table";
import {
  JournalVoucherHref,
  canApproveJournalVoucherStatus,
  canCancelJournalVoucherStatus,
  canDisapproveJournalVoucherStatus,
  canEditJournalVoucherStatus,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { formatJournalVoucherAmount } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import type {
  JournalVoucherRecord,
  JournalVoucherStatus,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import type { JournalVoucherPermissions } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

type JournalVoucherTableRowProps = {
  permissions: JournalVoucherPermissions;
  row: Row<JournalVoucherRecord>;
  onUpdateStatus: (record: JournalVoucherRecord, status: JournalVoucherStatus) => void;
};

export function JournalVoucherTableRow({ permissions, row, onUpdateStatus }: JournalVoucherTableRowProps) {
  const record = row.original;
  const isPosted = record.status === "Posted";
  const isDisapproved = record.status === "Disapproved";
  const isCancelled = record.status === "Cancelled";
  const approvalUndoStatus: JournalVoucherStatus = "For Approval";
  const cancelStatus: JournalVoucherStatus = isCancelled ? "For Approval" : "Cancelled";
  const actionItems: ModuleActionMenuItem[] = [
    {
      href: `${JournalVoucherHref}/view/${record.id}`,
      icon: Eye,
      label: "View",
      type: "link",
    },
    ...(permissions.canUpdate && canEditJournalVoucherStatus(record.status)
      ? [
          {
            href: `${JournalVoucherHref}/edit/${record.id}`,
            icon: Edit3,
            label: "Edit",
            type: "link",
          } satisfies ModuleActionMenuItem,
        ]
      : []),
    ...(record.status === "Draft" && permissions.canUpdate
      ? [
          {
            icon: Clock3,
            label: "Complete & Submit",
            href: `${JournalVoucherHref}/edit/${record.id}`,
            type: "link",
          } satisfies ModuleActionMenuItem,
        ]
      : []),
    {
      disabled: !permissions.canPost || !canApproveJournalVoucherStatus(record.status),
      icon: isPosted ? Undo2 : PackageCheck,
      label: isPosted ? "Undo Posted" : "Approve",
      onSelect: () => onUpdateStatus(record, isPosted ? approvalUndoStatus : "Posted"),
      type: "button",
    },
    {
      disabled: !permissions.canDisapprove || !canDisapproveJournalVoucherStatus(record.status),
      icon: isDisapproved ? Undo2 : ThumbsDown,
      label: isDisapproved ? "Undo Disapproved" : "Disapprove",
      onSelect: () => onUpdateStatus(record, isDisapproved ? approvalUndoStatus : "Disapproved"),
      tone: isDisapproved ? "default" : "danger",
      type: "button",
    },
    {
      disabled:
        record.status === "Cancelled" ? !permissions.canUncancel : !permissions.canCancel || !canCancelJournalVoucherStatus(record.status),
      icon: isCancelled ? Undo2 : Ban,
      label: isCancelled ? "Uncancelled" : "Cancel",
      onSelect: () => onUpdateStatus(record, cancelStatus),
      tone: isCancelled ? "default" : "danger",
      type: "button",
    },
  ];

  return (
    <tr className="module-table-row border-b border-darknavy/8 text-xs last:border-b-0">
      {row.getVisibleCells().map((cell) => (
        <JournalVoucherTableCell key={cell.id} className={getColumnMetaClassName(cell.column.columnDef.meta)}>
          <JournalVoucherCellContent actionItems={actionItems} columnId={cell.column.id} record={record} />
        </JournalVoucherTableCell>
      ))}
    </tr>
  );
}

function JournalVoucherCellContent({
  actionItems,
  columnId,
  record,
}: {
  actionItems: ModuleActionMenuItem[];
  columnId: string;
  record: JournalVoucherRecord;
}) {
  switch (columnId) {
    case "transactionNo":
      return <span className="font-semibold">{record.transactionNo}</span>;
    case "documentDate":
      return formatTransactionDisplayDate(record.documentDate);
    case "remarks":
      return <JournalVoucherRemarksCell remarks={record.remarks} />;
    case "currencyType":
      return record.currencyType;
    case "currencyRate":
      return <span className="tabular-nums">{formatJournalVoucherAmount(record.currencyRate)}</span>;
    case "createdBy":
      return record.createdBy || "—";
    case "createdAt":
      return formatTransactionDisplayDate(record.createdAt);
    case "updatedBy":
      return record.updatedBy || "—";
    case "updatedAt":
      return formatTransactionDisplayDate(record.updatedAt);
    case "status":
      return <JournalVoucherStatusBadge status={record.status} />;
    case "actions":
      return (
        <ModuleTableActions className="w-full !justify-center">
          <ModuleActionMenu items={actionItems} label={`Actions for journal voucher ${record.transactionNo}`} />
        </ModuleTableActions>
      );
    default:
      return null;
  }
}

function JournalVoucherRemarksCell({ remarks }: { remarks: string }) {
  const normalizedRemarks = remarks.trim();
  const displayRemarks = normalizedRemarks || "-";
  const remarksContent = <span className="line-clamp-3 whitespace-pre-line leading-5">{displayRemarks}</span>;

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

function JournalVoucherTableCell({ className = "text-left", children }: { className?: string; children: ReactNode }) {
  return <td className={`px-2 py-2 align-middle text-xs text-darknavy ${className}`}>{children}</td>;
}

function JournalVoucherStatusBadge({ status }: { status: JournalVoucherStatus }) {
  const Icon = statusIconByStatus[status];

  return (
    <span
      className={joinClasses(
        "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold",
        statusClassNameByStatus[status],
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {status}
    </span>
  );
}

const statusIconByStatus = {
  Cancelled: Ban,
  Disapproved: XCircle,
  Draft: Clock3,
  "For Approval": CheckCircle2,
  Posted: PackageCheck,
} satisfies Record<JournalVoucherStatus, typeof CheckCircle2>;

const statusClassNameByStatus = {
  Cancelled: "bg-darknavy/10 text-darknavy/70",
  Disapproved: "bg-coralpink/15 text-coralpink",
  Draft: "bg-offwhite text-darknavy/70",
  "For Approval": "bg-citron/25 text-darknavy",
  Posted: "bg-skyblue/20 text-darknavy",
} satisfies Record<JournalVoucherStatus, string>;
