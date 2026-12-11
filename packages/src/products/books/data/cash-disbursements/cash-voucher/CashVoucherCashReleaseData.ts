import { fromManilaDateTimeInputValue } from "@gr8books/frontend/shared/utils/date.util";
import type { DisbursementVoucherCheckAction } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCheckReleaseData";
import type { DisbursementVoucherCheckReleaseFormValues } from "@gr8books/frontend/products/books/validations/cash-disbursements/disbursement-voucher/DisbursementVoucherCheckReleaseValidation";
import type { SetCashVoucherCashReleaseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

/**
 * Cash Release of a posted Cash Voucher (decision 2026-12-02): Unreleased or Released only, no journal entry.
 * It reuses the check release dialog and form; Clear and Cancel do not apply to cash (cancel the CV instead).
 */
export type CashVoucherCashAction = Extract<DisbursementVoucherCheckAction, "release" | "edit" | "undo">;

export const CashVoucherCashMenuLabels: Record<CashVoucherCashAction, string> = {
  release: "Release Cash",
  edit: "Correct Cash Release",
  undo: "Undo Cash Release",
};

/** Actions the cash can take, from the statuses the backend allows next. */
export function getCashVoucherCashActions(status: string, allowedStatuses: readonly string[]): CashVoucherCashAction[] {
  const actions: CashVoucherCashAction[] = [];
  if (allowedStatuses.includes("RELEASED")) actions.push("release");
  if (status === "RELEASED" && allowedStatuses.includes("UNRELEASED")) actions.push("edit", "undo");
  return actions;
}

export function getCashVoucherCashDialogCopy(action: DisbursementVoucherCheckAction) {
  switch (action) {
    case "edit":
      return {
        title: "Correct Cash Release",
        description: "This changes a recorded cash release. The reason is kept in the Cash Voucher audit trail.",
        confirmLabel: "Save Correction",
      };
    case "undo":
      return {
        title: "Undo Cash Release",
        description: "The cash goes back to Unreleased. A Cash Advance, fund or Request for Payment paid by this voucher waits again for its release.",
        confirmLabel: "Undo Release",
      };
    default:
      return { title: "Release Cash", description: "Record who received the cash. No journal entry is created.", confirmLabel: "Release Cash" };
  }
}

/** Maps the release form to the Cash Voucher cash release request. */
export function createCashVoucherCashStatusPayload(form: DisbursementVoucherCheckReleaseFormValues): SetCashVoucherCashReleaseDto {
  const remarks = form.remarks.trim() || undefined;
  const correctionReason = form.correctionReason.trim() || undefined;
  if (form.action === "undo") return { status: "UNRELEASED", remarks, correctionReason };
  return {
    status: "RELEASED",
    releasedAt: fromManilaDateTimeInputValue(form.releasedAt),
    releasedTo: form.releasedTo.trim(),
    remarks,
    ...(form.action === "edit" ? { correctionReason } : {}),
  };
}

export function getCashVoucherCashSuccessMessage(action: DisbursementVoucherCheckAction, voucherNo: string) {
  if (action === "undo") return `Cash on ${voucherNo} marked unreleased.`;
  if (action === "edit") return `Cash release on ${voucherNo} corrected.`;
  return `Cash on ${voucherNo} released.`;
}
