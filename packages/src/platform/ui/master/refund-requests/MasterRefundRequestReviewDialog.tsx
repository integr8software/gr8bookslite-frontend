"use client";

import {
  MasterRefundRequestNotesMaxLength,
} from "@gr8books/frontend/platform/constants/master/refund-requests/MasterRefundRequestConstants";
import { WorkspaceReturnReasonOptions } from "@gr8books/frontend/platform/constants/workspace/return-and-refund/WorkspaceReturnAndRefundConstants";
import { formatWorkspaceReturnAmount } from "@gr8books/frontend/platform/data/workspace/return-and-refund/WorkspaceReturnAndRefundData";
import type { useMasterRefundRequestListPage } from "@gr8books/frontend/platform/hooks/master/refund-requests/useMasterRefundRequestListPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

const fieldClassName =
  "mt-1.5 h-10 w-full rounded-md border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy shadow-sm outline-none transition focus:border-skyblue focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-darknavy/5";

type MasterRefundRequestReviewDialogProps = Pick<
  ReturnType<typeof useMasterRefundRequestListPage>,
  "amountError" | "closeReview" | "form" | "isSubmitting" | "isValid" | "notesError" | "reviewTarget" | "submitReview" | "updateForm"
>;

export function MasterRefundRequestReviewDialog({
  amountError,
  closeReview,
  form,
  isSubmitting,
  isValid,
  notesError,
  reviewTarget,
  submitReview,
  updateForm,
}: MasterRefundRequestReviewDialogProps) {
  const isApprove = form?.decision === "approve";
  const reason = WorkspaceReturnReasonOptions.find((option) => option.value === reviewTarget?.reason);
  const amount = Number(form?.amount);

  return (
    <AppDialog
      isOpen={reviewTarget !== null && form !== null}
      isPending={isSubmitting}
      isConfirmDisabled={!isValid}
      tone={isApprove ? "question" : "danger"}
      title={isApprove ? "Approve refund request?" : "Reject refund request?"}
      description={
        isApprove
          ? "This sends the refund to the customer through PayMongo and removes the returned item from the company."
          : "The company is told the request was declined. Nothing is refunded or removed."
      }
      confirmLabel={isApprove ? `Refund ${formatWorkspaceReturnAmount(isValid && Number.isFinite(amount) ? amount : 0)}` : "Reject request"}
      pendingLabel={isApprove ? "Refunding..." : "Rejecting..."}
      onCancel={closeReview}
      onConfirm={submitReview}
      content={
        reviewTarget && form ? (
          <div className="grid gap-4 text-left">
            <dl className="grid gap-1 text-xs text-darknavy/60">
              <div>
                <dt className="inline">Company: </dt>
                <dd className="inline font-semibold text-darknavy">{reviewTarget.companyName}</dd>
              </div>
              <div>
                <dt className="inline">Item: </dt>
                <dd className="inline font-semibold text-darknavy">{reviewTarget.targetLabel}</dd>
              </div>
              <div>
                <dt className="inline">Invoice: </dt>
                <dd className="inline font-semibold text-darknavy">{reviewTarget.invoiceNo}</dd>
              </div>
              <div>
                <dt className="inline">Reason: </dt>
                <dd className="inline font-semibold text-darknavy">{reason?.label ?? reviewTarget.reason}</dd>
              </div>
              {reviewTarget.notes ? (
                <div>
                  <dt className="inline">Customer notes: </dt>
                  <dd className="inline font-semibold text-darknavy">{reviewTarget.notes}</dd>
                </div>
              ) : null}
              <div>
                <dt className="inline">Suggested refund: </dt>
                <dd className="inline font-semibold text-darknavy">{formatWorkspaceReturnAmount(reviewTarget.suggestedAmount)}</dd>
              </div>
            </dl>
            {isApprove ? (
              <label className="block text-sm font-semibold text-darknavy">
                Refund amount (PHP) *
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0.01"
                  value={form.amount}
                  onChange={(event) => updateForm({ amount: event.target.value })}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(amountError)}
                  className={fieldClassName}
                />
                {amountError ? <span className="mt-1 block text-xs font-medium text-coralpink">{amountError}</span> : null}
              </label>
            ) : null}
            <label className="block text-sm font-semibold text-darknavy">
              {isApprove ? "Review notes (optional)" : "Review notes *"}
              <textarea
                value={form.notes}
                onChange={(event) => updateForm({ notes: event.target.value })}
                disabled={isSubmitting}
                rows={3}
                className={`${fieldClassName} h-auto py-2`}
              />
              <span className={`mt-1 block text-xs font-medium ${notesError && form.notes ? "text-coralpink" : "text-darknavy/45"}`}>
                {(form.notes && notesError) || `${form.notes.length}/${MasterRefundRequestNotesMaxLength}`}
              </span>
            </label>
          </div>
        ) : null
      }
    />
  );
}
