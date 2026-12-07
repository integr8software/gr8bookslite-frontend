import { z } from "zod";
import { toManilaDateTimeInputValue } from "@gr8books/frontend/shared/utils/date.util";

export type DisbursementVoucherCheckReleaseFormValues = {
  checkNo: string;
  action: "release" | "edit" | "undo" | "clear" | "cancel";
  releasedAt: string;
  releasedTo: string;
  /** Release date already recorded, used to keep the clearing date on or after it. */
  recordedReleasedAt: string | null;
  clearedAt: string;
  remarks: string;
  correctionReason: string;
};

const releaseSchema = z.object({
  releasedAt: z.string().trim().min(1, "Enter the release date and time."),
  releasedTo: z.string().trim().min(1, "Enter who received the cash or check.").max(255, "Released To must be 255 characters or fewer."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});
const clearSchema = z.object({
  clearedAt: z.string().trim().min(1, "Enter the date and time the check cleared."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});
const reasonSchema = z.object({
  correctionReason: z.string().trim().min(1, "Enter the reason for this change.").max(500, "The reason must be 500 characters or fewer."),
});

/** Current Manila time in the dialog's `YYYY-MM-DDTHH:mm` format, which compares correctly as text. */
export const nowInManila = () => toManilaDateTimeInputValue(new Date().toISOString());

/**
 * Releasing needs a date and recipient; clearing needs the clearing date (not before the release date).
 * Neither date may be in the future: fund balances treat a check as cash only once it is cleared.
 * Correcting or undoing a release, and cancelling a check, need a reason.
 */
export function validateDisbursementVoucherCheckRelease(values: DisbursementVoucherCheckReleaseFormValues): string | null {
  if (values.action === "release" || values.action === "edit") {
    const release = releaseSchema.safeParse(values);
    if (!release.success) return release.error.issues[0]?.message ?? "Check the release details.";
    if (values.releasedAt > nowInManila()) return "The release date and time cannot be in the future.";
  }
  if (values.action === "clear") {
    const clear = clearSchema.safeParse(values);
    if (!clear.success) return clear.error.issues[0]?.message ?? "Check the clearing details.";
    if (values.recordedReleasedAt && values.clearedAt < values.recordedReleasedAt) return "The clearing date and time cannot be before the release.";
    if (values.clearedAt > nowInManila()) return "The clearing date and time cannot be in the future.";
  }
  if (values.action === "edit" || values.action === "undo" || values.action === "cancel") {
    const reason = reasonSchema.safeParse(values);
    if (!reason.success) return reason.error.issues[0]?.message ?? "Enter the reason for this change.";
  }
  return null;
}
