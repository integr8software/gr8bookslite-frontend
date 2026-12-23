"use client";

import { useCallback, useRef, useState } from "react";
import { useApprovalSubmissionMessage } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import type { WorkflowSaveConfirmationDialogState } from "@gr8books/frontend/products/books/types/approval-management/ApprovalSubmissionTypes";

export type WorkflowSaveChoice = "save" | "release" | null;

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

  const plainMessage = `Save this ${documentLabel}?`;
  const baseMessage = request?.asDraft ? `Save this ${documentLabel} as Draft?` : (approvalMessage ?? plainMessage);
  const approvalNote = approvalMessage && approvalMessage !== plainMessage ? ` ${approvalMessage}` : "";
  const dialog: WorkflowSaveConfirmationDialogState = {
    isOpen: Boolean(request),
    title: request?.allowRelease ? `Save ${documentLabel.replace(/\b\w/g, (letter) => letter.toUpperCase())}?` : "Save and continue?",
    message: request?.allowRelease
      ? `Would you like to release cash now or save the voucher for later?${approvalNote}`
      : baseMessage,
    onConfirm: () => settle("save"),
    onCancel: () => settle(null),
    onRelease: request?.allowRelease ? () => settle("release") : undefined,
  };
  return { confirm, confirmChoice, dialog };
}
