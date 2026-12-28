export type ApprovalSubmissionApprover = { userId: number; sequence: number; name: string };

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

export type WorkflowSaveConfirmationDialogState = {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  onRelease?: () => void;
};
