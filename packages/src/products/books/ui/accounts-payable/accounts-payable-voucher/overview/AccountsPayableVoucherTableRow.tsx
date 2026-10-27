import {
  AccountsPayableVoucherHref,
  canApproveAccountsPayableVoucherStatus,
  canCancelAccountsPayableVoucherStatus,
  canDisapproveAccountsPayableVoucherStatus,
  canEditAccountsPayableVoucherStatus,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import { formatAccountsPayableVoucherAmount } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import type {
  AccountsPayableVoucherRecord,
  AccountsPayableVoucherStatus,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import type { Row } from "@tanstack/react-table";
import { Ban, Edit3, PackageCheck, ThumbsDown, Undo2, XCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

type AccountsPayableVoucherTableRowProps = {
  row: Row<AccountsPayableVoucherRecord>;
  onUpdateStatus: (record: AccountsPayableVoucherRecord, status: AccountsPayableVoucherStatus) => void;
};

export function AccountsPayableVoucherTableRow({ row, onUpdateStatus }: AccountsPayableVoucherTableRowProps) {
  const record = row.original;
  const isPosted = record.status === "Posted";
  const isDisapproved = record.status === "Disapproved";
  const isCancelled = record.status === "Cancelled";
  const approvalUndoStatus: AccountsPayableVoucherStatus = "For Approval";
  const cancelStatus: AccountsPayableVoucherStatus = isCancelled ? "For Approval" : "Cancelled";
  const actionItems: ModuleActionMenuItem[] = [
    ...(canEditAccountsPayableVoucherStatus(record.status)
      ? [
          {
            href: `${AccountsPayableVoucherHref}/edit/${record.id}`,
            icon: Edit3,
            label: "Edit",
            type: "link",
          } satisfies ModuleActionMenuItem,
        ]
      : []),
    {
      disabled: !canApproveAccountsPayableVoucherStatus(record.status),
      icon: isPosted ? Undo2 : PackageCheck,
      label: isPosted ? "Undo Posted" : "Approve",
      onSelect: () => onUpdateStatus(record, isPosted ? approvalUndoStatus : "Posted"),
      type: "button",
    },
    {
      disabled: !canDisapproveAccountsPayableVoucherStatus(record.status),
      icon: isDisapproved ? Undo2 : ThumbsDown,
      label: isDisapproved ? "Undo Disapproved" : "Disapprove",
      onSelect: () => onUpdateStatus(record, isDisapproved ? approvalUndoStatus : "Disapproved"),
      tone: isDisapproved ? "default" : "danger",
      type: "button",
    },
    {
      disabled: !canCancelAccountsPayableVoucherStatus(record.status),
      icon: isCancelled ? Undo2 : Ban,
      label: isCancelled ? "Uncancelled" : "Cancel",
      onSelect: () => onUpdateStatus(record, cancelStatus),
      tone: isCancelled ? "default" : "danger",
      type: "button",
    },
  ];

  return (
    <tr className="module-table-row border-b border-darknavy/8 last:border-b-0">
      {row.getVisibleCells().map((cell) => (
        <AccountsPayableVoucherTableCell key={cell.id} className={getColumnMetaClassName(cell.column.columnDef.meta)}>
          <AccountsPayableVoucherCellContent actionItems={actionItems} columnId={cell.column.id} record={record} />
        </AccountsPayableVoucherTableCell>
      ))}
    </tr>
  );
}

function AccountsPayableVoucherCellContent({
  actionItems,
  columnId,
  record,
}: {
  actionItems: ModuleActionMenuItem[];
  columnId: string;
  record: AccountsPayableVoucherRecord;
}) {
  switch (columnId) {
    case "transactionNo":
      return <span className="font-semibold">{record.transactionNo}</span>;
    case "documentDate":
      return (
        <span className="whitespace-nowrap">{formatAccountsPayableVoucherDate(record.documentDate)}</span>
      );
    case "partyName":
      return (
        <>
          <div className="font-medium">{record.partyName || "No party"}</div>
          <div className="text-xs text-darknavy/55">{record.partyCode || "No party code"}</div>
        </>
      );
    case "amount":
      return <span className="font-semibold tabular-nums">{formatAccountsPayableVoucherAmount(record.amount)}</span>;
    case "remarks":
      return <AccountsPayableVoucherRemarksCell remarks={record.remarks} />;
    case "currency":
      return (
        <>
          <div className="font-medium">{record.currency}</div>
          <div className="text-xs text-darknavy/55">Exchange Rate {formatAccountsPayableVoucherAmount(record.exchangeRate)}</div>
        </>
      );
    case "status":
      return <ModuleStatusBadge status={record.status} />;
    case "actions":
      return (
        <ModuleTableActions className="w-full !justify-center">
          <Link
            className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-xs font-semibold text-skyblue hover:bg-skyblue/5"
            href={`${AccountsPayableVoucherHref}/view/${record.id}`}
          >
            View
          </Link>
          <ModuleActionMenu items={actionItems} label={`Actions for accounts payable voucher ${record.transactionNo}`} />
        </ModuleTableActions>
      );
    default:
      return null;
  }
}

function AccountsPayableVoucherRemarksCell({ remarks }: { remarks: string }) {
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

function AccountsPayableVoucherTableCell({ className, children }: { className?: string; children: ReactNode }) {
  return <td className={joinClasses("px-4 py-4 align-middle text-sm text-darknavy", className)}>{children}</td>;
}

function formatAccountsPayableVoucherDate(value: string) {
  const [year, month, day] = value.split("-");

  return year && month && day ? `${month}/${day}/${year}` : value || "—";
}
