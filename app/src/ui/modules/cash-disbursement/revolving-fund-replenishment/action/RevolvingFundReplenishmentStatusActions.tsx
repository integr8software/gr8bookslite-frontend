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
  const status = record?.status ?? RevolvingFundReplenishmentStatuses.Draft;
  const isCancelled = status === RevolvingFundReplenishmentStatuses.Cancelled;
  const isSaved = status === RevolvingFundReplenishmentStatuses.Saved;
  const approvalActions: ModuleActionMenuItem[] = !hasApprovalSetup || isCancelled
    ? []
    : isSaved
      ? [{ disabled: false, icon: Undo2, label: "Undo Approved", onSelect: () => onRequestConfirmation("undoApprove"), type: "button" }]
      : status === RevolvingFundReplenishmentStatuses.Disapproved
        ? [{ disabled: false, icon: Undo2, label: "Undo Disapproved", onSelect: () => onRequestConfirmation("undoDisapprove"), type: "button" }]
        : [
            { disabled: false, icon: ThumbsUp, label: "Approve", onSelect: () => onRequestConfirmation("approve"), type: "button" },
            { disabled: false, icon: ThumbsDown, label: "Disapprove", onSelect: () => onRequestConfirmation("disapprove"), tone: "danger", type: "button" },
          ];
  const actions: ModuleActionMenuItem[] = [
    ...approvalActions,
    ...((status === RevolvingFundReplenishmentStatuses.ForApproval || (isSaved && !hasApprovalSetup))
      ? [{ disabled: false, icon: Undo2, label: "Return to Draft", onSelect: () => onRequestConfirmation("returnDraft"), type: "button" as const }]
      : []),
    ...(isCancelled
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
      onSelect: () => onRequestConfirmation("cancel"),
      tone: "danger",
      type: "button" as const,
    },
  ];

  return <ModuleActionMenu className="[&_button]:h-10 [&_button]:w-10" icon={MoreHorizontal} items={actions} label="Revolving fund replenishment actions" />;
}
