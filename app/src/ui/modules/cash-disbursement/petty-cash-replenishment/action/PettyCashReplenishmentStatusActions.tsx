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
  const status = record?.status ?? PettyCashReplenishmentStatuses.Draft;
  const isCancelled = status === PettyCashReplenishmentStatuses.Cancelled;
  const isSaved = status === PettyCashReplenishmentStatuses.Saved;
  const approvalActions: ModuleActionMenuItem[] =
    !hasApprovalSetup || isCancelled
      ? []
      : isSaved
        ? [{ disabled: false, icon: Undo2, label: "Undo Approved", onSelect: () => onRequestConfirmation("undoApprove"), type: "button" }]
        : status === PettyCashReplenishmentStatuses.Disapproved
          ? [
              {
                disabled: false,
                icon: Undo2,
                label: "Undo Disapproved",
                onSelect: () => onRequestConfirmation("undoDisapprove"),
                type: "button",
              },
            ]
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
    ...(isCancelled
      ? hasApprovalSetup
        ? [
            {
              disabled: false,
              icon: Ban,
              label: "Uncancel to Draft",
              onSelect: () => onRequestConfirmation("uncancelDraft"),
              type: "button" as const,
            },
            {
              disabled: false,
              icon: Ban,
              label: "Uncancel to For Approval",
              onSelect: () => onRequestConfirmation("uncancelForApproval"),
              type: "button" as const,
            },
          ]
        : [
            {
              disabled: false,
              icon: Ban,
              label: "Uncancelled",
              onSelect: () => onRequestConfirmation("uncancelSaved"),
              type: "button" as const,
            },
          ]
      : []),
  ];

  return (
    <ModuleActionMenu
      className="[&_button]:h-10 [&_button]:w-10"
      icon={MoreHorizontal}
      items={actions}
      label="Petty cash replenishment actions"
    />
  );
}
