"use client";

import Link from "next/link";
import { DisbursementVoucherLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { PcfRfCountSheetUnreleasedChecksEmptyText } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import type { PcfRfCountSheetCheckItem } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

/** Read-only unreleased checks in the required column order: Date, DV No., Bank, Check No., Payee, Amt. */
export function PcfRfCountSheetUnreleasedChecksTable({
  checks,
  total,
  error,
  isLoading = false,
  emptyText = PcfRfCountSheetUnreleasedChecksEmptyText,
  currency = "PHP",
}: {
  checks: PcfRfCountSheetCheckItem[];
  total: number;
  error?: string | null;
  isLoading?: boolean;
  emptyText?: string;
  currency?: string;
}) {
  return (
    <div className="overflow-x-auto bg-white">
      <table className="w-full min-w-[36rem] table-fixed border-collapse text-sm text-darknavy">
        <caption className="sr-only">Unreleased checks of the custodian</caption>
        <thead>
          <tr className="border-b border-darknavy/15 text-xs font-semibold uppercase tracking-wide text-darknavy/70">
            <th scope="col" className="w-28 px-3 py-2 text-left">Date</th>
            <th scope="col" className="w-32 px-3 py-2 text-left">DV No.</th>
            <th scope="col" className="w-[22%] px-3 py-2 text-left">Bank</th>
            <th scope="col" className="w-28 px-3 py-2 text-left">Check No.</th>
            <th scope="col" className="px-3 py-2 text-left">Payee</th>
            <th scope="col" className="w-32 px-3 py-2 text-right">Amount ({currency})</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-darknavy/5">
          {error ? (
            <tr>
              <td colSpan={6} role="alert" className="px-3 py-5 text-center text-coralpink">
                {error}
              </td>
            </tr>
          ) : checks.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-3 py-5 text-center text-darknavy/55">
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
                <td className="px-3 py-1.5 text-right font-medium tabular-nums">{formatAmount(check.amount)}</td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr className="border-t border-darknavy/15 font-bold">
            <td colSpan={5} className="px-3 py-2 text-right">
              Total Unreleased Checks
            </td>
            <td className="px-3 py-2 text-right tabular-nums">
              {currency} {formatAmount(total)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
