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
  const approvalActions: ModuleActionMenuItem[] =
    !hasApprovalSetup || status !== PettyCashVoucherStatuses.ForApproval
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
    ...(status === PettyCashVoucherStatuses.ForApproval || status === PettyCashVoucherStatuses.Disapproved
      ? [{ disabled: false, icon: Undo2, label: "Return to Draft", onSelect: () => onRequestConfirmation("returnDraft"), type: "button" as const }]
      : []),
    ...(status === PettyCashVoucherStatuses.ForApproval || status === PettyCashVoucherStatuses.Disapproved
      ? [{
          disabled: false,
          icon: Ban,
          label: "Cancel",
          onSelect: () => onRequestConfirmation("cancel"),
          tone: "danger" as const,
          type: "button" as const,
        }]
      : []),
  ];

  return actions;
}

