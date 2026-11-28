"use client";

import { getDisbursementVoucherCheckDialogCopy } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseData";
import type { DisbursementVoucherCheckReleaseFormValues } from "@gr8books/frontend/products/books/validations/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseValidation";
import { TransactionField, TransactionFieldClassName } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";

type Props = {
  form: DisbursementVoucherCheckReleaseFormValues;
  isSaving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  onChange: <K extends keyof DisbursementVoucherCheckReleaseFormValues>(field: K, value: DisbursementVoucherCheckReleaseFormValues[K]) => void;
};

/** Release, correct, clear, undo or cancel one Disbursement Voucher check. */
export function DisbursementVoucherCheckStatusDialog({ form, isSaving, onCancel, onConfirm, onChange }: Props) {
  const copy = getDisbursementVoucherCheckDialogCopy(form.action, form.checkNo);
  const needsRelease = form.action === "release" || form.action === "edit";
  const needsReason = form.action === "edit" || form.action === "undo" || form.action === "cancel";

  return (
    <AppDialog
      isOpen
      title={copy.title}
      description={copy.description}
      tone={form.action === "undo" || form.action === "cancel" ? "warning" : "default"}
      confirmLabel={copy.confirmLabel}
      isPending={isSaving}
      maxWidthClassName="max-w-lg"
      onCancel={onCancel}
      onConfirm={onConfirm}
      content={
        <div className="grid gap-3 text-left">
          {needsRelease ? (
            <>
              <TransactionField compact controlId="check-release-date" label="Release Date & Time" isRequired>
                <input
                  id="check-release-date"
                  type="datetime-local"
                  className={TransactionFieldClassName}
                  value={form.releasedAt}
                  onChange={(event) => onChange("releasedAt", event.target.value)}
                />
              </TransactionField>
              <TransactionField compact controlId="check-released-to" label="Released To" isRequired>
                <input
                  id="check-released-to"
                  className={TransactionFieldClassName}
                  value={form.releasedTo}
                  maxLength={255}
                  onChange={(event) => onChange("releasedTo", event.target.value)}
                />
              </TransactionField>
            </>
          ) : null}
          {form.action === "clear" ? (
            <TransactionField compact controlId="check-cleared-date" label="Cleared Date & Time" isRequired>
              <input
                id="check-cleared-date"
                type="datetime-local"
                className={TransactionFieldClassName}
                value={form.clearedAt}
                min={form.recordedReleasedAt ?? undefined}
                onChange={(event) => onChange("clearedAt", event.target.value)}
              />
            </TransactionField>
          ) : null}
          <TransactionField compact controlId="check-release-remarks" label="Remarks">
            <input
              id="check-release-remarks"
              className={TransactionFieldClassName}
              value={form.remarks}
              maxLength={500}
              onChange={(event) => onChange("remarks", event.target.value)}
            />
          </TransactionField>
          {needsReason ? (
            <TransactionField compact controlId="check-release-correction" label={form.action === "cancel" ? "Cancellation Reason" : "Correction Reason"} isRequired>
              <textarea
                id="check-release-correction"
                className={`${TransactionFieldClassName} min-h-20`}
                value={form.correctionReason}
                maxLength={500}
                onChange={(event) => onChange("correctionReason", event.target.value)}
              />
            </TransactionField>
          ) : null}
        </div>
      }
    />
  );
}
