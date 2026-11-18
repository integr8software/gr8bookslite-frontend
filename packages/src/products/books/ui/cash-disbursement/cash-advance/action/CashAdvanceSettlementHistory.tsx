import Link from "next/link";
import { createCashAdvanceSettlementHistory } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceViewData";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export function CashAdvanceSettlementHistory({ summary, number, isLoading, onRetry }: { summary?: SettlementSummary; number: number; isLoading: boolean; onRetry: () => void }) {
  const rows = summary ? createCashAdvanceSettlementHistory(summary) : [];
  const scrollToLedger = () => {
    const ledger = document.getElementById("ca-accounting-entries");
    const scrollPane = ledger?.closest("main");
    if (!ledger || !scrollPane) return;

    const ledgerTop = scrollPane.scrollTop + ledger.getBoundingClientRect().top - scrollPane.getBoundingClientRect().top;
    scrollPane.scrollTo({ top: Math.max(0, ledgerTop - Math.min(192, scrollPane.clientHeight / 3)), behavior: "auto" });
  };

  return <TransactionSection number={number} title="Cash Advance Settlement History" collapsible flush actions={<button type="button" aria-controls="ca-accounting-entries" onClick={scrollToLedger} className="text-xs font-semibold text-skyblue underline">View CA Ledger</button>}>
    {!summary ? <div className="p-4">{isLoading ? <p role="status">Loading linked transactions…</p> : <p role="alert">Could not load settlement history. <button type="button" className="underline" onClick={onRetry}>Retry</button></p>}</div> : rows.length === 0 ? <p role="status" className="p-4 text-sm text-darknavy/60">No linked transactions for this Cash Advance.</p> : <div className="overflow-x-auto p-3"><p className="mb-2 text-xs text-darknavy/60">{rows.length} linked {rows.length === 1 ? "transaction" : "transactions"}</p><table className="w-full min-w-[620px] border-collapse text-xs text-darknavy">
      <caption className="sr-only">Cash Advance linked releases, liquidations, refunds, and reimbursements</caption>
      <thead className="bg-skyblue/15"><tr>{["No.", "Date", "Module", "Document No.", "Transaction Type", "Amount", "Status"].map((label) => <th key={label} scope="col" className="border border-darknavy/15 px-2 py-2 text-left">{label}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={row.href ?? row.moduleRefNo} className="even:bg-offwhite/60"><td className="border border-darknavy/15 px-2 py-2">{index + 1}</td><td className="whitespace-nowrap border border-darknavy/15 px-2 py-2">{row.referenceDate}</td><td className="border border-darknavy/15 px-2 py-2">{row.module}</td><td className="border border-darknavy/15 px-2 py-2">{row.href ? <Link href={row.href} className="font-semibold text-skyblue underline">{row.moduleRefNo}</Link> : row.moduleRefNo}</td><td className="border border-darknavy/15 px-2 py-2">{row.purpose}</td><td className="border border-darknavy/15 px-2 py-2 text-right tabular-nums">{row.amount}</td><td className="border border-darknavy/15 px-2 py-2"><span className={`rounded-full px-2 py-0.5 ${row.status === "POSTED" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100"}`}>{row.status.replaceAll("_", " ")}</span></td></tr>)}</tbody>
    </table></div>}
  </TransactionSection>;
}
