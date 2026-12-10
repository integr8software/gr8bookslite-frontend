"use client";

import { useEffect, useState } from "react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import type { CashAdvanceDuplicateReleaseConflict } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceReleaseGuardData";
import { validateCashAdvanceReleaseReason } from "@gr8books/frontend/products/books/validations/cash-disbursements/cash-advance/CashAdvanceReleaseConfirmationValidation";

/**
 * Shown when a CV/DV would release funds for a Cash Advance that already has another active release.
 * The user must confirm it is an intentional installment and give a reason (audited on the Cash Advance).
 */
export function CashAdvanceDuplicateReleaseDialog({
  conflict,
  onCancel,
  onConfirm,
}: {
  conflict: CashAdvanceDuplicateReleaseConflict | null;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (conflict) {
      setReason("");
      setTouched(false);
    }
  }, [conflict]);
  const reasonError = validateCashAdvanceReleaseReason(reason);
  const isLikelyDuplicate = conflict?.cashAdvances.some((advance) => advance.likelyDuplicate) ?? false;

  return (
    <AppDialog
      isOpen={Boolean(conflict)}
      tone="warning"
      maxWidthClassName="max-w-2xl"
      title={isLikelyDuplicate ? "Possible duplicate fund release" : "Additional fund release"}
      description="This Cash Advance already has a fund release. Confirm only if this is an intentional installment release."
      confirmLabel="Confirm installment release"
      cancelLabel="Cancel"
      closeOnBackdrop={false}
      isConfirmDisabled={Boolean(reasonError)}
      onCancel={onCancel}
      onConfirm={() => {
        setTouched(true);
        if (!reasonError) onConfirm(reason);
      }}
      content={
        <div className="grid gap-3 text-sm text-darknavy">
          {conflict?.cashAdvances.map((advance) => (
            <div key={advance.cashAdvanceId || advance.transactionNo} className="rounded border border-darknavy/15 p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">Cash Advance {advance.transactionNo}</span>
                <span>This release: {formatAmount(advance.requestedAmount)}</span>
              </div>
              {advance.likelyDuplicate && (
                <p className="mb-2 rounded bg-coralpink/15 px-2 py-1 text-xs font-medium">
                  Likely duplicate: an existing release has the same amount and is unposted or was prepared today.
                </p>
              )}
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-darknavy/60">
                    <th className="py-1 pr-2 font-medium">Existing release</th>
                    <th className="py-1 pr-2 font-medium">Status</th>
                    <th className="py-1 pr-2 font-medium">Date</th>
                    <th className="py-1 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {advance.existing.map((release) => (
                    <tr key={release.key} className="border-t border-darknavy/10">
                      <td className="py-1 pr-2">{release.type === "CV" ? "Cash Voucher" : "Disbursement Voucher"} {release.transactionNo}</td>
                      <td className="py-1 pr-2">{release.status.replaceAll("_", " ")}</td>
                      <td className="py-1 pr-2">{release.documentDate}</td>
                      <td className="py-1 text-right tabular-nums">{formatAmount(release.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
          <label className="grid gap-1">
            <span>
              Reason for this installment release<span className="ml-1 text-coralpink" aria-hidden="true">*</span>
            </span>
            <textarea
              className="min-h-20 rounded border border-darknavy/20 px-3 py-2"
              maxLength={500}
              value={reason}
              onBlur={() => setTouched(true)}
              onChange={(event) => setReason(event.target.value)}
              placeholder="e.g. Second tranche for hotel booking after site visit approval"
            />
          </label>
          {touched && reasonError && <p className="text-xs text-coralpink">{reasonError}</p>}
        </div>
      }
    />
  );
}
