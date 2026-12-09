"use client";

import Link from "next/link";
import { CircleAlert, CircleCheck } from "lucide-react";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import type { CashAdvanceReturnSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { validateCashAdvancePartialReturn } from "@gr8books/frontend/products/books/validations/cash-disbursement/cash-advance/CashAdvanceReturnValidation";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

// Layout and colors follow CashAdvanceVoucherSummarySection (DV/CV) and the JV liquidation summary.
export function CashAdvanceReturnSummarySection({
  number,
  summary,
  isLoading,
  isError,
  onRetry,
}: {
  number: number;
  summary: CashAdvanceReturnSummary | null;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  const caViewHref = summary?.cashAdvanceId ? getCashAdvanceViewLink(summary.cashAdvanceId) : undefined;
  const isOver = summary?.state === "Over-Returned";

  return (
    <TransactionSection
      number={number}
      title="Cash Advance Return Summary"
      flush
      collapsible
      className="border-skyblue/40 [&>header]:bg-skyblue/10"
      actions={caViewHref ? <Link href={`${caViewHref}#ca-accounting-entries`} className="text-xs font-semibold text-skyblue underline">View CA Ledger</Link> : undefined}
    >
      {!summary ? (
        <div className="p-4 text-sm">
          {isError ? (
            <p role="alert">
              Could not load Cash Advance return summary.{" "}
              <button type="button" className="underline" onClick={onRetry}>Retry</button>
            </p>
          ) : (
            <p role="status" className="text-darknavy/60">{isLoading ? "Loading Cash Advance return summary…" : "No Cash Advance return summary is available."}</p>
          )}
        </div>
      ) : (
        <div className="space-y-3 bg-offwhite/30 p-3 text-sm text-black sm:p-4">
          <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,4fr)_minmax(0,5fr)]">
            <dl className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] content-start gap-x-3">
              <SummaryInfo label="CA No." value={summary.cashAdvanceNo} />
              <SummaryInfo label="Employee" value={summary.employeeName} />
              <SummaryInfo label="CA Date" value={formatTransactionDisplayDate(summary.cashAdvanceDate)} />
              <SummaryInfo label="CA Amount (Released)" value={formatAmount(summary.released)} />
              <SummaryInfo label="Status" value={summary.state} />
            </dl>

            <div className="min-w-0 tabular-nums xl:border-x xl:border-darknavy/15 xl:px-4">
              <dl>
                <ReturnAmount label="Total CA Released" value={summary.released} />
                <ReturnAmount label="Total Liquidation (Expenses)" value={summary.liquidated} />
                <ReturnAmount label="Previously Returned" value={summary.previouslyReturned} />
                <ReturnAmount label="Current Cash Return" value={summary.currentReturn} />
                {isOver ? (
                  <ReturnAmount label="Over-Returned Amount" value={summary.overReturned} className="font-bold text-coralpink" />
                ) : (
                  <ReturnAmount label="Remaining Unliquidated CA" value={summary.remaining} className="font-bold" />
                )}
              </dl>
              <p className="sr-only">Amounts in {summary.currencyCode}.</p>
            </div>

            <div className="min-w-0">
              <h3 className="border-b border-darknavy/10 py-1.5 font-bold">Settlement Status</h3>
              <ul>
                {getStatusNotes(summary).map((note) => (
                  <li key={note.text} className="flex gap-2 border-b border-darknavy/10 py-1.5">
                    {note.ok ? <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" /> : <CircleAlert aria-hidden className={`mt-0.5 size-4 shrink-0 ${isOver ? "text-coralpink" : "text-amber-600"}`} />}
                    <span>{note.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </TransactionSection>
  );
}

function getStatusNotes(summary: CashAdvanceReturnSummary) {
  if (summary.state === "Over-Returned") {
    return [{ ok: false, text: `This receipt returns ${formatAmount(summary.overReturned)} more than the unliquidated Cash Advance balance.` }];
  }
  if (summary.state === "Partially Settled") {
    const partialReturnError = validateCashAdvancePartialReturn(summary);
    if (partialReturnError) return [{ ok: false, text: partialReturnError }];
    return [
      { ok: false, text: `${formatAmount(summary.remaining)} of this Cash Advance is still unliquidated after this receipt.` },
      { ok: false, text: "This Cash Advance stays open until the remaining balance is liquidated or returned." },
    ];
  }
  return [
    { ok: true, text: "Cash Advance balance is fully accounted for." },
    { ok: true, text: "This Cash Advance will be closed after this receipt is approved and posted." },
  ];
}

function SummaryInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="col-span-2 grid grid-cols-subgrid border-b border-darknavy/10 py-1.5">
      <dt>{label}:</dt>
      <dd className="min-w-0 whitespace-pre-wrap break-words font-semibold">{value || "—"}</dd>
    </div>
  );
}

function ReturnAmount({ label, value, className = "" }: { label: string; value: number; className?: string }) {
  return (
    <div className={`grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-darknavy/10 py-1.5 ${className}`}>
      <dt>{label}</dt>
      <dd className="text-right">{formatAmount(value)}</dd>
    </div>
  );
}
