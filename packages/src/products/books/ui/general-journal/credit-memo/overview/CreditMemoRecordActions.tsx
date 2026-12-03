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
  CreditMemoHref,
  canApproveCreditMemoStatus,
  canCancelCreditMemoStatus,
  canDisapproveCreditMemoStatus,
  canEditCreditMemoStatus,
} from "@gr8books/frontend/products/books/constants/general-journal/credit-memo/CreditMemoConstants";
import type {
  CreditMemoRecord,
  CreditMemoStatus,
} from "@gr8books/frontend/products/books/types/general-journal/credit-memo/CreditMemoTypes";
import {
  ModuleActionMenu,
  type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

type CreditMemoRecordActionsProps = {
  record: CreditMemoRecord;
  onUpdateStatus: (record: CreditMemoRecord, status: CreditMemoStatus) => void;
};

export function CreditMemoRecordActions({
  record,
  onUpdateStatus,
}: CreditMemoRecordActionsProps) {
  const actionItems = createCreditMemoActionItems(record, onUpdateStatus);

  return (
    <ModuleTableActions className="w-full !justify-center">
      <ModuleActionMenu
        items={actionItems}
        label={`Actions for credit memo ${record.transactionNo}`}
      />
    </ModuleTableActions>
  );
}

export function createCreditMemoActionItems(
  record: CreditMemoRecord,
  onUpdateStatus: (record: CreditMemoRecord, status: CreditMemoStatus) => void,
): ModuleActionMenuItem[] {
  const isDisapproved = record.status === "Disapproved";
  const isCancelled = record.status === "Cancelled";
  const approvalUndoStatus: CreditMemoStatus = "For Approval";
  // Uncancel returns the memo to Draft; it is submitted for approval again from there.
  const cancelStatus: CreditMemoStatus = isCancelled ? "Draft" : "Cancelled";

  return [
    {
      href: `${CreditMemoHref}/view/${record.id}`,
      icon: Eye,
      label: "View",
      type: "link",
    },
    ...(canEditCreditMemoStatus(record.status)
      ? [
          {
            href: `${CreditMemoHref}/edit/${record.id}`,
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
      disabled: !canApproveCreditMemoStatus(record.status),
      icon: PackageCheck,
      label: "Approve",
      onSelect: () => onUpdateStatus(record, "Posted"),
      type: "button",
    },
    {
      disabled: !canDisapproveCreditMemoStatus(record.status),
      icon: isDisapproved ? Undo2 : ThumbsDown,
      label: isDisapproved ? "Undo Disapproved" : "Disapprove",
      onSelect: () => onUpdateStatus(record, isDisapproved ? approvalUndoStatus : "Disapproved"),
      tone: isDisapproved ? "default" : "danger",
      type: "button",
    },
    {
      disabled: !canCancelCreditMemoStatus(record.status),
      icon: isCancelled ? Undo2 : Ban,
      label: isCancelled ? "Uncancel" : "Cancel",
      onSelect: () => onUpdateStatus(record, cancelStatus),
      tone: isCancelled ? "default" : "danger",
      type: "button",
    },
  ];
}
