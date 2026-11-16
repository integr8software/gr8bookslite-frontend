import { Ban, Clock3, Edit3, Eye, PackageCheck, ThumbsDown, Undo2 } from "lucide-react";
import type { ReactNode } from "react";
import type { Row } from "@tanstack/react-table";
import {
  JournalVoucherHref,
  canApproveJournalVoucherStatus,
  canCancelJournalVoucherStatus,
  canDisapproveJournalVoucherStatus,
  canEditJournalVoucherStatus,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { formatJournalVoucherAmount, getJournalVoucherTotals } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import type {
  JournalVoucherRecord,
  JournalVoucherStatus,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import type { JournalVoucherPermissions } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { useState } from "react";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import Link from "next/link";

type JournalVoucherTableRowProps = {
  permissions: JournalVoucherPermissions;
  row: Row<JournalVoucherRecord>;
  onUpdateStatus: (record: JournalVoucherRecord, status: JournalVoucherStatus) => void;
};

export function JournalVoucherTableRow({ permissions, row, onUpdateStatus }: JournalVoucherTableRowProps) {
  const [pendingStatus, setPendingStatus] = useState<JournalVoucherStatus | null>(null);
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
      onSelect: () => setPendingStatus(isPosted ? approvalUndoStatus : "Posted"),
      type: "button",
    },
    {
      disabled: !permissions.canDisapprove || !canDisapproveJournalVoucherStatus(record.status),
      icon: isDisapproved ? Undo2 : ThumbsDown,
      label: isDisapproved ? "Undo Disapproved" : "Disapprove",
      onSelect: () => setPendingStatus(isDisapproved ? approvalUndoStatus : "Disapproved"),
      tone: isDisapproved ? "default" : "danger",
      type: "button",
    },
    {
      disabled:
        record.status === "Cancelled" ? !permissions.canUncancel : !permissions.canCancel || !canCancelJournalVoucherStatus(record.status),
      icon: isCancelled ? Undo2 : Ban,
      label: isCancelled ? "Uncancelled" : "Cancel",
      onSelect: () => setPendingStatus(cancelStatus),
      tone: isCancelled ? "default" : "danger",
      type: "button",
    },
  ];

  return (
    <tr className="module-table-row border-b border-darknavy/8 text-xs last:border-b-0">
      {row.getVisibleCells().map((cell) => (
        <JournalVoucherTableCell key={cell.id} className={getColumnMetaClassName(cell.column.columnDef.meta)}>
          <JournalVoucherCellContent
            actionItems={actionItems}
            columnId={cell.column.id}
            pendingStatus={pendingStatus}
            record={record}
            onPendingStatusChange={setPendingStatus}
            onUpdateStatus={onUpdateStatus}
          />
        </JournalVoucherTableCell>
      ))}
    </tr>
  );
}

function JournalVoucherCellContent({
  actionItems,
  columnId,
  pendingStatus,
  record,
  onPendingStatusChange,
  onUpdateStatus,
}: {
  actionItems: ModuleActionMenuItem[];
  columnId: string;
  pendingStatus: JournalVoucherStatus | null;
  record: JournalVoucherRecord;
  onPendingStatusChange: (status: JournalVoucherStatus | null) => void;
  onUpdateStatus: (record: JournalVoucherRecord, status: JournalVoucherStatus) => void;
}) {
  switch (columnId) {
    case "transactionNo":
      return <span className="font-semibold">{record.transactionNo}</span>;
    case "documentDate":
      return formatTransactionDisplayDate(record.documentDate);
    case "totalDebit":
      return <span className="font-semibold tabular-nums">{formatJournalVoucherAmount(getJournalVoucherTotals(record.lines, record).totalDebit)}</span>;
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
      return <div className="flex w-full justify-center"><ModuleStatusBadge status={record.status} /></div>;
    case "actions":
      return (
        <>
          <ModuleTableActions className="w-full !justify-center">
            <Link href={`${JournalVoucherHref}/view/${record.id}`} className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue hover:bg-skyblue/5">View</Link>
            <ModuleActionMenu items={actionItems.filter((item) => item.label !== "View")} label={`More actions for journal voucher ${record.transactionNo}`} />
          </ModuleTableActions>
          <AppDialog
            isOpen={pendingStatus !== null}
            title={`${pendingStatus === "Posted" ? "Approve" : pendingStatus === "Disapproved" ? "Disapprove" : pendingStatus === "Cancelled" ? "Cancel" : "Update"} journal voucher?`}
            description={`This will change ${record.transactionNo} status to ${pendingStatus ?? ""}.`}
            confirmLabel={pendingStatus ?? "Confirm"}
            iconTone={pendingStatus === "Posted" ? "approve" : pendingStatus === "For Approval" ? "undo" : "cancel"}
            tone={pendingStatus === "Cancelled" || pendingStatus === "Disapproved" ? "danger" : undefined}
            onCancel={() => onPendingStatusChange(null)}
            onConfirm={() => {
              if (pendingStatus) onUpdateStatus(record, pendingStatus);
              onPendingStatusChange(null);
            }}
          />
        </>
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
