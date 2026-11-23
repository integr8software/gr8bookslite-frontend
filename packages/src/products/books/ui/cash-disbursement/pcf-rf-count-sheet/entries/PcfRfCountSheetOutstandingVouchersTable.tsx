"use client";

import Link from "next/link";
import { PcfRfCountSheetVoucherLabels } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { PettyCashVoucherLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { RevolvingFundLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import type {
  PcfRfCountSheetFundType,
  PcfRfCountSheetVoucherItem,
} from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

/** Read-only outstanding PCVs (petty cash) or RFs (revolving fund) with links to the source vouchers. */
export function PcfRfCountSheetOutstandingVouchersTable({
  fundType,
  vouchers,
  total,
  error,
  isLoading = false,
  currency = "PHP",
}: {
  fundType: PcfRfCountSheetFundType;
  vouchers: PcfRfCountSheetVoucherItem[];
  total: number;
  error?: string | null;
  isLoading?: boolean;
  currency?: string;
}) {
  const labels = PcfRfCountSheetVoucherLabels[fundType];
  const sourceHref = (voucher: PcfRfCountSheetVoucherItem) =>
    voucher.sourceId ? `${voucher.sourceModule === "RF" ? RevolvingFundLink : PettyCashVoucherLink}/view/${voucher.sourceId}` : null;

  return (
    <div className="overflow-x-auto bg-white">
      <table className="w-full min-w-[36rem] table-fixed border-collapse text-sm text-darknavy">
        <caption className="sr-only">{labels.section}</caption>
        <thead>
          <tr className="border-b border-darknavy/15 text-xs font-semibold uppercase tracking-wide text-darknavy/70">
            <th scope="col" className="w-32 px-3 py-2 text-left">{labels.number}</th>
            <th scope="col" className="w-28 px-3 py-2 text-left">Date</th>
            <th scope="col" className="w-[28%] px-3 py-2 text-left">Payee</th>
            <th scope="col" className="px-3 py-2 text-left">Particulars</th>
            <th scope="col" className="w-32 px-3 py-2 text-right">Amount ({currency})</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-darknavy/5">
          {error ? (
            <tr>
              <td colSpan={5} role="alert" className="px-3 py-5 text-center text-coralpink">
                {error}
              </td>
            </tr>
          ) : vouchers.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-3 py-5 text-center text-darknavy/55">
                {isLoading ? "Loading outstanding vouchers..." : labels.empty}
              </td>
            </tr>
          ) : (
            vouchers.map((voucher, index) => {
              const href = sourceHref(voucher);
              return (
                <tr key={`${voucher.sourceModule}-${voucher.sourceId ?? voucher.voucherNo}-${index}`} className="hover:bg-skyblue/5">
                  <td className="truncate px-3 py-1.5 font-semibold">
                    {href ? (
                      <Link href={href} className="text-skyblue hover:underline">
                        {voucher.voucherNo}
                      </Link>
                    ) : (
                      voucher.voucherNo
                    )}
                  </td>
                  <td className="px-3 py-1.5">{formatTransactionDisplayDate(voucher.date) || "-"}</td>
                  <td className="truncate px-3 py-1.5" title={voucher.payee || undefined}>{voucher.payee || "-"}</td>
                  <td className="truncate px-3 py-1.5" title={voucher.particulars || undefined}>{voucher.particulars || "-"}</td>
                  <td className="px-3 py-1.5 text-right font-medium tabular-nums">{formatAmount(voucher.amount)}</td>
                </tr>
              );
            })
          )}
        </tbody>
        <tfoot>
          <tr className="border-t border-darknavy/15 font-bold">
            <td colSpan={4} className="px-3 py-2 text-right">
              {labels.total}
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
