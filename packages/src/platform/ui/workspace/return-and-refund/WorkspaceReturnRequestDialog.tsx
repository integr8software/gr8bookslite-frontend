"use client";

import Link from "next/link";
import {
  WorkspaceReturnAndRefundPolicyHref,
  WorkspaceReturnReasonOptions,
  WorkspaceReturnRequestNotesMaxLength,
  WorkspaceReturnTargetTypeLabels,
} from "@gr8books/frontend/platform/constants/workspace/return-and-refund/WorkspaceReturnAndRefundConstants";
import { formatWorkspaceReturnAmount } from "@gr8books/frontend/platform/data/workspace/return-and-refund/WorkspaceReturnAndRefundData";
import type { useWorkspaceReturnAndRefundPage } from "@gr8books/frontend/platform/hooks/workspace/return-and-refund/useWorkspaceReturnAndRefundPage";
import type { WorkspaceReturnReason } from "@gr8books/frontend/platform/types/workspace/return-and-refund/WorkspaceReturnAndRefundTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

const fieldClassName =
  "mt-1.5 h-10 w-full rounded-md border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy shadow-sm outline-none transition focus:border-skyblue focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-darknavy/5";

type WorkspaceReturnRequestDialogProps = Pick<
  ReturnType<typeof useWorkspaceReturnAndRefundPage>,
  | "closeDialog"
  | "form"
  | "isDialogOpen"
  | "isSubmitting"
  | "isValid"
  | "notesError"
  | "returnableItems"
  | "selectedItem"
  | "submitRequest"
  | "updateForm"
>;

export function WorkspaceReturnRequestDialog({
  closeDialog,
  form,
  isDialogOpen,
  isSubmitting,
  isValid,
  notesError,
  returnableItems,
  selectedItem,
  submitRequest,
  updateForm,
}: WorkspaceReturnRequestDialogProps) {
  return (
    <AppDialog
      isOpen={isDialogOpen}
      isPending={isSubmitting}
      isConfirmDisabled={!isValid}
      tone="question"
      title="Request a return"
      description="Choose the paid item you want returned. INTEGR8 reviews every request before any refund is sent."
      confirmLabel="Submit request"
      pendingLabel="Submitting..."
      onCancel={closeDialog}
      onConfirm={submitRequest}
      content={
        <div className="grid gap-4 text-left">
          <label className="block text-sm font-semibold text-darknavy">
            Payment *
            <select
              value={form.itemKey}
              onChange={(event) => updateForm({ itemKey: event.target.value, targetId: null })}
              disabled={isSubmitting}
              className={fieldClassName}
            >
              {returnableItems.map((item) => (
                <option key={item.key} value={item.key}>
                  {`${item.companyName} · ${item.invoiceNo} · ${WorkspaceReturnTargetTypeLabels[item.targetType]}`}
                </option>
              ))}
            </select>
          </label>
          {selectedItem && selectedItem.targets.length > 0 ? (
            <label className="block text-sm font-semibold text-darknavy">
              {WorkspaceReturnTargetTypeLabels[selectedItem.targetType]} to return *
              <select
                value={form.targetId ?? ""}
                onChange={(event) => updateForm({ targetId: event.target.value ? Number(event.target.value) : null })}
                disabled={isSubmitting}
                className={fieldClassName}
              >
                <option value="">Select...</option>
                {selectedItem.targets.map((target) => (
                  <option key={target.id} value={target.id}>
                    {target.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {selectedItem ? (
            <p className="text-xs text-darknavy/60">
              Suggested refund:{" "}
              <span className="font-semibold text-darknavy">{formatWorkspaceReturnAmount(selectedItem.suggestedAmount)}</span>
              <span className="block">Final amount is confirmed by INTEGR8 after review.</span>
            </p>
          ) : null}
          <label className="block text-sm font-semibold text-darknavy">
            Reason *
            <select
              value={form.reason}
              onChange={(event) => updateForm({ reason: event.target.value as WorkspaceReturnReason })}
              disabled={isSubmitting}
              className={fieldClassName}
            >
              {WorkspaceReturnReasonOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-darknavy">
            Notes (optional)
            <textarea
              value={form.notes}
              onChange={(event) => updateForm({ notes: event.target.value })}
              disabled={isSubmitting}
              rows={3}
              className={`${fieldClassName} h-auto py-2`}
            />
            <span className={`mt-1 block text-xs font-medium ${notesError ? "text-coralpink" : "text-darknavy/45"}`}>
              {notesError ?? `${form.notes.length}/${WorkspaceReturnRequestNotesMaxLength}`}
            </span>
          </label>
          <Link href={WorkspaceReturnAndRefundPolicyHref} target="_blank" className="text-xs font-semibold text-skyblue hover:underline">
            Read the Return &amp; Refund Policy
          </Link>
        </div>
      }
    />
  );
}
