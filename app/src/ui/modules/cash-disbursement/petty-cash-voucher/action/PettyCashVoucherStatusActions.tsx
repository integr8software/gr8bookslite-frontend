import { useState } from "react";
import { Ban, MoreHorizontal, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import { PettyCashVoucherStatuses } from "@/app/src/constants/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import type {
  PettyCashVoucherConfirmationAction,
  PettyCashVoucherRecord,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";

export function PettyCashVoucherStatusActions({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: PettyCashVoucherConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: PettyCashVoucherRecord | null;
}) {
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<PettyCashVoucherRecord["status"] | null>(null);
  const actions = createPettyCashVoucherStatusActionItems({
    hasApprovalSetup,
    onRequestConfirmation,
    record,
    statusBeforeCancellation,
    setStatusBeforeCancellation,
  });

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
  statusBeforeCancellation,
  setStatusBeforeCancellation,
}: {
  onRequestConfirmation: (action: PettyCashVoucherConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: PettyCashVoucherRecord | null;
  statusBeforeCancellation: PettyCashVoucherRecord["status"] | null;
  setStatusBeforeCancellation: (status: PettyCashVoucherRecord["status"]) => void;
}) {
  const status = record?.status ?? PettyCashVoucherStatuses.Draft;
  const isCancelled = status === PettyCashVoucherStatuses.Cancelled;
  const isSaved = status === PettyCashVoucherStatuses.Saved;
  const approvalActions: ModuleActionMenuItem[] = !hasApprovalSetup || isCancelled
    ? []
    : isSaved
      ? [{ disabled: false, icon: Undo2, label: "Undo Approved", onSelect: () => onRequestConfirmation("undoApprove"), type: "button" }]
      : status === PettyCashVoucherStatuses.Disapproved
        ? [{ disabled: false, icon: Undo2, label: "Undo Disapproved", onSelect: () => onRequestConfirmation("undoDisapprove"), type: "button" }]
        : [
            { disabled: false, icon: ThumbsUp, label: "Approve", onSelect: () => onRequestConfirmation("approve"), type: "button" },
            { disabled: false, icon: ThumbsDown, label: "Disapprove", onSelect: () => onRequestConfirmation("disapprove"), tone: "danger", type: "button" },
          ];
  const actions: ModuleActionMenuItem[] = [
    ...approvalActions,
    ...((status === PettyCashVoucherStatuses.ForApproval || (status === PettyCashVoucherStatuses.Saved && !hasApprovalSetup))
      ? [{ disabled: false, icon: Undo2, label: "Return to Draft", onSelect: () => onRequestConfirmation("returnDraft"), type: "button" as const }]
      : []),
    ...(isCancelled && statusBeforeCancellation
      ? [{
          disabled: false,
          icon: Ban,
          label: "Uncancelled",
          onSelect: () => onRequestConfirmation(getUncancelAction(statusBeforeCancellation)),
          type: "button" as const,
        }]
      : isCancelled
      ? hasApprovalSetup
        ? [
            { disabled: false, icon: Ban, label: "Uncancel to Draft", onSelect: () => onRequestConfirmation("uncancelDraft"), type: "button" as const },
            { disabled: false, icon: Ban, label: "Uncancel to For Approval", onSelect: () => onRequestConfirmation("uncancelForApproval"), type: "button" as const },
          ]
        : [{ disabled: false, icon: Ban, label: "Uncancelled", onSelect: () => onRequestConfirmation("uncancelSaved"), type: "button" as const }]
      : []),
    {
      disabled: isCancelled,
      icon: Ban,
      label: "Cancel",
      onSelect: () => {
        if (record) setStatusBeforeCancellation(record.status);
        onRequestConfirmation("cancel");
      },
      tone: "danger",
      type: "button" as const,
    },
  ];

  return actions;
}

function getUncancelAction(status: PettyCashVoucherRecord["status"]): PettyCashVoucherConfirmationAction {
  if (status === PettyCashVoucherStatuses.ForApproval) return "uncancelForApproval";
  if (status === PettyCashVoucherStatuses.Saved) return "uncancelSaved";
  if (status === PettyCashVoucherStatuses.Disapproved) return "uncancelDisapproved";
  return "uncancelDraft";
}

