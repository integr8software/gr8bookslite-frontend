import { fromManilaDateTimeInputValue } from "@gr8books/frontend/shared/utils/date.util";
import type { DisbursementVoucherCheckReleaseFormValues } from "@gr8books/frontend/products/books/validations/cash-disbursements/disbursement-voucher/DisbursementVoucherCheckReleaseValidation";
import type { SetDisbursementVoucherCheckReleaseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type DisbursementVoucherCheckStatus = "UNRELEASED" | "RELEASED" | "CLEARED" | "CANCELLED";
export type DisbursementVoucherCheckAction = DisbursementVoucherCheckReleaseFormValues["action"];

export const DisbursementVoucherCheckStatusLabels: Record<DisbursementVoucherCheckStatus, string> = {
  UNRELEASED: "Unreleased",
  RELEASED: "Released",
  CLEARED: "Cleared / Encashed",
  CANCELLED: "Cancelled",
};

export const DisbursementVoucherCheckStatusBadgeClassNames: Record<DisbursementVoucherCheckStatus, string> = {
  UNRELEASED: "bg-citron/20 text-darknavy",
  RELEASED: "bg-skyblue/10 text-skyblue",
  CLEARED: "bg-darknavy/10 text-darknavy",
  CANCELLED: "bg-coralpink/10 text-coralpink",
};

/** Actions a check can take, from the statuses the backend allows next. */
export function getDisbursementVoucherCheckActions(status: DisbursementVoucherCheckStatus, allowedStatuses: readonly string[]): DisbursementVoucherCheckAction[] {
  const actions: DisbursementVoucherCheckAction[] = [];
  if (allowedStatuses.includes("RELEASED")) actions.push("release");
  if (status === "RELEASED") actions.push("edit");
  if (allowedStatuses.includes("CLEARED")) actions.push("clear");
  if (allowedStatuses.includes("UNRELEASED")) actions.push("undo");
  if (allowedStatuses.includes("CANCELLED")) actions.push("cancel");
  return actions;
}

export const DisbursementVoucherCheckActionLabels: Record<DisbursementVoucherCheckAction, string> = {
  release: "Release",
  edit: "Correct",
  clear: "Clear",
  undo: "Undo",
  cancel: "Cancel Check",
};

/** Accessible name for an action button, e.g. "Cancel check 000123" or "Release cash of CV000001". */
export function getDisbursementVoucherCheckActionAriaLabel(action: DisbursementVoucherCheckAction, subject: string) {
  const verb = { release: "Release", edit: "Correct release of", clear: "Clear", undo: "Undo release of", cancel: "Cancel" }[action];
  return `${verb} ${subject}`;
}

/** Disbursement Voucher action-menu labels (decision 2026-11-30: no check number; the dialog shows it). */
export const DisbursementVoucherCheckMenuLabels: Record<DisbursementVoucherCheckAction, string> = {
  release: "Release Check",
  edit: "Correct Release",
  clear: "Clear Check",
  undo: "Undo Release",
  cancel: "Cancel",
};

/** Dialog title, message and button. The check number is shown under the title, not in it. */
export function getDisbursementVoucherCheckDialogCopy(action: DisbursementVoucherCheckAction) {
  switch (action) {
    case "release":
      return { title: "Release Check", description: "Record who received the check. No journal entry is created.", confirmLabel: "Release Check" };
    case "edit":
      return {
        title: "Correct Release",
        description: "This changes a recorded release. The reason is kept in the Disbursement Voucher audit trail.",
        confirmLabel: "Save Correction",
      };
    case "clear":
      return { title: "Clear Check", description: "Record the date the bank cleared the check. Cleared checks are final.", confirmLabel: "Clear Check" };
    case "undo":
      return {
        title: "Undo Release",
        description: "The check goes back to Unreleased. A Cash Advance released or reimbursed by this check waits again for its release.",
        confirmLabel: "Undo Release",
      };
    case "cancel":
      return {
        title: "Cancel Check",
        description: "A cancelled check is void and final. A Cash Advance released or reimbursed by this check will not move forward.",
        confirmLabel: "Cancel Check",
      };
  }
}

/** Maps the check status form to the API request. */
export function createDisbursementVoucherCheckStatusPayload(form: DisbursementVoucherCheckReleaseFormValues): SetDisbursementVoucherCheckReleaseDto {
  const remarks = form.remarks.trim() || undefined;
  const correctionReason = form.correctionReason.trim() || undefined;
  switch (form.action) {
    case "release":
      return { checkNo: form.checkNo, status: "RELEASED", releasedAt: fromManilaDateTimeInputValue(form.releasedAt), releasedTo: form.releasedTo.trim(), remarks };
    case "edit":
      return { checkNo: form.checkNo, status: "RELEASED", releasedAt: fromManilaDateTimeInputValue(form.releasedAt), releasedTo: form.releasedTo.trim(), remarks, correctionReason };
    case "clear":
      return { checkNo: form.checkNo, status: "CLEARED", clearedAt: fromManilaDateTimeInputValue(form.clearedAt), remarks };
    case "undo":
      return { checkNo: form.checkNo, status: "UNRELEASED", remarks, correctionReason };
    case "cancel":
      return { checkNo: form.checkNo, status: "CANCELLED", remarks, correctionReason };
  }
}

export function getDisbursementVoucherCheckSuccessMessage(action: DisbursementVoucherCheckAction, checkNo: string) {
  return {
    release: `Check ${checkNo} released.`,
    edit: `Check ${checkNo} release corrected.`,
    clear: `Check ${checkNo} cleared.`,
    undo: `Check ${checkNo} marked unreleased.`,
    cancel: `Check ${checkNo} cancelled.`,
  }[action];
}
