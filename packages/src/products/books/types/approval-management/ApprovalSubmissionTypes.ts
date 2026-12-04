export type ApprovalSubmissionApprover = { userId: number; sequence: number; name: string };

/** What saving a document will do under the approval setup (GET approval-management/submission-preview). */
export type ApprovalSubmissionPreview = {
  requiresApproval: boolean;
  isSequential: boolean;
  approvers: ApprovalSubmissionApprover[];
  nextApprover: ApprovalSubmissionApprover | null;
  finalApprover: ApprovalSubmissionApprover | null;
  userIsApprover: boolean;
  userIsNextApprover: boolean;
  userIsFinalApprover: boolean;
  canSelfApprove: boolean;
  completesOnSave: boolean;
  amountEntryRequired: boolean;
};

/** "Save and continue?" dialog shown before a workflow step saves the current document. */
export type WorkflowSaveConfirmationDialogState = {
  isOpen: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Set when the user may release the voucher's cash: saves, releases the cash and continues. */
  onRelease?: () => void;
};
