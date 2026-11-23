"use client";

import { HandCoins, Pencil, Undo2 } from "lucide-react";
import type { useDisbursementVoucherCheckRelease } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherCheckRelease";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionField, TransactionFieldClassName } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

type CheckReleaseState = ReturnType<typeof useDisbursementVoucherCheckRelease>;

const actionButton =
  "inline-flex items-center gap-1 rounded-md border border-skyblue/30 bg-white px-2.5 py-1 text-xs font-semibold text-skyblue hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/30";

/**
 * Released/Unreleased status of each check on the DV. Releasing records the hand-over only; it creates no journal entry.
 * Changing or undoing a release is an authorized correction with a required reason, and every change is in the audit trail.
 */
export function DisbursementVoucherCheckReleasePanel({ number, state }: { number: number; state: CheckReleaseState }) {
  const form = state.form;
  const dialogTitle = form?.action === "undo" ? `Undo release of check ${form.checkNo}?` : form?.action === "edit" ? `Correct release of check ${form.checkNo}` : `Release check ${form?.checkNo ?? ""}`;

  return (
    <TransactionSection number={number} title="Check Release" collapsible flush>
      <div className="overflow-x-auto bg-white">
        <table className="w-full min-w-[52rem] border-collapse text-sm text-darknavy">
          <caption className="sr-only">Checks on this Disbursement Voucher and their release status</caption>
          <thead>
            <tr className="border-b border-darknavy/20 bg-darknavy/10 font-semibold">
              <th scope="col" className="px-3 py-2 text-left">Check No.</th>
              <th scope="col" className="px-3 py-2 text-left">Check Date</th>
              <th scope="col" className="px-3 py-2 text-left">Bank</th>
              <th scope="col" className="px-3 py-2 text-left">Payee</th>
              <th scope="col" className="px-3 py-2 text-right">Amount</th>
              <th scope="col" className="px-3 py-2 text-left">Status</th>
              <th scope="col" className="px-3 py-2 text-left">Release Details</th>
              <th scope="col" className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-darknavy/5">
            {state.error ? (
              <tr>
                <td colSpan={8} role="alert" className="px-3 py-4 text-center text-coralpink">{state.error}</td>
              </tr>
            ) : (
              state.checks.map((check) => {
                const isReleased = check.releaseStatus === "RELEASED";
                return (
                  <tr key={check.checkNo}>
                    <td className="px-3 py-2 font-semibold tabular-nums">{check.checkNo}</td>
                    <td className="px-3 py-2">{formatTransactionDisplayDate(check.checkDate) || "-"}</td>
                    <td className="px-3 py-2">{check.bankName || "-"}</td>
                    <td className="px-3 py-2">{check.payee || "-"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatAmount(check.amount)}</td>
                    <td className="px-3 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${isReleased ? "bg-skyblue/10 text-skyblue" : "bg-citron/20 text-darknavy"}`}>
                        {isReleased ? "Released" : "Unreleased"}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs text-darknavy/75">
                      {isReleased ? (
                        <>
                          {formatTransactionDisplayDate(check.releasedAt)} · to {check.releasedTo}
                          {check.releasedBy ? ` · by ${check.releasedBy}` : ""}
                          {check.remarks ? <div>{check.remarks}</div> : null}
                        </>
                      ) : check.lastCorrectionReason ? (
                        <>Release undone: {check.lastCorrectionReason}</>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-1.5">
                        {!state.canRelease ? (
                          <span className="text-xs text-darknavy/50">Post the DV to release</span>
                        ) : isReleased ? (
                          <>
                            <button type="button" className={actionButton} onClick={() => state.open(check, "edit")} aria-label={`Correct release of check ${check.checkNo}`}>
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Correct
                            </button>
                            <button type="button" className={actionButton} onClick={() => state.open(check, "undo")} aria-label={`Undo release of check ${check.checkNo}`}>
                              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" /> Undo
                            </button>
                          </>
                        ) : (
                          <button type="button" className={actionButton} onClick={() => state.open(check, "release")}>
                            <HandCoins className="h-3.5 w-3.5" aria-hidden="true" /> Release Check
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {form ? (
        <AppDialog
          isOpen
          title={dialogTitle}
          description={
            form.action === "release"
              ? "Record who received the check. No journal entry is created."
              : "This changes a recorded release. The reason is kept in the Disbursement Voucher audit trail."
          }
          tone={form.action === "undo" ? "warning" : "default"}
          confirmLabel={form.action === "undo" ? "Undo Release" : form.action === "edit" ? "Save Correction" : "Release Check"}
          isPending={state.isSaving}
          maxWidthClassName="max-w-lg"
          onCancel={state.close}
          onConfirm={state.submit}
          content={
            <div className="grid gap-3 text-left">
              {form.action !== "undo" ? (
                <>
                  <TransactionField compact controlId="check-release-date" label="Release Date" isRequired>
                    <input
                      id="check-release-date"
                      type="date"
                      className={TransactionFieldClassName}
                      value={form.releasedAt}
                      onChange={(event) => state.update("releasedAt", event.target.value)}
                    />
                  </TransactionField>
                  <TransactionField compact controlId="check-released-to" label="Released To" isRequired>
                    <input
                      id="check-released-to"
                      className={TransactionFieldClassName}
                      value={form.releasedTo}
                      maxLength={255}
                      onChange={(event) => state.update("releasedTo", event.target.value)}
                    />
                  </TransactionField>
                  <TransactionField compact controlId="check-release-remarks" label="Remarks">
                    <input
                      id="check-release-remarks"
                      className={TransactionFieldClassName}
                      value={form.remarks}
                      maxLength={500}
                      onChange={(event) => state.update("remarks", event.target.value)}
                    />
                  </TransactionField>
                </>
              ) : null}
              {form.action !== "release" ? (
                <TransactionField compact controlId="check-release-correction" label="Correction Reason" isRequired>
                  <textarea
                    id="check-release-correction"
                    className={`${TransactionFieldClassName} min-h-20`}
                    value={form.correctionReason}
                    maxLength={500}
                    onChange={(event) => state.update("correctionReason", event.target.value)}
                  />
                </TransactionField>
              ) : null}
            </div>
          }
        />
      ) : null}
    </TransactionSection>
  );
}
