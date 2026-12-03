"use client";

import {
  Ban,
  Clock3,
  Edit3,
  Eye,
  PackageCheck,
  ThumbsDown,
  Undo2,
} from "lucide-react";
import {
  DebitMemoHref,
  canApproveDebitMemoStatus,
  canCancelDebitMemoStatus,
  canDisapproveDebitMemoStatus,
  canEditDebitMemoStatus,
} from "@gr8books/frontend/products/books/constants/general-journal/debit-memo/DebitMemoConstants";
import type {
  DebitMemoRecord,
  DebitMemoStatus,
} from "@gr8books/frontend/products/books/types/general-journal/debit-memo/DebitMemoTypes";
import {
  ModuleActionMenu,
  type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

type DebitMemoRecordActionsProps = {
  record: DebitMemoRecord;
  onUpdateStatus: (record: DebitMemoRecord, status: DebitMemoStatus) => void;
};

export function DebitMemoRecordActions({
  record,
  onUpdateStatus,
}: DebitMemoRecordActionsProps) {
  const actionItems = createDebitMemoActionItems(record, onUpdateStatus);

  return (
    <ModuleTableActions className="w-full !justify-center">
      <ModuleActionMenu
        items={actionItems}
        label={`Actions for debit memo ${record.transactionNo}`}
      />
    </ModuleTableActions>
  );
}

export function createDebitMemoActionItems(
  record: DebitMemoRecord,
  onUpdateStatus: (record: DebitMemoRecord, status: DebitMemoStatus) => void,
): ModuleActionMenuItem[] {
  const isDisapproved = record.status === "Disapproved";
  const isCancelled = record.status === "Cancelled";
  const approvalUndoStatus: DebitMemoStatus = "For Approval";
  // Uncancel returns the memo to Draft; it is submitted for approval again from there.
  const cancelStatus: DebitMemoStatus = isCancelled ? "Draft" : "Cancelled";

  return [
    {
      href: `${DebitMemoHref}/view/${record.id}`,
      icon: Eye,
      label: "View",
      type: "link",
    },
    ...(canEditDebitMemoStatus(record.status)
      ? [
          {
            href: `${DebitMemoHref}/edit/${record.id}`,
            icon: Edit3,
            label: "Edit",
            type: "link",
          } satisfies ModuleActionMenuItem,
        ]
      : []),
    {
      disabled: record.status !== "Draft",
      icon: Clock3,
      label: "Submit for Approval",
      onSelect: () => onUpdateStatus(record, "For Approval"),
      type: "button",
    },
    {
      disabled: !canApproveDebitMemoStatus(record.status),
      icon: PackageCheck,
      label: "Approve",
      onSelect: () => onUpdateStatus(record, "Posted"),
      type: "button",
    },
    {
      disabled: !canDisapproveDebitMemoStatus(record.status),
      icon: isDisapproved ? Undo2 : ThumbsDown,
      label: isDisapproved ? "Undo Disapproved" : "Disapprove",
      onSelect: () => onUpdateStatus(record, isDisapproved ? approvalUndoStatus : "Disapproved"),
      tone: isDisapproved ? "default" : "danger",
      type: "button",
    },
    {
      disabled: !canCancelDebitMemoStatus(record.status),
      icon: isCancelled ? Undo2 : Ban,
      label: isCancelled ? "Uncancel" : "Cancel",
      onSelect: () => onUpdateStatus(record, cancelStatus),
      tone: isCancelled ? "default" : "danger",
      type: "button",
    },
  ];
}
