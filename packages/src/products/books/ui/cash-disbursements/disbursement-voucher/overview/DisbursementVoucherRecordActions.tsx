import { useState } from "react";
import { Ban, Edit3, Trash2, Undo2 } from "lucide-react";
import {
  DisbursementVoucherStatuses,
  canCancelDisbursementVoucherStatus,
  canDeleteDraftDisbursementVoucherStatus,
  canEditDisbursementVoucherStatus,
  canReturnToDraftDisbursementVoucherStatus,
  canUndoDisapprovalDisbursementVoucherStatus,
  getDisbursementVoucherStatusDialogCopy,
  getDisbursementVoucherEditLink,
  getDisbursementVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import type {
  DisbursementVoucherPreviewRow,
  DisbursementVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { useDisbursementVoucherCheckRelease } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherCheckRelease";
import { DisbursementVoucherCheckActionDialog, getDisbursementVoucherCheckMenuItems } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherCheckActionMenu";

export function DisbursementVoucherRecordActions({
  hasApprovalSetup,
  row,
  onUpdateStatus,
  onDeleteRecord,
}: {
  hasApprovalSetup?: boolean;
  row: DisbursementVoucherPreviewRow;
  onUpdateStatus: (row: DisbursementVoucherPreviewRow, status: DisbursementVoucherStatus, reason?: string) => void;
  onDeleteRecord?: (row: DisbursementVoucherPreviewRow) => void;
}) {
  const [dialogAction, setDialogAction] = useState<"returnDraft" | "undoDisapproval" | "cancel" | "deleteDraft" | null>(null);
  const transactionId = row.transaction.id;
  const recordLabel = row.voucher?.voucherNo ?? row.transaction.transactionNo;
  const status = row.voucher?.status ?? row.transaction.status;
  const canEdit = row.voucher && canEditDisbursementVoucherStatus(status);
  // Checks are loaded for posted DVs only; the backend decides which check actions apply.
  const checkRelease = useDisbursementVoucherCheckRelease(
    status === DisbursementVoucherStatuses.Posted ? row.voucher?.id : undefined,
    row.voucher?.partyName || row.transaction.payee,
  );

  const statusDialogCopy = dialogAction === "returnDraft"
    ? {
        title: "Return Disbursement Voucher to Draft?",
        description: `This will return ${recordLabel} to Draft for editing and resubmission.`,
        confirmLabel: "Return to Draft",
        pendingLabel: "Returning to Draft...",
        iconTone: "undo" as const,
        tone: "question" as const,
      }
    : dialogAction === "deleteDraft"
      ? {
          title: "Delete Disbursement Voucher Draft?",
          description: `This will delete the draft ${recordLabel}.`,
          confirmLabel: "Delete Draft",
          pendingLabel: "Deleting Draft...",
          iconTone: "cancel" as const,
          tone: "danger" as const,
        }
      : dialogAction
        ? getDisbursementVoucherStatusDialogCopy(
            dialogAction === "undoDisapproval" ? DisbursementVoucherStatuses.ForApproval : DisbursementVoucherStatuses.Cancelled,
            recordLabel,
            status,
          )
        : null;

  const items: ModuleActionMenuItem[] = canEdit
    ? [{ type: "link", icon: Edit3, label: "Edit", href: getDisbursementVoucherEditLink(transactionId) }]
    : [];

  // Approve and Disapprove are decided in Approval Transactions, not from this list.
  if (canReturnToDraftDisbursementVoucherStatus(status)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUndoDisapprovalDisbursementVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canCancelDisbursementVoucherStatus(status)) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  items.push(...getDisbursementVoucherCheckMenuItems(checkRelease));

  if (canDeleteDraftDisbursementVoucherStatus(status) && onDeleteRecord) {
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
          href={getDisbursementVoucherViewLink(transactionId)}
          aria-label={`View disbursement voucher ${recordLabel}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5"
            items={items}
            label={`More actions for disbursement voucher ${recordLabel}`}
          />
        ) : null}
      </ModuleTableActions>
      <DisbursementVoucherCheckActionDialog state={checkRelease} />
      {dialogAction && statusDialogCopy ? (
        <AppDialog
          isOpen
          title={statusDialogCopy.title}
          description={statusDialogCopy.description}
          cancelLabel="Cancel"
          confirmLabel={statusDialogCopy.confirmLabel}
          iconTone={statusDialogCopy.iconTone}
          pendingLabel={statusDialogCopy.pendingLabel}
          tone={statusDialogCopy.tone}
          onCancel={() => setDialogAction(null)}
          onConfirm={async () => {
            if (dialogAction === "deleteDraft") {
              onDeleteRecord?.(row);
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(row, DisbursementVoucherStatuses.Draft);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(row, DisbursementVoucherStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(row, DisbursementVoucherStatuses.Cancelled);
            }
            setDialogAction(null);
          }}
        />
      ) : null}
    </>
  );
}
