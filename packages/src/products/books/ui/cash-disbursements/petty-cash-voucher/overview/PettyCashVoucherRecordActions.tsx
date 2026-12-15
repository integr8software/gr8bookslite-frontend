"use client";

import { useState } from "react";
import { Ban, Clock3, Edit3, Trash2, Undo2 } from "lucide-react";
import {
  PettyCashVoucherStatuses,
  getPettyCashVoucherEditLink,
  getPettyCashVoucherViewLink,
  canCancelPettyCashVoucher,
  canDeleteDraftPettyCashVoucher,
  canReturnToDraftPettyCashVoucher,
  canUncancelPettyCashVoucher,
  canUndoApprovalPettyCashVoucher,
  canUndoDisapprovalPettyCashVoucher,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import {
  canEditPettyCashVoucher,
  getPettyCashVoucherStatusDialogCopy,
} from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData";
import type {
  PettyCashVoucherRecord,
  PettyCashVoucherUpdateStatusHandler,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function PettyCashVoucherRecordActions({
  hasApprovalSetup,
  onDeleteRecord,
  onUpdateStatus,
  record,
}: {
  onUpdateStatus: PettyCashVoucherUpdateStatusHandler;
  onDeleteRecord?: (record: PettyCashVoucherRecord) => void;
  hasApprovalSetup?: boolean;
  record: PettyCashVoucherRecord;
}) {
  const [dialogAction, setDialogAction] = useState<
    "submitApproval" | "returnDraft" | "uncancel" | "undoApproval" | "undoDisapproval" | "cancel" | "deleteDraft" | null
  >(null);
  const canEdit = canEditPettyCashVoucher(record.status);

  const statusDialogCopy = dialogAction
    ? getPettyCashVoucherStatusDialogCopy(dialogAction, record.transactionNo, record.status)
    : null;

  const items: ModuleActionMenuItem[] = canEdit
    ? [{ type: "link", icon: Edit3, label: "Edit", href: getPettyCashVoucherEditLink(record.id) }]
    : [];

  if (record.status === PettyCashVoucherStatuses.Draft && hasApprovalSetup) {
    items.push({
      type: "button",
      icon: Clock3,
      label: "Submit",
      onSelect: () => setDialogAction("submitApproval"),
    });
  }

  // Approve and Disapprove are decided in Approval Transactions, not from this list.
  if (canReturnToDraftPettyCashVoucher(record.status, hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUncancelPettyCashVoucher(record.status, hasApprovalSetup)) {
    items.push({ type: "button", icon: Undo2, label: "Uncancel", onSelect: () => setDialogAction("uncancel") });
  }

  if (canUndoApprovalPettyCashVoucher(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Approval",
      onSelect: () => setDialogAction("undoApproval"),
    });
  }

  if (canUndoDisapprovalPettyCashVoucher(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canCancelPettyCashVoucher(record.status) && !record.releasedAt) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  if (canDeleteDraftPettyCashVoucher(record.status) && onDeleteRecord) {
    items.push({
      type: "button",
      icon: Trash2,
      label: "Delete Draft",
      tone: "danger",
      onSelect: () => setDialogAction("deleteDraft"),
    });
  }

  return (
    <>
      <ModuleTableActions className="w-full !justify-center">
        <Link
          href={getPettyCashVoucherViewLink(record.id)}
          aria-label={`View petty cash voucher ${record.transactionNo}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5"
            items={items}
            label={`More actions for petty cash voucher ${record.transactionNo}`}
          />
        ) : null}
      </ModuleTableActions>
      {dialogAction && statusDialogCopy ? (
        <AppDialog
          isOpen
          title={statusDialogCopy.title}
          description={statusDialogCopy.description}
          cancelLabel={statusDialogCopy.cancelLabel ?? "Cancel"}
          confirmLabel={statusDialogCopy.confirmLabel}
          tone={statusDialogCopy.tone}
          iconTone={statusDialogCopy.iconTone}
          onCancel={() => {
            setDialogAction(null);
          }}
          onConfirm={async () => {
            if (dialogAction === "deleteDraft") {
              onDeleteRecord?.(record);
            } else if (dialogAction === "submitApproval") {
              onUpdateStatus(record, PettyCashVoucherStatuses.ForApproval);
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(record, PettyCashVoucherStatuses.Draft);
            } else if (dialogAction === "uncancel") {
              onUpdateStatus(record, PettyCashVoucherStatuses.Draft);
            } else if (dialogAction === "undoApproval") {
              onUpdateStatus(record, PettyCashVoucherStatuses.ForApproval);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(record, PettyCashVoucherStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(record, PettyCashVoucherStatuses.Cancelled);
            }
            setDialogAction(null);
          }}
        />
      ) : null}
    </>
  );
}
