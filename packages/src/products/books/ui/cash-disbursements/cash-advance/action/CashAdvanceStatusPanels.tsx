import { Check, CircleDashed } from "lucide-react";
import { createCashAdvanceStatusSteps } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceViewData";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettlementTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export function CashAdvanceStatusPanels({ summary, isLoading, onRetry }: { summary?: SettlementSummary; isLoading: boolean; onRetry: () => void }) {
  if (!summary) return <TransactionSection number={5} title="Cash Advance Status & Balances" collapsible>{isLoading ? <p role="status">Loading Cash Advance balances…</p> : <p role="alert">Could not load Cash Advance balances. <button type="button" className="underline" onClick={onRetry}>Retry</button></p>}</TransactionSection>;
  const format = (value: string) => formatCashAdvanceAmount(value);
  const rows = [
    ["CA Amount (Released)", summary.amounts.released],
    ["Total Liquidation (Expenses)", summary.amounts.liquidated],
    ["Refunds Received", summary.amounts.refunded],
    ["Reimbursements Paid", summary.amounts.reimbursed],
  ];
  const statusMessage = summary.needsReconciliation ? "Reconcile the linked transactions before continuing."
    : summary.lifecycle === "Closed" ? "Closed. All liquidation and settlement transactions are completed."
    : summary.canClose ? "Liquidation and settlement are complete. Ready to close."
    : summary.overdue ? "Liquidation is overdue."
    : null;
  return <div className="grid min-w-0 gap-4 xl:grid-cols-[3fr_2fr]">
    <TransactionSection number={5} title="Cash Advance Status & Balances" collapsible className="border-citron/70 bg-citron/5" actions={<span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-darknavy">{summary.displayStatus}</span>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm">{rows.map(([label, value]) => <div key={label} className="col-span-2 grid grid-cols-subgrid border-b border-darknavy/10 pb-1"><dt>{label}</dt><dd className="text-right font-bold tabular-nums">{format(value)}</dd></div>)}</dl>
        <div className="grid gap-2">
          {[["Employee CA Outstanding", "Unliquidated / For refund", summary.amounts.advanceOutstanding], ["Company Reimbursement Outstanding", "Payable to employee", summary.amounts.reimbursementOutstanding]].map(([label, detail, value]) => <div key={label} className={`rounded-md px-3 py-3 ${Number(value) === 0 ? "bg-emerald-50" : "bg-amber-50"}`}><p className="flex flex-wrap justify-between gap-2 text-sm font-semibold"><span>{label}</span><span className="tabular-nums">{format(value)}</span></p><p className="mt-1 text-xs text-darknavy/60">{detail}</p></div>)}
        </div>
      </div>
    </TransactionSection>
    <TransactionSection number={6} title="Cash Advance Status" collapsible>
      <ol className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">{createCashAdvanceStatusSteps(summary).map((step) => <li key={step.label} className="flex flex-col items-center gap-2">
        <span className={`grid h-8 w-8 place-items-center rounded-full ${step.complete ? "bg-emerald-600 text-white" : "bg-slate-100 text-darknavy/50"}`}>{step.complete ? <Check className="h-5 w-5" aria-hidden="true" /> : <CircleDashed className="h-5 w-5" aria-hidden="true" />}</span>
        <span className="text-sm font-bold">{step.label}</span><span className="text-xs text-darknavy/65">{step.detail}</span>
      </li>)}</ol>
      {statusMessage ? <p role="status" className={`mt-4 rounded-md px-3 py-2 text-sm ${summary.needsReconciliation ? "bg-amber-50" : summary.lifecycle === "Closed" ? "bg-emerald-50" : "bg-slate-50"}`}>{statusMessage}</p> : null}
    </TransactionSection>
  </div>;
}
