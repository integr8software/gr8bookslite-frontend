"use client";

import type { WorkflowSaveConfirmationDialogState } from "@gr8books/frontend/products/books/types/approval-management/ApprovalSubmissionTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

export function WorkflowSaveConfirmDialog({ dialog }: { dialog: WorkflowSaveConfirmationDialogState }) {
  if (dialog.onRelease) {
    return (
      <AppDialog
        isOpen={dialog.isOpen}
        title={dialog.title}
        description={dialog.message}
        actionsLayout="stacked"
        confirmLabel="Save and Release Cash"
        iconTone="save"
        onCancel={dialog.onCancel}
        onConfirm={dialog.onRelease}
        secondaryAction={{ label: "Save Only", onClick: dialog.onConfirm }}
      />
    );
  }

  return (
    <AppDialog
      isOpen={dialog.isOpen}
      title={dialog.title}
      description={dialog.message}
      confirmLabel="Save"
      iconTone="save"
      onCancel={dialog.onCancel}
      onConfirm={dialog.onConfirm}
    />
  );
}
