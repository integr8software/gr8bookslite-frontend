import { useState } from "react";
import { Ban, MoreHorizontal, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import { PettyCashReplenishmentStatuses } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  PettyCashReplenishmentConfirmationAction,
  PettyCashReplenishmentRecord,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";

export function PettyCashReplenishmentStatusActions({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: PettyCashReplenishmentConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: PettyCashReplenishmentRecord | null;
}) {
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<PettyCashReplenishmentRecord["status"] | null>(null);
  const actions = createPettyCashReplenishmentStatusActionItems({
    hasApprovalSetup,
    onRequestConfirmation,
    record,
    statusBeforeCancellation,
    setStatusBeforeCancellation,
  });

  if (actions.length === 0) return null;

  return (
    <ModuleActionMenu
      className="[&_button]:h-10 [&_button]:w-10"
      icon={MoreHorizontal}
      items={actions}
      label="Petty cash replenishment actions"
    />
  );
}

function createPettyCashReplenishmentStatusActionItems({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
  statusBeforeCancellation,
  setStatusBeforeCancellation,
}: {
  onRequestConfirmation: (action: PettyCashReplenishmentConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: PettyCashReplenishmentRecord | null;
  statusBeforeCancellation: PettyCashReplenishmentRecord["status"] | null;
  setStatusBeforeCancellation: (status: PettyCashReplenishmentRecord["status"]) => void;
}) {
  const status = record?.status ?? PettyCashReplenishmentStatuses.Draft;
  const isCancelled = status === PettyCashReplenishmentStatuses.Cancelled;
  const isSaved = status === PettyCashReplenishmentStatuses.Saved;
  const approvalActions: ModuleActionMenuItem[] =
    !hasApprovalSetup || isCancelled || status !== PettyCashReplenishmentStatuses.ForApproval
      ? []
      : [
          { disabled: false, icon: ThumbsUp, label: "Approve", onSelect: () => onRequestConfirmation("approve"), type: "button" },
          {
            disabled: false,
            icon: ThumbsDown,
            label: "Disapprove",
            onSelect: () => onRequestConfirmation("disapprove"),
            tone: "danger",
            type: "button",
          },
        ];
  const actions: ModuleActionMenuItem[] = [
    ...approvalActions,
    ...(status === PettyCashReplenishmentStatuses.ForApproval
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
      : isSaved
        ? []
        : isCancelled
      ? hasApprovalSetup
        ? [
            { disabled: false, icon: Ban, label: "Uncancel to Draft", onSelect: () => onRequestConfirmation("uncancelDraft"), type: "button" as const },
            { disabled: false, icon: Ban, label: "Uncancel to For Approval", onSelect: () => onRequestConfirmation("uncancelForApproval"), type: "button" as const },
          ]
        : [{ disabled: false, icon: Ban, label: "Uncancelled", onSelect: () => onRequestConfirmation("uncancelSaved"), type: "button" as const }]
      : []),
    ...(!isSaved
      ? [{
          disabled: isCancelled,
          icon: Ban,
          label: "Cancel",
          onSelect: () => {
            if (record) setStatusBeforeCancellation(record.status);
            onRequestConfirmation("cancel");
          },
          tone: "danger" as const,
          type: "button" as const,
        }]
      : []),
  ];

  return actions;
}

function getUncancelAction(status: PettyCashReplenishmentRecord["status"]): PettyCashReplenishmentConfirmationAction {
  if (status === PettyCashReplenishmentStatuses.ForApproval) return "uncancelForApproval";
  if (status === PettyCashReplenishmentStatuses.Saved) return "uncancelSaved";
  if (status === PettyCashReplenishmentStatuses.Disapproved) return "uncancelDisapproved";
  return "uncancelDraft";
}
