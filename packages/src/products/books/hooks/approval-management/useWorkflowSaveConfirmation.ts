"use client";

import { useCallback, useRef, useState } from "react";
import { useApprovalSubmissionMessage } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import type { WorkflowSaveConfirmationDialogState } from "@gr8books/frontend/products/books/types/approval-management/ApprovalSubmissionTypes";

/** What the user picked in the workflow save dialog; null means Cancel. */
export type WorkflowSaveChoice = "save" | "release" | null;

/**
 * Asks before a workflow step (tracker click, "create next document") saves the current document
 * (decision 2026-11-30). `confirm()` resolves true on Save, false on Cancel. Draft saves skip the approval preview.
 * `confirmChoice({ allowRelease: true })` also offers "Save and Release Cash" for fund vouchers whose next step
 * (replenishment) needs released cash; it resolves "save", "release" or null.
 */
export function useWorkflowSaveConfirmation({ moduleCode, amount, documentLabel, completedVerb = "post" }: {
  moduleCode: string;
  amount: number;
  documentLabel: string;
  completedVerb?: string;
}) {
  const [request, setRequest] = useState<{ asDraft: boolean; allowRelease: boolean } | null>(null);
  const resolveRef = useRef<((choice: WorkflowSaveChoice) => void) | null>(null);
  const approvalMessage = useApprovalSubmissionMessage({
    moduleCode, amount, enabled: Boolean(request) && !request?.asDraft, documentLabel, completedVerb,
  });

  const settle = useCallback((choice: WorkflowSaveChoice) => {
    resolveRef.current?.(choice);
    resolveRef.current = null;
    setRequest(null);
  }, []);

  const confirmChoice = useCallback((options?: { asDraft?: boolean; allowRelease?: boolean }) => {
    resolveRef.current?.(null);
    return new Promise<WorkflowSaveChoice>((resolve) => {
      resolveRef.current = resolve;
      setRequest({ asDraft: Boolean(options?.asDraft), allowRelease: Boolean(options?.allowRelease) && !options?.asDraft });
    });
  }, []);

  const confirm = useCallback(
    async (options?: { asDraft?: boolean }) => (await confirmChoice(options)) !== null,
    [confirmChoice],
  );

  const baseMessage = request?.asDraft ? `Save this ${documentLabel} as Draft?` : (approvalMessage ?? `Save this ${documentLabel}?`);
  const dialog: WorkflowSaveConfirmationDialogState = {
    isOpen: Boolean(request),
    message: request?.allowRelease
      ? `${baseMessage} Choose Save and Release Cash to also hand out its cash now, so the replenishment can continue.`
      : baseMessage,
    onConfirm: () => settle("save"),
    onCancel: () => settle(null),
    onRelease: request?.allowRelease ? () => settle("release") : undefined,
  };
  return { confirm, confirmChoice, dialog };
}
