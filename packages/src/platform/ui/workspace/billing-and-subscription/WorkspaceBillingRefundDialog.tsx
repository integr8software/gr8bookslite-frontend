"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  WorkspaceBillingRefundNotesMaxLength,
  WorkspaceBillingRefundReasonOptions,
} from "@gr8books/frontend/platform/constants/workspace/billing-and-subscription/WorkspaceBillingSubscriptionConstants";
import { formatWorkspaceBillingExactAmount } from "@gr8books/frontend/platform/data/workspace/billing-and-subscription/WorkspaceBillingSubscriptionData";
import type { WorkspaceBillingPaymentRecord } from "@gr8books/frontend/platform/types/workspace/billing-and-subscription/WorkspaceBillingSubscriptionTypes";
import {
  WorkspaceBillingRefundSchema,
  type WorkspaceBillingRefundInput,
} from "@gr8books/frontend/platform/validations/workspace/billing-and-subscription/WorkspaceBillingRefundValidation";
import type { CreateBillingRefundDtoReason } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const fieldClassName =
  "mt-1.5 h-10 w-full rounded-md border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy shadow-sm outline-none transition focus:border-skyblue focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-darknavy/5";

export function WorkspaceBillingRefundDialog({
  isOpen,
  isPending,
  payment,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  isPending: boolean;
  payment: WorkspaceBillingPaymentRecord | null;
  onClose: () => void;
  onSubmit: (input: { amount: number; reason: CreateBillingRefundDtoReason; notes?: string }) => Promise<void>;
}) {
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState<CreateBillingRefundDtoReason>("REQUESTED_BY_CUSTOMER");
  const [notes, setNotes] = useState("");
  const [seenPaymentId, setSeenPaymentId] = useState<string | null>(null);

  // Re-seed the form each time a payment is opened (and clear it on close).
  if ((payment?.id ?? null) !== seenPaymentId) {
    setSeenPaymentId(payment?.id ?? null);
    setAmount(payment ? String(payment.refundableAmount) : "");
    setReason("REQUESTED_BY_CUSTOMER");
    setNotes("");
  }

  const maxAmount = payment?.refundableAmount ?? 0;
  const parsedAmount = amount.trim() === "" ? Number.NaN : Number(amount);
  const result = WorkspaceBillingRefundSchema(maxAmount).safeParse({ amount: parsedAmount, reason, notes: notes || undefined });
  const amountError = !result.success && amount !== "" ? result.error.issues.find((issue) => issue.path[0] === "amount")?.message : undefined;
  const notesError = !result.success ? result.error.issues.find((issue) => issue.path[0] === "notes")?.message : undefined;

  async function handleConfirm() {
    if (!result.success) return;
    const input: WorkspaceBillingRefundInput = result.data;
    try {
      await onSubmit({ amount: input.amount, reason: input.reason, notes: input.notes || undefined });
      onClose();
    } catch (error) {
      // Keep the dialog open so the amount can be corrected.
      toast.error(getApiErrorMessage(error, "Refund failed. Try again."));
    }
  }

  return (
    <AppDialog
      isOpen={isOpen && payment !== null}
      isPending={isPending}
      isConfirmDisabled={!result.success}
      tone="danger"
      title={`Refund ${payment?.paymentReference ?? "payment"}?`}
      description="This sends a refund to the customer through PayMongo. It does not cancel the subscription or remove access."
      confirmLabel={`Refund ₱${result.success ? formatWorkspaceBillingExactAmount(result.data.amount) : "0.00"}`}
      pendingLabel="Refunding..."
      onCancel={onClose}
      onConfirm={handleConfirm}
      content={
        <div className="grid gap-4 text-left">
          <p className="text-xs text-darknavy/60">
            Refundable balance: <span className="font-semibold text-darknavy">₱{formatWorkspaceBillingExactAmount(maxAmount)}</span>
          </p>
          <label className="block text-sm font-semibold text-darknavy">
            Amount (PHP)
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              max={maxAmount}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={isPending}
              aria-invalid={Boolean(amountError)}
              className={fieldClassName}
            />
            {amountError ? <span className="mt-1 block text-xs font-medium text-coralpink">{amountError}</span> : null}
          </label>
          <label className="block text-sm font-semibold text-darknavy">
            Reason
            <select
              value={reason}
              onChange={(event) => setReason(event.target.value as CreateBillingRefundDtoReason)}
              disabled={isPending}
              className={fieldClassName}
            >
              {WorkspaceBillingRefundReasonOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-darknavy">
            Notes (optional)
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              disabled={isPending}
              rows={3}
              className={`${fieldClassName} h-auto py-2`}
            />
            <span className={`mt-1 block text-xs font-medium ${notesError ? "text-coralpink" : "text-darknavy/45"}`}>
              {notesError ?? `${notes.length}/${WorkspaceBillingRefundNotesMaxLength}`}
            </span>
          </label>
        </div>
      }
    />
  );
}
