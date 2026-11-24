import { z } from "zod";

export type DisbursementVoucherCheckReleaseFormValues = {
  checkNo: string;
  action: "release" | "edit" | "undo";
  releasedAt: string;
  releasedTo: string;
  remarks: string;
  correctionReason: string;
};

const releaseSchema = z.object({
  releasedAt: z.string().trim().min(1, "Enter the release date."),
  releasedTo: z.string().trim().min(1, "Enter who received the check.").max(255, "Released To must be 255 characters or fewer."),
  remarks: z.string().max(500, "Remarks must be 500 characters or fewer."),
});
const correctionSchema = z.object({
  correctionReason: z.string().trim().min(1, "Enter the reason for this correction.").max(500, "The correction reason must be 500 characters or fewer."),
});

/** Releasing needs a date and recipient; changing or undoing a recorded release is a correction and needs a reason. */
export function validateDisbursementVoucherCheckRelease(values: DisbursementVoucherCheckReleaseFormValues): string | null {
  if (values.action !== "undo") {
    const release = releaseSchema.safeParse(values);
    if (!release.success) return release.error.issues[0]?.message ?? "Check the release details.";
  }
  if (values.action !== "release") {
    const correction = correctionSchema.safeParse(values);
    if (!correction.success) return correction.error.issues[0]?.message ?? "Enter the reason for this correction.";
  }
  return null;
}
