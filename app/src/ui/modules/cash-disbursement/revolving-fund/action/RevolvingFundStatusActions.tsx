import { useState } from "react";
import { Ban, MoreHorizontal, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import {
  RevolvingFundStatuses,
  canCancelRevolvingFund,
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund/RevolvingFundConstants";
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
  const actions = createRevolvingFundStatusActionItems({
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
      label="Revolving fund actions"
    />
  );
}

function createRevolvingFundStatusActionItems({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: RevolvingFundConfirmationAction) => void;
  hasApprovalSetup: boolean;
  record?: RevolvingFundRecord | null;
}) {
  const status = record?.status ?? RevolvingFundStatuses.Draft;
  const isCancelled = status === RevolvingFundStatuses.Cancelled;

  const actions: ModuleActionMenuItem[] = [];

  if (Boolean(hasApprovalSetup) && !isCancelled) {
    if (status === RevolvingFundStatuses.ForApproval) {
      actions.push(
        {
          disabled: false,
          icon: ThumbsUp,
          label: "Approve",
          onSelect: () => onRequestConfirmation("approve"),
          type: "button",
        },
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

    if (status === RevolvingFundStatuses.ForApproval || status === RevolvingFundStatuses.Disapproved) {
      actions.push({
        disabled: false,
        icon: Undo2,
        label: "Return to Draft",
        onSelect: () => onRequestConfirmation("returnDraft"),
        type: "button",
      });
    }

    if (status === RevolvingFundStatuses.Saved) {
      actions.push({
        disabled: false,
        icon: Undo2,
        label: "Undo Approval",
        onSelect: () => onRequestConfirmation("undoApproval"),
        type: "button",
      });
    }

    if (status === RevolvingFundStatuses.Disapproved) {
      actions.push({
        disabled: false,
        icon: Undo2,
        label: "Undo Disapproval",
        onSelect: () => onRequestConfirmation("undoDisapproval"),
        type: "button",
      });
    }
  }

  if (canCancelRevolvingFund(status)) {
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

function getUncancelAction(status: RevolvingFundRecord["status"]): RevolvingFundConfirmationAction {
  if (status === RevolvingFundStatuses.ForApproval) return "uncancelForApproval";
  if (status === RevolvingFundStatuses.Saved) return "uncancelSaved";
  if (status === RevolvingFundStatuses.Disapproved) return "uncancelDisapproved";
  return "uncancelDraft";
}
