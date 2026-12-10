"use client";

import Link from "next/link";
import { DisbursementVoucherLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { PcfRfCountSheetUnreleasedChecksEmptyText } from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import type { PcfRfCountSheetCheckItem } from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { getPcfRfCheckOnHandWarning } from "@gr8books/frontend/products/books/data/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetData";

/**
 * Checks of DVs that fund this fund or pay its replenishments, at the count cutoff (decision 2026-11-28).
 * An unreleased check is shown only. A released check that is not yet encashed counts when the counter marks it on hand.
 */
export function PcfRfCountSheetUnreleasedChecksTable({
  checks,
  total,
  error,
  isLoading = false,
  emptyText = PcfRfCountSheetUnreleasedChecksEmptyText,
  currency = "PHP",
  countDate,
  onToggleOnHand,
}: {
  checks: PcfRfCountSheetCheckItem[];
  total: number;
  error?: string | null;
  isLoading?: boolean;
  emptyText?: string;
  currency?: string;
  /** Count date, to flag old released checks. */
  countDate?: string;
  /** Editable sheets mark released checks on hand; without it the column is read-only. */
  onToggleOnHand?: (key: string) => void;
}) {
  return (
    <div className="overflow-x-auto bg-white">
      <table className="w-full min-w-[36rem] table-fixed border-collapse text-sm text-darknavy">
        <caption className="sr-only">Checks of the fund at the count time</caption>
        <thead>
          <tr className="border-b border-skyblue/20 bg-skyblue/14 text-sm font-semibold text-darknavy">
            <th scope="col" className="w-28 px-3 py-2 text-left">Date</th>
            <th scope="col" className="w-32 px-3 py-2 text-left">DV No.</th>
            <th scope="col" className="w-[22%] px-3 py-2 text-left">Bank</th>
            <th scope="col" className="w-28 px-3 py-2 text-left">Check No.</th>
            <th scope="col" className="px-3 py-2 text-left">Payee</th>
            <th scope="col" className="w-32 px-3 py-2 text-right">Amount ({currency})</th>
            <th scope="col" className="w-28 px-3 py-2 text-center">On Hand</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-darknavy/5">
          {error ? (
            <tr>
              <td colSpan={7} role="alert" className="px-3 py-5 text-center text-coralpink">
                {error}
              </td>
            </tr>
          ) : checks.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-3 py-5 text-center text-darknavy/55">
                {isLoading ? "Loading unreleased checks..." : emptyText}
              </td>
            </tr>
          ) : (
            checks.map((check, index) => (
              <tr key={`${check.dvId ?? "manual"}-${check.checkNo}-${index}`} className="hover:bg-skyblue/5">
                <td className="px-3 py-1.5">{formatTransactionDisplayDate(check.checkDate) || "-"}</td>
                <td className="truncate px-3 py-1.5 font-semibold">
                  {check.dvId ? (
                    <Link href={`${DisbursementVoucherLink}/view/${check.dvId}`} className="text-skyblue hover:underline">
                      {check.dvNo}
                    </Link>
                  ) : (
                    (check.dvNo ?? "-")
                  )}
                </td>
                <td className="truncate px-3 py-1.5" title={check.bankName || check.bankPayee || undefined}>{check.bankName || check.bankPayee || "-"}</td>
                <td className="truncate px-3 py-1.5 tabular-nums">{check.checkNo}</td>
                <td className="truncate px-3 py-1.5" title={check.payee || undefined}>{check.payee || "-"}</td>
                <td className="px-3 py-1.5 text-right tabular-nums">{formatAmount(check.amount)}</td>
                <td className="px-3 py-1.5 text-center">
                  {check.status !== "RELEASED" ? (
                    <span className="text-xs text-darknavy/55">Unreleased</span>
                  ) : onToggleOnHand && check.key ? (
                    <span className="inline-grid justify-items-center gap-0.5">
                      <label className="inline-flex items-center gap-1.5 text-xs">
                        <input type="checkbox" checked={check.isOnHand} onChange={() => onToggleOnHand(check.key!)} aria-label={`Check ${check.checkNo} is on hand`} />
                        Released
                      </label>
                      {getPcfRfCheckOnHandWarning(check, countDate) ? (
                        <span role="note" className="text-[11px] leading-tight text-coralpink" title={getPcfRfCheckOnHandWarning(check, countDate) ?? undefined}>
                          {getPcfRfCheckOnHandWarning(check, countDate)}
                        </span>
                      ) : null}
                    </span>
                  ) : (
                    <span className="text-xs">{check.isOnHand ? "On hand" : "Released"}</span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr className="border-t border-darknavy/15 font-bold">
            <td colSpan={5} className="px-3 py-2 text-right">
              Total Unreleased Checks (not counted)
            </td>
            <td className="px-3 py-2 text-right tabular-nums">
              {currency} {formatAmount(total)}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
