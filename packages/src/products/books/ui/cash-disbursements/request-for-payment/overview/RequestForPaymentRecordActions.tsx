"use client";

import { useState } from "react";
import { Ban, Edit3, Trash2, Undo2 } from "lucide-react";
import {
  RequestForPaymentStatuses,
  canCancelRequestForPayment,
  canDeleteDraftRequestForPayment,
  canEditRequestForPayment,
  canReturnToDraftRequestForPayment,
  canUndoApprovalRequestForPayment,
  canUndoDisapprovalRequestForPayment,
  getRequestForPaymentEditLink,
  getRequestForPaymentStatusDialogCopy,
  getRequestForPaymentViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import type {
  RequestForPaymentRecord,
  RequestForPaymentUpdateStatusHandler,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function RequestForPaymentRecordActions({
  hasApprovalSetup,
  onDeleteRecord,
  onUpdateStatus,
  record,
}: {
  hasApprovalSetup?: boolean;
  onUpdateStatus: RequestForPaymentUpdateStatusHandler;
  onDeleteRecord: (record: RequestForPaymentRecord) => void;
  record: RequestForPaymentRecord;
}) {
  const [dialogAction, setDialogAction] = useState<
    "returnDraft" | "undoApproval" | "undoDisapproval" | "cancel" | "deleteDraft" | null
  >(null);
  const canEdit = canEditRequestForPayment(record.status);

  const statusDialogCopy = dialogAction
    ? getRequestForPaymentStatusDialogCopy(dialogAction, record.transactionNo, record.status)
    : null;

  const items: ModuleActionMenuItem[] = canEdit
    ? [{ type: "link", icon: Edit3, label: "Edit", href: getRequestForPaymentEditLink(record.id) }]
    : [];

  // Approve and Disapprove are decided in Approval Transactions, not from this list.
  if (canReturnToDraftRequestForPayment(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUndoApprovalRequestForPayment(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Approval",
      onSelect: () => setDialogAction("undoApproval"),
    });
  }

  if (canUndoDisapprovalRequestForPayment(record.status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canCancelRequestForPayment(record.status)) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  if (canDeleteDraftRequestForPayment(record.status)) {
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
          href={getRequestForPaymentViewLink(record.id)}
          aria-label={`View payment request ${record.transactionNo}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5"
            items={items}
            label={`More actions for payment request ${record.transactionNo}`}
          />
        ) : null}
      </ModuleTableActions>
      {dialogAction && statusDialogCopy ? (
        <AppDialog
          isOpen
          title={statusDialogCopy.title}
          description={statusDialogCopy.description}
          confirmLabel={statusDialogCopy.confirmLabel}
          cancelLabel={statusDialogCopy.cancelLabel ?? "Cancel"}
          tone={statusDialogCopy.tone}
          iconTone={statusDialogCopy.iconTone}
          onCancel={() => {
            setDialogAction(null);
          }}
          onConfirm={async () => {
            if (dialogAction === "deleteDraft") {
              onDeleteRecord(record);
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(record, RequestForPaymentStatuses.draft);
            } else if (dialogAction === "undoApproval" || dialogAction === "undoDisapproval") {
              onUpdateStatus(record, RequestForPaymentStatuses.forApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(record, RequestForPaymentStatuses.cancelled);
            }
            setDialogAction(null);
          }}
        />
      ) : null}
    </>
  );
}
