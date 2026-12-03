"use client";

import { useCallback, useRef, useState } from "react";
import { useApprovalSubmissionMessage } from "@gr8books/frontend/products/books/hooks/approval-management/useApprovalSubmissionPreview";
import type { WorkflowSaveConfirmationDialogState } from "@gr8books/frontend/products/books/types/approval-management/ApprovalSubmissionTypes";

/**
 * Asks before a workflow step (tracker click, "create next document") saves the current document
 * (decision 2026-11-30). `confirm()` resolves true on Save, false on Cancel. Draft saves skip the approval preview.
 */
export function useWorkflowSaveConfirmation({ moduleCode, amount, documentLabel, completedVerb = "post" }: {
  moduleCode: string;
  amount: number;
  documentLabel: string;
  completedVerb?: string;
}) {
  const [request, setRequest] = useState<{ asDraft: boolean } | null>(null);
  const resolveRef = useRef<((confirmed: boolean) => void) | null>(null);
  const approvalMessage = useApprovalSubmissionMessage({
    moduleCode, amount, enabled: Boolean(request) && !request?.asDraft, documentLabel, completedVerb,
  });

  const settle = useCallback((confirmed: boolean) => {
    resolveRef.current?.(confirmed);
    resolveRef.current = null;
    setRequest(null);
  }, []);

  const confirm = useCallback((options?: { asDraft?: boolean }) => {
    resolveRef.current?.(false);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
      setRequest({ asDraft: Boolean(options?.asDraft) });
    });
  }, []);

  const dialog: WorkflowSaveConfirmationDialogState = {
    isOpen: Boolean(request),
    message: request?.asDraft ? `Save this ${documentLabel} as Draft?` : (approvalMessage ?? `Save this ${documentLabel}?`),
    onConfirm: () => settle(true),
    onCancel: () => settle(false),
  };
  return { confirm, dialog };
}
