"use client";

import {
  CashVoucherCashMenuLabels,
  getCashVoucherCashActions,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCashReleaseData";
import type { useCashVoucherCashRelease } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherCashRelease";
import {
  DisbursementVoucherCheckActionIcons,
  DisbursementVoucherCheckStatusDialog,
} from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherCheckStatusDialog";
import type { ModuleActionMenuItem } from "@gr8books/frontend/shared/ui/modules/action-controls/ModuleActionMenu";

type CashReleaseState = ReturnType<typeof useCashVoucherCashRelease>;

/** Cash Release actions (Release, Correct, Undo) as action-menu items; the backend decides which apply (decision 2026-12-02). */
export function getCashVoucherCashMenuItems(state: CashReleaseState): ModuleActionMenuItem[] {
  const release = state.release;
  if (!state.canRelease || !release) return [];
  return getCashVoucherCashActions(release.releaseStatus, release.allowedStatuses).map((action) => ({
    type: "button" as const,
    icon: DisbursementVoucherCheckActionIcons[action],
    label: CashVoucherCashMenuLabels[action],
    onSelect: () => state.open(release, action),
  }));
}

export function CashVoucherCashReleaseDialog({ state }: { state: CashReleaseState }) {
  if (!state.form) return null;
  return (
    <DisbursementVoucherCheckStatusDialog
      form={state.form}
      cashVoucherNo={state.formVoucherNo}
      isSaving={state.isSaving}
      onCancel={state.close}
      onConfirm={state.submit}
      onChange={state.update}
    />
  );
}
