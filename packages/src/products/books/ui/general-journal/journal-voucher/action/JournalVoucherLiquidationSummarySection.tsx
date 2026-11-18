"use client";

import type { ReactNode } from "react";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import {
  getJournalVoucherOverLiquidationWarning,
  getJournalVoucherUnderLiquidationWarning,
  JournalVoucherLiquidationSummaryTitle,
  JournalVoucherOverLiquidationFormula,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import type {
  JournalVoucherLiquidationState,
  JournalVoucherLiquidationSummary,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

const stateChipClassNames: Record<JournalVoucherLiquidationState, string> = {
  "Partially Liquidated": "border-amber-300 bg-amber-100 text-amber-800",
  "Fully Liquidated": "border-emerald-300 bg-emerald-50 text-emerald-700",
  "Over-Liquidated": "border-coralpink/50 bg-coralpink/15 text-coralpink",
};

export function JournalVoucherLiquidationSummarySection({
  number,
  summary,
  currency,
  isLoading,
  isError,
  onRetry,
  actions,
  notices,
}: {
  number: number;
  summary: JournalVoucherLiquidationSummary | null;
  currency: string;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  actions?: ReactNode;
  notices?: ReactNode;
}) {
  const isOver = summary?.state === "Over-Liquidated";
  const caViewHref = summary?.cashAdvanceId ? getCashAdvanceViewLink(summary.cashAdvanceId) : undefined;
  const toneClassName = isOver ? "border-coralpink/60 [&>header]:bg-coralpink/8" : summary?.state === "Partially Liquidated" ? "border-amber-300 [&>header]:bg-amber-50" : "";

  return (
    <TransactionSection
      number={number}
      title={JournalVoucherLiquidationSummaryTitle}
      flush
      collapsible
      className={toneClassName}
      actions={caViewHref ? <a href={`${caViewHref}#ca-accounting-entries`} className="text-xs font-semibold text-skyblue underline">View CA Ledger</a> : undefined}
    >
      {!summary ? (
        <div className="px-4 py-4 text-sm">
          {isError ? (
            <p role="alert">
              Could not load Cash Advance liquidation summary.{" "}
              <button type="button" className="underline" onClick={onRetry}>Retry</button>
            </p>
          ) : (
            <p role="status" className="text-darknavy/60">{isLoading ? "Loading Cash Advance liquidation summary…" : "No Cash Advance liquidation summary is available."}</p>
          )}
        </div>
      ) : (
        <div className={`grid gap-4 px-4 py-4 ${isOver ? "bg-coralpink/5" : summary.remaining > 0 ? "bg-amber-50/60" : "bg-offwhite/45"}`}>
          {isOver ? (
            <p role="alert" className="rounded-md border border-coralpink/40 bg-coralpink/10 px-3 py-2 text-sm font-semibold text-coralpink">
              {getJournalVoucherOverLiquidationWarning(formatAmount(summary.overLiquidated))}
            </p>
          ) : summary.remaining > 0 ? (
            <p role="status" className="rounded-md border border-amber-300 bg-amber-100/70 px-3 py-2 text-sm font-semibold text-amber-800">
              {getJournalVoucherUnderLiquidationWarning(formatAmount(summary.remaining))}
            </p>
          ) : null}

          <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.3fr)]">
            <dl className="grid content-start gap-1 text-sm text-darknavy">
              <dt className="sr-only">Cash Advance No.</dt>
              <dd className="text-base font-bold">{summary.cashAdvanceNo || "-"}</dd>
              <SummaryInfo label="Employee" value={summary.employeeName} />
              <SummaryInfo label="CA Type" value={summary.cashAdvanceType} />
              <SummaryInfo label="CA Date" value={formatTransactionDisplayDate(summary.cashAdvanceDate)} />
              <SummaryInfo label="Liquidation Due" value={formatTransactionDisplayDate(summary.liquidationDueDate)} />
              <div className="flex items-center gap-2">
                <dt className="text-darknavy/65">Status:</dt>
                <dd><span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${stateChipClassNames[summary.state]}`}>{summary.state}</span></dd>
              </div>
            </dl>

            <dl className="grid content-start gap-1.5 text-sm text-darknavy">
              <SummaryAmount label="Total CA Released (A)" value={summary.released} />
              <SummaryAmount label="Previously Liquidated (B)" value={summary.previouslyLiquidated} href={caViewHref} />
              <SummaryAmount label="Current Liquidation (C)" value={summary.currentLiquidation} />
              {isOver ? (
                <>
                  <SummaryAmount label="Total Liquidated (B + C)" value={summary.totalLiquidated} className="bg-amber-100/80 font-semibold" />
                  <SummaryAmount label="Over-Liquidated Amount" value={summary.overLiquidated} className="bg-coralpink/15 text-base font-bold text-coralpink" />
                </>
              ) : (
                <SummaryAmount label={<>Remaining Unliquidated CA <span className="text-xs font-normal">(A − B − C)</span></>} value={summary.remaining} className="bg-amber-100/80 text-base font-bold" />
              )}
            </dl>

            <div className="min-w-0 text-sm text-darknavy">
              <h3 className="mb-1.5 font-semibold">Liquidation History</h3>
              <table className="w-full border-collapse text-left">
                <thead className="bg-darknavy/5 text-xs">
                  <tr><th className="px-2 py-1">Date</th><th className="px-2 py-1">Document No.</th><th className="px-2 py-1 text-right">Amount</th></tr>
                </thead>
                <tbody>
                  {summary.history.map((row) => (
                    <tr key={`${row.id}:${row.documentNo}`} className="border-b border-darknavy/8">
                      <td className="px-2 py-1">{formatTransactionDisplayDate(row.date)}</td>
                      <td className="px-2 py-1">{row.documentNo}</td>
                      <td className="px-2 py-1 text-right tabular-nums">{formatAmount(row.amount)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="font-semibold"><td className="px-2 py-1" colSpan={2}>Total Liquidated</td><td className="px-2 py-1 text-right tabular-nums">{formatAmount(summary.totalLiquidated)}</td></tr>
                </tfoot>
              </table>
            </div>
          </div>

          {isOver ? (
            <p className="flex flex-wrap justify-between gap-2 border-t border-coralpink/30 pt-2 text-xs italic text-coralpink">
              <span>{JournalVoucherOverLiquidationFormula}</span>
              <span className="tabular-nums">({formatAmount(summary.previouslyLiquidated)} + {formatAmount(summary.currentLiquidation)}) - {formatAmount(summary.released)} = {formatAmount(summary.overLiquidated)}</span>
            </p>
          ) : null}
          {notices}
          {actions ? <div className="flex flex-wrap justify-end gap-2">{actions}</div> : null}
          <p className="sr-only">Amounts in {currency}.</p>
        </div>
      )}
    </TransactionSection>
  );
}

function SummaryInfo({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="text-darknavy/65">{label}:</dt>
      <dd>{value || "-"}</dd>
    </div>
  );
}

function SummaryAmount({ label, value, href, className = "" }: { label: ReactNode; value: number; href?: string; className?: string }) {
  return (
    <div className={`flex items-center justify-between gap-3 rounded px-2 py-1 ${className}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{href ? <a href={href} className="text-skyblue underline">{formatAmount(value)}</a> : formatAmount(value)}</dd>
    </div>
  );
}
