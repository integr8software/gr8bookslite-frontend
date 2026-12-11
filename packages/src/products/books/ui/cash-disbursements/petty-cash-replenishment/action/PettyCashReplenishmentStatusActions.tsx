import { Ban, MoreHorizontal, Undo2 } from "lucide-react";
import {
  PettyCashReplenishmentStatuses,
  canCancelPettyCashReplenishment,
  canReturnToDraftPettyCashReplenishment,
  canUncancelPettyCashReplenishment,
  canUndoApprovalPettyCashReplenishment,
  canUndoDisapprovalPettyCashReplenishment,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type {
  PettyCashReplenishmentConfirmationAction,
  PettyCashReplenishmentRecord,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { ModuleActionMenu, type ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

export function PettyCashReplenishmentStatusActions({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: PettyCashReplenishmentConfirmationAction) => void;
  hasApprovalSetup?: boolean;
  record?: PettyCashReplenishmentRecord | null;
}) {
  const actions = createPettyCashReplenishmentStatusActionItems({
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
      label="Petty cash replenishment actions"
    />
  );
}

function createPettyCashReplenishmentStatusActionItems({
  hasApprovalSetup,
  onRequestConfirmation,
  record,
}: {
  onRequestConfirmation: (action: PettyCashReplenishmentConfirmationAction) => void;
  hasApprovalSetup?: boolean;
  record?: PettyCashReplenishmentRecord | null;
}) {
  const status = record?.status ?? PettyCashReplenishmentStatuses.Draft;
  const actions: ModuleActionMenuItem[] = [];

  if (canReturnToDraftPettyCashReplenishment(status, hasApprovalSetup)) {
    actions.push({
      disabled: false,
      icon: Undo2,
      label: "Return to Draft",
      onSelect: () => onRequestConfirmation("returnDraft"),
      type: "button",
    });
  }

  if (canUncancelPettyCashReplenishment(status, hasApprovalSetup)) {
    actions.push({ icon: Undo2, label: "Uncancel", onSelect: () => onRequestConfirmation("uncancel"), type: "button" });
  }

  if (canUndoApprovalPettyCashReplenishment(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: false,
      icon: Undo2,
      label: "Undo Approval",
      onSelect: () => onRequestConfirmation("undoApproval"),
      type: "button",
    });
  }

  if (canUndoDisapprovalPettyCashReplenishment(status) && Boolean(hasApprovalSetup)) {
    actions.push({
      disabled: false,
      icon: Undo2,
      label: "Undo Disapproval",
      onSelect: () => onRequestConfirmation("undoDisapproval"),
      type: "button",
    });
  }

  if (canCancelPettyCashReplenishment(status)) {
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
