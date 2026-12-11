"use client";

import {
  DisbursementVoucherCheckMenuLabels,
  getDisbursementVoucherCheckActions,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCheckReleaseData";
import type { useDisbursementVoucherCheckRelease } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherCheckRelease";
import {
  DisbursementVoucherCheckActionIcons,
  DisbursementVoucherCheckStatusDialog,
} from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherCheckStatusDialog";
import type { ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

type CheckReleaseState = ReturnType<typeof useDisbursementVoucherCheckRelease>;

/**
 * Check release actions (Release, Correct, Clear, Undo, Cancel) as action-menu items, one per check and action.
 * Check status itself is shown in Cash and Check Release; the DV only offers the actions (decision 2026-11-30).
 */
export function getDisbursementVoucherCheckMenuItems(state: CheckReleaseState): ModuleActionMenuItem[] {
  if (!state.canRelease) return [];
  // A multi-check DV repeats each action per check, so only then the label carries the check number.
  const isMultiCheck = state.checks.length > 1;
  return state.checks.flatMap((check) =>
    getDisbursementVoucherCheckActions(check.releaseStatus, check.allowedStatuses).map((action) => ({
      type: "button" as const,
      icon: DisbursementVoucherCheckActionIcons[action],
      label: isMultiCheck ? `${DisbursementVoucherCheckMenuLabels[action]} · ${check.checkNo}` : DisbursementVoucherCheckMenuLabels[action],
      tone: action === "cancel" ? ("danger" as const) : undefined,
      onSelect: () => state.open(check, action),
    })),
  );
}

export function DisbursementVoucherCheckActionDialog({ state }: { state: CheckReleaseState }) {
  if (!state.form) return null;
  return <DisbursementVoucherCheckStatusDialog form={state.form} isSaving={state.isSaving} onCancel={state.close} onConfirm={state.submit} onChange={state.update} />;
}
