import { Ban, MoreHorizontal, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  PettyCashVoucherStatuses,
  canCancelPettyCashVoucher,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import type {
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherRecord,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

export function PettyCashVoucherStatusActions({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: PettyCashVoucherConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: PettyCashVoucherRecord | null;
}) {
  const actions = createPettyCashVoucherStatusActionItems({
    hasApprovalSetup,
    onRequestConfirmation,
    record,
  });

  if (actions.length === 0) return null;

  return (
    <ModuleActionMenu
      className="[&_button]:h-10 [&_button]:w-10"
      icon={MoreHorizontal}
      items={actions}
      label="Petty cash voucher actions"
    />
  );
}

function createPettyCashVoucherStatusActionItems({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: PettyCashVoucherConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: PettyCashVoucherRecord | null;
}) {
  const status = record?.status ?? PettyCashVoucherStatuses.Draft;
  const isCancelled = status === PettyCashVoucherStatuses.Cancelled;

  const actions: ModuleActionMenuItem[] = [];

  if (Boolean(hasApprovalSetup) && !isCancelled) {
    if (status === PettyCashVoucherStatuses.ForApproval) {
      actions.push(
        { disabled: false, icon: ThumbsUp, label: "Approve", onSelect: () => onRequestConfirmation("approve"), type: "button" },
        {
          disabled: false,
          icon: ThumbsDown,
          label: "Disapprove",
          onSelect: () => onRequestConfirmation("disapprove"),
          tone: "danger",
          type: "button",
        },
      );
    }

    if (status === PettyCashVoucherStatuses.ForApproval || status === PettyCashVoucherStatuses.Disapproved) {
      actions.push({
        disabled: false,
        icon: Undo2,
        label: "Return to Draft",
        onSelect: () => onRequestConfirmation("returnDraft"),
        type: "button",
      });
    }

    if (status === PettyCashVoucherStatuses.Saved) {
      actions.push({
        disabled: false,
        icon: Undo2,
        label: "Undo Approval",
        onSelect: () => onRequestConfirmation("undoApproval"),
        type: "button",
      });
    }

    if (status === PettyCashVoucherStatuses.Disapproved) {
      actions.push({
        disabled: false,
        icon: Undo2,
        label: "Undo Disapproval",
        onSelect: () => onRequestConfirmation("undoDisapproval"),
        type: "button",
      });
    }
  }

  if (canCancelPettyCashVoucher(status)) {
    actions.push({
      disabled: false,
      icon: Ban,
      label: "Cancel",
      onSelect: () => onRequestConfirmation("cancel"),
      tone: "danger",
      type: "button",
    });
  }

  return actions;
}

