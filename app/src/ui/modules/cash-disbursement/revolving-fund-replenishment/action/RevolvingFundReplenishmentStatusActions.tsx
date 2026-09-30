import { useState } from "react";
import { Ban, MoreHorizontal, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import { RevolvingFundReplenishmentStatuses } from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentConfirmationAction,
  RevolvingFundReplenishmentRecord,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";

export function RevolvingFundReplenishmentStatusActions({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: RevolvingFundReplenishmentConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: RevolvingFundReplenishmentRecord | null;
}) {
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<RevolvingFundReplenishmentRecord["status"] | null>(null);
  const actions = createRevolvingFundReplenishmentStatusActionItems({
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
      label="Revolving fund replenishment actions"
    />
  );
}

function createRevolvingFundReplenishmentStatusActionItems({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
  statusBeforeCancellation,
  setStatusBeforeCancellation,
}: {
  onRequestConfirmation: (action: RevolvingFundReplenishmentConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: RevolvingFundReplenishmentRecord | null;
  statusBeforeCancellation: RevolvingFundReplenishmentRecord["status"] | null;
  setStatusBeforeCancellation: (status: RevolvingFundReplenishmentRecord["status"]) => void;
}) {
  const status = record?.status ?? RevolvingFundReplenishmentStatuses.Draft;
  const isCancelled = status === RevolvingFundReplenishmentStatuses.Cancelled;
  const isSaved = status === RevolvingFundReplenishmentStatuses.Saved;
  const approvalActions: ModuleActionMenuItem[] =
    !hasApprovalSetup || isCancelled || status !== RevolvingFundReplenishmentStatuses.ForApproval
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
    ...(status === RevolvingFundReplenishmentStatuses.ForApproval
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

function getUncancelAction(status: RevolvingFundReplenishmentRecord["status"]): RevolvingFundReplenishmentConfirmationAction {
  if (status === RevolvingFundReplenishmentStatuses.ForApproval) return "uncancelForApproval";
  if (status === RevolvingFundReplenishmentStatuses.Saved) return "uncancelSaved";
  if (status === RevolvingFundReplenishmentStatuses.Disapproved) return "uncancelDisapproved";
  return "uncancelDraft";
}
