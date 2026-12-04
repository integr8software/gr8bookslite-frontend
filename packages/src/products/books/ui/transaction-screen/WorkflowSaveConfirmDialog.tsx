"use client";

import type { WorkflowSaveConfirmationDialogState } from "@gr8books/frontend/products/books/types/approval-management/ApprovalSubmissionTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

/** Confirmation before a workflow step saves the current document and moves to the next one. */
export function WorkflowSaveConfirmDialog({ dialog }: { dialog: WorkflowSaveConfirmationDialogState }) {
  return (
    <AppDialog
      isOpen={dialog.isOpen}
      title="Save and continue?"
      description={dialog.message}
      confirmLabel="Save"
      iconTone="save"
      onCancel={dialog.onCancel}
      onConfirm={dialog.onConfirm}
      secondaryAction={dialog.onRelease ? { label: "Save and Release Cash", onClick: dialog.onRelease } : undefined}
    />
  );
}
