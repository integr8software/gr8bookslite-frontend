"use client";

import { Ban, CheckCheck, HandCoins, Pencil, Undo2 } from "lucide-react";
import {
  DisbursementVoucherCheckActionLabels,
  getDisbursementVoucherCheckActionAriaLabel,
  DisbursementVoucherCheckStatusBadgeClassNames,
  DisbursementVoucherCheckStatusLabels,
  getDisbursementVoucherCheckActions,
  type DisbursementVoucherCheckAction,
} from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseData";
import type { useDisbursementVoucherCheckRelease } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherCheckRelease";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { DisbursementVoucherCheckStatusDialog } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherCheckStatusDialog";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate, formatTransactionDisplayDateTime } from "@gr8books/frontend/shared/utils/date.util";

type CheckReleaseState = ReturnType<typeof useDisbursementVoucherCheckRelease>;

const actionButton =
  "inline-flex items-center gap-1 rounded-md border border-skyblue/30 bg-white px-2.5 py-1 text-xs font-semibold text-skyblue hover:bg-skyblue/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/30";
const ActionIcons: Record<DisbursementVoucherCheckAction, typeof HandCoins> = { release: HandCoins, edit: Pencil, clear: CheckCheck, undo: Undo2, cancel: Ban };

/**
 * Status of each check on the DV: Unreleased, Released, Cleared or Cancelled. Releasing records the hand-over only; it creates
 * no journal entry. A Cash Advance released or reimbursed by this DV moves forward only when every check is released.
 * Correcting or undoing a release and cancelling a check need a reason, and every change is in the audit trail.
 */
export function DisbursementVoucherCheckReleasePanel({ number, state }: { number: number; state: CheckReleaseState }) {
  return (
    <TransactionSection number={number} title="Check Release" collapsible flush>
      <div className="overflow-x-auto bg-white">
        <table className="w-full min-w-[52rem] border-collapse text-sm text-darknavy">
          <caption className="sr-only">Checks on this Disbursement Voucher and their status</caption>
          <thead>
            <tr className="border-b border-darknavy/20 bg-darknavy/10 font-semibold">
              <th scope="col" className="px-3 py-2 text-left">Check No.</th>
              <th scope="col" className="px-3 py-2 text-left">Check Date</th>
              <th scope="col" className="px-3 py-2 text-left">Bank</th>
              <th scope="col" className="px-3 py-2 text-left">Payee</th>
              <th scope="col" className="px-3 py-2 text-right">Amount</th>
              <th scope="col" className="px-3 py-2 text-left">Status</th>
              <th scope="col" className="px-3 py-2 text-left">Details</th>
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
                const status = check.releaseStatus;
                const actions = getDisbursementVoucherCheckActions(status, check.allowedStatuses);
                return (
                  <tr key={check.checkNo}>
                    <td className="px-3 py-2 font-semibold tabular-nums">{check.checkNo}</td>
                    <td className="px-3 py-2">{formatTransactionDisplayDate(check.checkDate) || "-"}</td>
                    <td className="px-3 py-2">{check.bankName || "-"}</td>
                    <td className="px-3 py-2">{check.payee || "-"}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatAmount(check.amount)}</td>
                    <td className="px-3 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${DisbursementVoucherCheckStatusBadgeClassNames[status]}`}>
                        {DisbursementVoucherCheckStatusLabels[status]}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs text-darknavy/75">
                      {check.releasedAt ? (
                        <div>
                          Released {formatTransactionDisplayDateTime(check.releasedAt, { hour12: true })} · to {check.releasedTo}
                          {check.releasedBy ? ` · by ${check.releasedBy}` : ""}
                        </div>
                      ) : null}
                      {check.clearedAt ? <div>Cleared {formatTransactionDisplayDateTime(check.clearedAt, { hour12: true })}{check.clearedBy ? ` · by ${check.clearedBy}` : ""}</div> : null}
                      {check.remarks ? <div>{check.remarks}</div> : null}
                      {(status === "UNRELEASED" || status === "CANCELLED") && check.lastCorrectionReason ? (
                        <div>{status === "CANCELLED" ? "Cancelled" : "Release undone"}: {check.lastCorrectionReason}</div>
                      ) : null}
                      {!check.releasedAt && !check.clearedAt && !check.remarks && !check.lastCorrectionReason ? "-" : null}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {!state.canRelease ? (
                          <span className="text-xs text-darknavy/50">Post the DV to release</span>
                        ) : actions.length === 0 ? (
                          <span className="text-xs text-darknavy/50">Final</span>
                        ) : (
                          actions.map((action) => {
                            const Icon = ActionIcons[action];
                            return (
                              <button
                                key={action}
                                type="button"
                                className={actionButton}
                                onClick={() => state.open(check, action)}
                                aria-label={getDisbursementVoucherCheckActionAriaLabel(action, check.checkNo)}
                              >
                                <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {DisbursementVoucherCheckActionLabels[action]}
                              </button>
                            );
                          })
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

      {state.form ? (
        <DisbursementVoucherCheckStatusDialog form={state.form} isSaving={state.isSaving} onCancel={state.close} onConfirm={state.submit} onChange={state.update} />
      ) : null}
    </TransactionSection>
  );
}
