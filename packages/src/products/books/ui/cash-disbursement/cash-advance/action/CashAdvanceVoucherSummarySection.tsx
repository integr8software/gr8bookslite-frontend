"use client";

import Link from "next/link";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { useCashAdvanceVoucherSummary } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceVoucherSummary";
import type { CashAdvanceProcessState, CashAdvanceVoucherSummaryContext } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceVoucherSummaryTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

export function CashAdvanceVoucherSummarySection({ tracker, ...context }: CashAdvanceVoucherSummaryContext & { tracker: CashAdvanceProcessState }) {
  const { record, model } = useCashAdvanceVoucherSummary(tracker, context);
  const source = tracker.source;
  if (!source) return null;
  const summary = tracker.summary.data;
  const title = source.role === "REIMBURSEMENT" ? "Employee Reimbursement Summary" : "Cash Advance Release Summary";
  const information = [
    ["CA No.", summary?.transactionNo || source.no || "Unavailable"],
    ["Employee", record.data?.partyName || "Unavailable"],
    ["CA Type", record.data?.cashAdvanceTypeName || "Unavailable"],
    ["CA Date", formatTransactionDisplayDate(record.data?.documentDate || summary?.documentDate)],
    ["Purpose", record.data?.particulars || "—"],
    ["Status", summary?.displayStatus || "Unavailable"],
  ];
  const money = (amount: number | null) => amount == null ? "Unavailable" : formatAmount(amount);
  return <TransactionSection number={3} title={title} collapsible flush className={source.role === "REIMBURSEMENT" ? "border-citron [&>header]:bg-citron/20" : "border-skyblue/40 [&>header]:bg-skyblue/10"} actions={<Link href={`${getCashAdvanceViewLink(source.id)}#ca-accounting-entries`} className="text-xs font-semibold text-skyblue underline">View CA Ledger</Link>}>
    {!model || !summary ? <div className="p-4">
      {tracker.summary.isError ? <p role="alert">Could not load Cash Advance summary. <button type="button" className="underline" onClick={() => void tracker.summary.refetch()}>Retry</button></p>
        : <p role="status">Loading Cash Advance summary…</p>}
    </div> : <div className="space-y-3 bg-offwhite/30 p-3 text-sm text-darknavy sm:p-4">
      {tracker.summary.isError ? <p role="alert">Could not refresh balances. Showing the last loaded values. <button type="button" className="underline" onClick={() => void tracker.summary.refetch()}>Retry</button></p> : null}
      {model.warnings.map((warning) => <p role="alert" key={warning} className="rounded border border-citron bg-citron/15 p-2">{warning}</p>)}
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,4fr)_minmax(0,5fr)]">
        <div className="min-w-0">
          {record.isError ? <p role="alert">Could not load employee and CA details. <button type="button" className="underline" onClick={() => void record.refetch()}>Retry</button></p> : record.isPending ? <p role="status">Loading employee and CA details…</p> : null}
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
            {information.map(([label, value]) => <div key={label} className="col-span-2 grid grid-cols-subgrid border-b border-darknavy/10 py-1.5"><dt>{label}:</dt><dd className="min-w-0 whitespace-pre-wrap break-words font-semibold">{value}</dd></div>)}
          </dl>
        </div>
        <div className="min-w-0 tabular-nums xl:border-x xl:border-darknavy/15 xl:px-4">
          <dl>
          {model.rows.map((row) => <div key={row.label} className={`grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-darknavy/10 py-1.5 ${row.highlighted ? `font-bold ${model.isReimbursement ? "bg-citron/30 px-2" : ""}` : ""}`}>
            <dt>{row.label}</dt><dd className="text-right">{money(row.amount)}</dd>
          </div>)}
          </dl>
          <p className="mt-2 text-xs text-darknavy/70">{model.isReimbursement ? "Pending vouchers are unpaid; posted reimbursements reduce payable." : "Pending vouchers reserve funds; posted releases count as cash."}</p>
        </div>
        <div className="min-w-0">
          <h3 className="border-b border-darknavy/10 py-1.5 font-bold">{model.isReimbursement ? "Liquidation Details" : "Release History"} ({model.history.length})</h3>
          {model.history.length ? <div className="overflow-x-auto"><table className="w-full text-left text-xs">
            <caption className="sr-only">{model.isReimbursement ? "Linked liquidation Journal Vouchers. Amounts are full JV document totals." : "Linked Cash Advance release vouchers and allocated amounts."}</caption>
            <thead className="bg-skyblue/10"><tr className="border-b border-darknavy/10"><th scope="col" className="px-2 py-1.5">{model.isReimbursement ? "JV No." : "Voucher No."}</th><th scope="col" className="px-2 py-1.5">Date</th><th scope="col" className="px-2 py-1.5">Status</th><th scope="col" className="px-2 py-1.5 text-right">{model.isReimbursement ? "JV Total" : "Amount"}</th></tr></thead>
            <tbody>{model.history.map((document) => <tr key={document.key} className="border-b border-darknavy/10 align-top">
              <td className="px-2 py-1.5"><Link href={document.href} className="font-semibold text-skyblue underline" aria-label={`View ${document.number}`}>{document.number}</Link>{document.note ? <p className="mt-1 text-darknavy/70">{document.note}</p> : null}</td>
              <td className="whitespace-nowrap px-2 py-1.5">{formatTransactionDisplayDate(document.date)}</td><td className="px-2 py-1.5">{document.status}</td><td className="px-2 py-1.5 text-right tabular-nums">{money(document.amount)}</td>
            </tr>)}</tbody>
          </table></div> : <p className="border-b border-darknavy/10 py-1.5 text-darknavy/70">{model.isReimbursement ? "No linked liquidation Journal Vouchers." : "No previous release vouchers. This voucher has not been released."}</p>}
          {model.isReimbursement ? <p className="mt-2 text-xs text-darknavy/70">JV totals can include other Cash Advances. CA balances use its attributed settlement amounts.</p> : null}
        </div>
      </div>
    </div>}
  </TransactionSection>;
}
