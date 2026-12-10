import { useState } from "react";
import { Ban, Edit3, ThumbsDown, ThumbsUp, Trash2, Undo2 } from "lucide-react";
import {
  CashVoucherStatuses,
  getCashVoucherEditLink,
  getCashVoucherViewLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import {
  canApproveCashVoucherStatus,
  canCancelCashVoucherStatus,
  canDeleteDraftCashVoucherStatus,
  canDisapproveCashVoucherStatus,
  canEditCashVoucherStatus,
  canReturnToDraftCashVoucherStatus,
  canUndoDisapprovalCashVoucherStatus,
  getCashVoucherStatusDialogCopy,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherActionData";
import type {
  CashVoucherPreviewRow,
  CashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";
import Link from "next/link";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { useCashVoucherOverviewApproval } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherOverviewApproval";
import { useCashVoucherCashRelease } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherCashRelease";
import { CashVoucherCashReleaseDialog, getCashVoucherCashMenuItems } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/action/CashVoucherCashReleaseMenu";

export function CashVoucherRecordActions({
  hasApprovalSetup,
  row,
  onUpdateStatus,
  onDeleteRecord,
}: {
  hasApprovalSetup?: boolean;
  row: CashVoucherPreviewRow;
  onUpdateStatus: (row: CashVoucherPreviewRow, status: CashVoucherStatus, reason?: string) => void;
  onDeleteRecord?: (row: CashVoucherPreviewRow) => void;
}) {
  const [dialogAction, setDialogAction] = useState<"approve" | "disapprove" | "returnDraft" | "undoDisapproval" | "cancel" | "deleteDraft" | null>(null);
  const [reason, setReason] = useState("");
  const transactionId = row.transaction.id;
  const recordLabel = row.voucher?.voucherNo ?? row.transaction.transactionNo;
  const status = row.voucher?.status ?? row.transaction.status;
  const canEdit = row.voucher && canEditCashVoucherStatus(status);
  const approval = useCashVoucherOverviewApproval({
    enabled: hasApprovalSetup,
    referenceId: row.voucher?.id ?? transactionId,
    referenceNo: recordLabel,
  });
  // The cash release is loaded for posted CVs only; the backend decides which actions apply (decision 2026-12-02).
  const cashRelease = useCashVoucherCashRelease(row.voucher?.id, status === CashVoucherStatuses.Posted);

  const statusDialogCopy = dialogAction
    ? getCashVoucherStatusDialogCopy(dialogAction, recordLabel, status)
    : null;

  const items: ModuleActionMenuItem[] = canEdit
    ? [{ type: "link", icon: Edit3, label: "Edit", href: getCashVoucherEditLink(transactionId) }]
    : [];

  if (canApproveCashVoucherStatus(status) && approval.canDecide) {
    items.push({
      type: "button",
      icon: ThumbsUp,
      label: "Approve",
      onSelect: () => setDialogAction("approve"),
    });
  }

  if (canDisapproveCashVoucherStatus(status) && approval.canDecide) {
    items.push({
      type: "button",
      icon: ThumbsDown,
      label: "Disapprove",
      tone: "danger",
      onSelect: () => {
        setReason("");
        setDialogAction("disapprove");
      },
    });
  }

  if (canReturnToDraftCashVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => setDialogAction("returnDraft"),
    });
  }

  if (canUndoDisapprovalCashVoucherStatus(status) && Boolean(hasApprovalSetup)) {
    items.push({
      type: "button",
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => setDialogAction("undoDisapproval"),
    });
  }

  if (canCancelCashVoucherStatus(status)) {
    items.push({
      type: "button",
      icon: Ban,
      label: "Cancel",
      tone: "danger",
      onSelect: () => setDialogAction("cancel"),
    });
  }

  items.push(...getCashVoucherCashMenuItems(cashRelease));

  if (canDeleteDraftCashVoucherStatus(status) && onDeleteRecord) {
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
          href={getCashVoucherViewLink(transactionId)}
          aria-label={`View cash voucher ${recordLabel}`}
          className="inline-flex h-8 items-center rounded-md border border-skyblue/25 bg-white px-3 text-sm font-semibold text-skyblue transition hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
        >
          View
        </Link>
        {items.length > 0 ? (
          <ModuleActionMenu
            className="[&>button]:!h-8 [&>button]:w-9 [&>button]:!border-skyblue/25 [&>button>svg]:!w-5"
            items={items}
            label={`More actions for cash voucher ${recordLabel}`}
          />
        ) : null}
      </ModuleTableActions>
      <CashVoucherCashReleaseDialog state={cashRelease} />
      {dialogAction && statusDialogCopy ? (
        <AppDialog
          isOpen
          title={dialogAction === "approve" ? recordLabel : statusDialogCopy.title}
          description={dialogAction === "approve" ? "Are you sure you want to approve this transaction?" : statusDialogCopy.description}
          cancelLabel={statusDialogCopy.cancelLabel ?? "Cancel"}
          confirmLabel={statusDialogCopy.confirmLabel}
          iconTone={dialogAction === "approve" ? "approve" : statusDialogCopy.iconTone}
          pendingLabel={statusDialogCopy.pendingLabel}
          tone={statusDialogCopy.tone}
          isConfirmDisabled={dialogAction === "disapprove" && !reason.trim()}
          isPending={approval.isPending}
          content={
            dialogAction === "disapprove" ? (
              <label className="block text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-darknavy/70">
                  Reason for Disapproval <span className="text-rose-500">*</span>
                </span>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason for disapproval..."
                  rows={3}
                  className="mt-1.5 w-full rounded-md border border-darknavy/15 p-2.5 text-sm text-darknavy outline-none focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                />
              </label>
            ) : dialogAction === "approve" ? (
              <label className="block text-left">
                <span className="text-sm font-semibold text-darknavy">Remarks</span>
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Add remarks for this action"
                  rows={3}
                  className="mt-2 min-h-24 w-full rounded-md border border-darknavy/15 p-3 text-sm text-darknavy outline-none shadow-sm placeholder:text-darknavy/35 focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"
                />
              </label>
            ) : undefined
          }
          onCancel={() => {
            setDialogAction(null);
            setReason("");
          }}
          onConfirm={async () => {
            if (dialogAction === "deleteDraft") {
              onDeleteRecord?.(row);
            } else if (dialogAction === "approve") {
              if (!(await approval.decide("approve", reason))) return;
            } else if (dialogAction === "disapprove") {
              if (!(await approval.decide("disapprove", reason))) return;
            } else if (dialogAction === "returnDraft") {
              onUpdateStatus(row, CashVoucherStatuses.Draft);
            } else if (dialogAction === "undoDisapproval") {
              onUpdateStatus(row, CashVoucherStatuses.ForApproval);
            } else if (dialogAction === "cancel") {
              onUpdateStatus(row, CashVoucherStatuses.Cancelled);
            }
            setDialogAction(null);
            setReason("");
          }}
        />
      ) : null}
    </>
  );
}
