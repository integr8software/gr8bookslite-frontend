"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Coins, Info } from "lucide-react";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import type { CashAdvanceReturnState, CashAdvanceReturnSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

const stateChipClassNames: Record<CashAdvanceReturnState, string> = {
  "Fully Settled": "bg-emerald-600 text-white",
  "Partially Settled": "bg-amber-400 text-darknavy",
  "Over-Returned": "bg-coralpink text-white",
};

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
      title={
        <span className="inline-flex items-center gap-2">
          Cash Advance Return Summary
          <span title="Remaining Unliquidated CA = Released (A) − Liquidated (B) − Previously Returned (C) − Current Cash Return (D)">
            <Info aria-hidden className="size-4 text-darknavy/60" />
          </span>
        </span>
      }
      flush
      collapsible
      className={isOver ? "border-coralpink/60 [&>header]:bg-coralpink/10" : "border-amber-300 [&>header]:bg-amber-50"}
      actions={caViewHref ? <Link href={`${caViewHref}#ca-accounting-entries`} className="text-xs font-semibold text-skyblue underline">View CA Ledger</Link> : undefined}
    >
      {!summary ? (
        <div className="px-4 py-4 text-sm">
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
        <div className="grid min-w-0 gap-4 bg-amber-50/40 px-4 py-4 text-sm text-darknavy lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-darknavy/10 bg-white text-skyblue">
              <Coins aria-hidden className="size-6" />
            </span>
            <dl className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] content-start gap-x-4 gap-y-1">
              <dt className="text-darknavy/70">CA No.</dt>
              <dd className="font-semibold">{caViewHref ? <Link href={caViewHref} className="text-skyblue underline">{summary.cashAdvanceNo || "-"}</Link> : summary.cashAdvanceNo || "-"}</dd>
              <dt className="text-darknavy/70">Employee</dt>
              <dd className="break-words">{summary.employeeName || "-"}</dd>
              <dt className="text-darknavy/70">CA Date</dt>
              <dd>{formatTransactionDisplayDate(summary.cashAdvanceDate) || "-"}</dd>
              <dt className="text-darknavy/70">CA Amount (Released)</dt>
              <dd className="font-bold tabular-nums">{formatAmount(summary.released)}</dd>
            </dl>
          </div>

          <dl className="grid content-start gap-1 lg:border-x lg:border-darknavy/15 lg:px-4">
            <ReturnAmount label="Total CA Released (A)" value={summary.released} />
            <ReturnAmount label="Total Liquidation (Expenses) (B)" value={summary.liquidated} />
            <ReturnAmount label="Previously Returned (C)" value={summary.previouslyReturned} />
            <ReturnAmount label="Current Cash Return (D)" value={summary.currentReturn} />
            {isOver ? (
              <ReturnAmount label="Over-Returned Amount" value={summary.overReturned} className="mt-1 bg-coralpink/15 text-base font-bold text-coralpink" />
            ) : (
              <ReturnAmount
                label={<>Remaining Unliquidated CA <span className="text-xs font-normal">(A − B − C − D)</span></>}
                value={summary.remaining}
                className={`mt-1 bg-amber-100 text-base font-bold ${summary.remaining === 0 ? "[&>dd]:text-emerald-700" : ""}`}
              />
            )}
            <p className="sr-only">Amounts in {summary.currencyCode}.</p>
          </dl>

          <div className="rounded-lg border border-darknavy/10 bg-white/70 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">Settlement Status</h3>
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${stateChipClassNames[summary.state]}`}>{summary.state}</span>
            </div>
            <ul className="grid gap-1.5">
              {getStatusNotes(summary).map((note) => (
                <li key={note.text} className="flex gap-2">
                  {note.ok ? <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-emerald-600" /> : <CircleAlert aria-hidden className={`mt-0.5 size-4 shrink-0 ${isOver ? "text-coralpink" : "text-amber-600"}`} />}
                  <span>{note.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </TransactionSection>
  );
}

function getStatusNotes(summary: CashAdvanceReturnSummary) {
  if (summary.state === "Over-Returned") {
    return [{ ok: false, text: `This receipt returns ${formatAmount(summary.overReturned)} more than the unliquidated CA balance.` }];
  }
  if (summary.state === "Partially Settled") {
    return [
      { ok: false, text: `${formatAmount(summary.remaining)} of this CA is still unliquidated after this receipt.` },
      { ok: false, text: "This CA stays open until the remaining balance is liquidated or returned." },
    ];
  }
  return [
    { ok: true, text: "CA balance is fully accounted for." },
    { ok: true, text: "This CA will be closed after this receipt is approved and posted." },
  ];
}

function ReturnAmount({ label, value, className = "" }: { label: ReactNode; value: number; className?: string }) {
  return (
    <div className={`flex items-center justify-between gap-3 rounded px-2 py-1 ${className}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{formatAmount(value)}</dd>
    </div>
  );
}
