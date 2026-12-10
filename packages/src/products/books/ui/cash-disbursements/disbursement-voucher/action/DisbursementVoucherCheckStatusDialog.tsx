"use client";

import { Ban, CheckCheck, HandCoins, Pencil, Undo2 } from "lucide-react";
import { getCashVoucherCashDialogCopy } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCashReleaseData";
import {
  getDisbursementVoucherCheckDialogCopy,
  type DisbursementVoucherCheckAction,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCheckReleaseData";
import {
  nowInManila,
  type DisbursementVoucherCheckReleaseFormValues,
} from "@gr8books/frontend/products/books/validations/cash-disbursements/disbursement-voucher/DisbursementVoucherCheckReleaseValidation";
import { TransactionField, TransactionFieldClassName } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";

export const DisbursementVoucherCheckActionIcons: Record<DisbursementVoucherCheckAction, typeof HandCoins> = {
  release: HandCoins,
  edit: Pencil,
  clear: CheckCheck,
  undo: Undo2,
  cancel: Ban,
};

/** Tinted circle tone per action (classes from `app/globals.css`). */
const DisbursementVoucherCheckIconTones: Record<DisbursementVoucherCheckAction, string> = {
  release: "approve",
  edit: "update",
  clear: "success",
  undo: "undo",
  cancel: "cancel",
};

type Props = {
  form: DisbursementVoucherCheckReleaseFormValues;
  isSaving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  onChange: <K extends keyof DisbursementVoucherCheckReleaseFormValues>(field: K, value: DisbursementVoucherCheckReleaseFormValues[K]) => void;
  /** Set for the cash of a Cash Voucher (decision 2026-12-02): cash copy and the voucher number instead of the check number. */
  cashVoucherNo?: string;
};

/**
 * Release, correct, clear, undo or cancel one Disbursement Voucher check, or release, correct or undo the cash of a Cash Voucher.
 * Layout (decision 2026-11-30): title, check number, action icon, message, then the inputs.
 */
export function DisbursementVoucherCheckStatusDialog({ form, isSaving, onCancel, onConfirm, onChange, cashVoucherNo }: Props) {
  const copy = cashVoucherNo ? getCashVoucherCashDialogCopy(form.action) : getDisbursementVoucherCheckDialogCopy(form.action);
  const Icon = DisbursementVoucherCheckActionIcons[form.action];
  const needsRelease = form.action === "release" || form.action === "edit";
  const needsReason = form.action === "edit" || form.action === "undo" || form.action === "cancel";

  return (
    <AppDialog
      isOpen
      iconTone={false}
      title={<span className="text-lg font-bold">{copy.title}</span>}
      description={<span className="font-semibold text-darknavy/70">{cashVoucherNo ? `Cash Voucher ${cashVoucherNo}` : `Check No. ${form.checkNo}`}</span>}
      tone={form.action === "undo" || form.action === "cancel" ? "warning" : "default"}
      confirmLabel={copy.confirmLabel}
      confirmIcon={<Icon />}
      isPending={isSaving}
      maxWidthClassName="max-w-lg"
      onCancel={onCancel}
      onConfirm={onConfirm}
      content={
        <div className="grid gap-4">
          <div className="grid justify-items-center gap-3 text-center">
            <span className={`app-dialog-status-icon app-dialog-status-icon--${DisbursementVoucherCheckIconTones[form.action]} !mb-0`} data-animated="true" aria-hidden="true">
              <Icon className="app-dialog-status-icon-symbol" strokeWidth={2.2} />
            </span>
            <p className="text-sm leading-6 text-darknavy/62">{copy.description}</p>
          </div>
          {/* Keep labels above their controls even at desktop breakpoints. */}
          <div className="grid gap-3 text-left [&>[data-transaction-field]]:grid-cols-1 [&>[data-transaction-field]>:is(label,span)]:pt-0">
            {needsRelease ? (
              <>
                <TransactionField compact controlId="check-release-date" label="Release Date & Time" isRequired>
                  <input
                    id="check-release-date"
                    type="datetime-local"
                    className={TransactionFieldClassName}
                    value={form.releasedAt}
                    max={nowInManila()}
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
                  max={nowInManila()}
                  onChange={(event) => onChange("clearedAt", event.target.value)}
                />
              </TransactionField>
            ) : null}
            <TransactionField compact controlId="check-release-remarks" label="Remarks">
              <AppLimitedTextarea
                id="check-release-remarks"
                className="min-h-20"
                value={form.remarks}
                maxLength={500}
                showCounter
                placeholder="Enter remarks (optional)..."
                onChange={(event) => onChange("remarks", event.target.value)}
              />
            </TransactionField>
            {needsReason ? (
              <TransactionField compact controlId="check-release-correction" label={form.action === "cancel" ? "Cancellation Reason" : "Correction Reason"} isRequired>
                <AppLimitedTextarea
                  id="check-release-correction"
                  className="min-h-20"
                  value={form.correctionReason}
                  maxLength={500}
                  showCounter
                  placeholder="Enter the reason..."
                  onChange={(event) => onChange("correctionReason", event.target.value)}
                />
              </TransactionField>
            ) : null}
          </div>
        </div>
      }
    />
  );
}
