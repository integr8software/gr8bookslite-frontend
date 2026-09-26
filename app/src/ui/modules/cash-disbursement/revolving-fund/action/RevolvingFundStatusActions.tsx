import { useState } from "react";
import { Ban, MoreHorizontal, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import { RevolvingFundStatuses } from "@/app/src/constants/modules/cash-disbursement/revolving-fund/RevolvingFundConstants";
import type {
  RevolvingFundConfirmationAction,
  RevolvingFundRecord,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@/app/src/ui/shared/module/actions/ModuleActionMenu";

export function RevolvingFundStatusActions({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: RevolvingFundConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: RevolvingFundRecord | null;
}) {
  const [statusBeforeCancellation, setStatusBeforeCancellation] = useState<RevolvingFundRecord["status"] | null>(null);
  const actions = createRevolvingFundStatusActionItems({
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
      label="Revolving fund actions"
    />
  );
}

function createRevolvingFundStatusActionItems({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
  statusBeforeCancellation,
  setStatusBeforeCancellation,
}: {
  onRequestConfirmation: (action: RevolvingFundConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: RevolvingFundRecord | null;
  statusBeforeCancellation: RevolvingFundRecord["status"] | null;
  setStatusBeforeCancellation: (status: RevolvingFundRecord["status"]) => void;
}) {
  const status = record?.status ?? RevolvingFundStatuses.Draft;
  const isCancelled = status === RevolvingFundStatuses.Cancelled;
  const isSaved = status === RevolvingFundStatuses.Saved;
  const approvalActions: ModuleActionMenuItem[] = !hasApprovalSetup || isCancelled
    ? []
    : isSaved
      ? [{ disabled: false, icon: Undo2, label: "Undo Approved", onSelect: () => onRequestConfirmation("undoApprove"), type: "button" }]
      : status === RevolvingFundStatuses.Disapproved
        ? [{ disabled: false, icon: Undo2, label: "Undo Disapproved", onSelect: () => onRequestConfirmation("undoDisapprove"), type: "button" }]
        : [
            { disabled: false, icon: ThumbsUp, label: "Approve", onSelect: () => onRequestConfirmation("approve"), type: "button" },
            { disabled: false, icon: ThumbsDown, label: "Disapprove", onSelect: () => onRequestConfirmation("disapprove"), tone: "danger", type: "button" },
          ];
  const actions: ModuleActionMenuItem[] = [
    ...approvalActions,
    ...((status === RevolvingFundStatuses.ForApproval || (status === RevolvingFundStatuses.Saved && !hasApprovalSetup))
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

function getUncancelAction(status: RevolvingFundRecord["status"]): RevolvingFundConfirmationAction {
  if (status === RevolvingFundStatuses.ForApproval) return "uncancelForApproval";
  if (status === RevolvingFundStatuses.Saved) return "uncancelSaved";
  if (status === RevolvingFundStatuses.Disapproved) return "uncancelDisapproved";
  return "uncancelDraft";
}
