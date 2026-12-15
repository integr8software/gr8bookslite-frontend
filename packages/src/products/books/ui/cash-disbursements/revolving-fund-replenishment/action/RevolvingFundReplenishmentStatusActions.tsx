import { Ban, MoreHorizontal, Undo2 } from "lucide-react";
import {
  RevolvingFundReplenishmentStatuses,
  canCancelRevolvingFundReplenishment,
  canReturnToDraftRevolvingFundReplenishment,
  canUncancelRevolvingFundReplenishment,
  canUndoApprovalRevolvingFundReplenishment,
  canUndoDisapprovalRevolvingFundReplenishment,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type {
  RevolvingFundReplenishmentConfirmationAction,
  RevolvingFundReplenishmentRecord,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

export function RevolvingFundReplenishmentStatusActions({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: RevolvingFundReplenishmentConfirmationAction) => void;
  hasApprovalSetup?: boolean;
  record?: RevolvingFundReplenishmentRecord | null;
}) {
  const actions = createRevolvingFundReplenishmentStatusActionItems({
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
      label="Revolving fund replenishment actions"
    />
  );
}

function createRevolvingFundReplenishmentStatusActionItems({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: RevolvingFundReplenishmentConfirmationAction) => void;
  hasApprovalSetup?: boolean;
  record?: RevolvingFundReplenishmentRecord | null;
}) {
  const status = record?.status ?? RevolvingFundReplenishmentStatuses.Draft;
  const actions: ModuleActionMenuItem[] = [];

  if (canReturnToDraftRevolvingFundReplenishment(status, hasApprovalSetup)) {
    actions.push({
      disabled: false,
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => onRequestConfirmation("returnDraft"),
      type: "button",
    });
  }

  if (canUncancelRevolvingFundReplenishment(status, hasApprovalSetup)) {
    actions.push({ icon: Undo2, label: "Uncancel", onSelect: () => onRequestConfirmation("uncancel"), type: "button" });
  }

  if (canUndoApprovalRevolvingFundReplenishment(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: false,
      icon: Undo2,
      label: "Undo Approval",
      onSelect: () => onRequestConfirmation("undoApproval"),
      type: "button",
    });
  }

  if (canUndoDisapprovalRevolvingFundReplenishment(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: false,
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => onRequestConfirmation("undoDisapproval"),
      type: "button",
    });
  }

  if (canCancelRevolvingFundReplenishment(status)) {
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
