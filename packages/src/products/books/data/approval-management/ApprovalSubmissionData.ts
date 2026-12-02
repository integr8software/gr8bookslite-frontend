import type { ApprovalSubmissionPreview } from "@gr8books/frontend/products/books/types/approval-management/ApprovalSubmissionTypes";

/**
 * Save confirmation text from the approval setup. Names the next approver only while one remains after
 * this save, and the final approver only when it is someone else. Null while the preview is loading.
 */
export function describeApprovalSubmission(preview: ApprovalSubmissionPreview | undefined, documentLabel: string, completedVerb: string) {
  if (!preview) return null;
  if (!preview.requiresApproval) return `Save this ${documentLabel}?`;
  if (preview.completesOnSave) return `You are the final approver. Save and ${completedVerb} this ${documentLabel}?`;
  const nextApprover = preview.nextApprover;
  const finalApprover = preview.finalApprover && preview.finalApprover.userId !== nextApprover?.userId ? preview.finalApprover : null;
  const route = [nextApprover ? `Next approver: ${nextApprover.name}.` : "", finalApprover ? `Final approver: ${finalApprover.name}.` : ""]
    .filter(Boolean)
    .join(" ");
  const question = preview.canSelfApprove
    ? `You are the next approver. Save and record your approval?`
    : `Submit this ${documentLabel} for approval?`;
  return route ? `${question} ${route}` : question;
}
