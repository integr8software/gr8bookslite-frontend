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
  BankReconciliationHref,
  canApproveBankReconciliationStatus,
  canCancelBankReconciliationStatus,
  canDisapproveBankReconciliationStatus,
  canEditBankReconciliationStatus,
} from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationConstants";
import type {
  BankReconciliationRecord,
  BankReconciliationStatus,
} from "@gr8books/frontend/products/books/types/cash-receipts/bank-reconciliation/BankReconciliationTypes";
import {
  ModuleActionMenu,
  type ModuleActionMenuItem,
} from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

type BankReconciliationRecordActionsProps = {
  record: BankReconciliationRecord;
  onUpdateStatus: (
    record: BankReconciliationRecord,
    status: BankReconciliationStatus,
  ) => void;
};

export function BankReconciliationRecordActions({
  record,
  onUpdateStatus,
}: BankReconciliationRecordActionsProps) {
  const actionItems = createBankReconciliationActionItems(
    record,
    onUpdateStatus,
  );

  return (
    <ModuleTableActions className="w-full !justify-center">
      <ModuleActionMenu
        items={actionItems}
        label={`Actions for reconciliation ${record.brNo}`}
      />
    </ModuleTableActions>
  );
}

export function createBankReconciliationActionItems(
  record: BankReconciliationRecord,
  onUpdateStatus: (
    record: BankReconciliationRecord,
    status: BankReconciliationStatus,
  ) => void,
): ModuleActionMenuItem[] {
  const isDisapproved = record.status === "Disapproved";
  const isCancelled = record.status === "Cancelled";
  const approvalUndoStatus: BankReconciliationStatus = "For Approval";
  const cancelStatus: BankReconciliationStatus = isCancelled ? "Draft" : "Cancelled";

  return [
    {
      href: `${BankReconciliationHref}/view/${record.id}`,
      icon: Eye,
      label: "View",
      type: "link",
    },
    ...(canEditBankReconciliationStatus(record.status)
      ? [
          {
            href: `${BankReconciliationHref}/edit/${record.id}`,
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
      disabled: !canApproveBankReconciliationStatus(record.status),
      icon: PackageCheck,
      label: "Approve",
      onSelect: () => onUpdateStatus(record, "Posted"),
      type: "button",
    },
    {
      disabled: !canDisapproveBankReconciliationStatus(record.status),
      icon: isDisapproved ? Undo2 : ThumbsDown,
      label: isDisapproved ? "Undo Disapproved" : "Disapprove",
      onSelect: () =>
        onUpdateStatus(
          record,
          isDisapproved ? approvalUndoStatus : "Disapproved",
        ),
      tone: isDisapproved ? "default" : "danger",
      type: "button",
    },
    {
      disabled: !canCancelBankReconciliationStatus(record.status),
      icon: isCancelled ? Undo2 : Ban,
      label: isCancelled ? "Uncancel" : "Cancel",
      onSelect: () => onUpdateStatus(record, cancelStatus),
      tone: isCancelled ? "default" : "danger",
      type: "button",
    },
  ];
}
