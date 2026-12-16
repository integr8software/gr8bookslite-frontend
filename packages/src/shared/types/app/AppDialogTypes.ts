import type { ReactNode } from "react";

export type AppDialogTone = "default" | "neutral" | "danger" | "success" | "warning" | "info" | "question" | "activate" | "deactivate";

export type AppDialogIconTone =
  | "approve"
  | "activate"
  | "cancel"
  | "deactivate"
  | "disapprove"
  | "error"
  | "info"
  | "neutral"
  | "question"
  | "save"
  | "success"
  | "undo"
  | "update"
  | "warning";

export type AppDialogProps = {
  animateIcon?: boolean;
  cancelLabel?: string;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  confirmIcon?: ReactNode;
  confirmLabel?: string;
  confirmationLabel?: string;
  confirmationPhrase?: string;
  content?: ReactNode;
  /** Where content renders relative to the typed confirmation; "beforeConfirmation" suits summaries to review first. */
  contentPosition?: "beforeConfirmation" | "afterConfirmation";
  maxWidthClassName?: string;
  description: ReactNode;
  iconTone?: AppDialogIconTone | false;
  isConfirmDisabled?: boolean;
  isOpen: boolean;
  isPending?: boolean;
  pendingLabel?: string;
  /** Optional second action beside the confirm button, such as "Save and Release Cash". */
  secondaryAction?: { label: string; onClick: () => Promise<void> | void };
  showCancel?: boolean;
  statusIcon?: ReactNode;
  title: ReactNode;
  tone?: AppDialogTone;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
};
