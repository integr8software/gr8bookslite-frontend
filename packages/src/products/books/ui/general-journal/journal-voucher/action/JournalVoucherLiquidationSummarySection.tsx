"use client";

import type { ReactNode } from "react";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import {
  getJournalVoucherOverLiquidationWarning,
  getJournalVoucherUnderLiquidationWarning,
  JournalVoucherLiquidationSummaryTitle,
  JournalVoucherOverLiquidationFormula,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import type { JournalVoucherLiquidationSummary } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

// Layout and colors follow CashAdvanceVoucherSummarySection on DV/CV.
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

  return (
    <TransactionSection
      number={number}
      title={JournalVoucherLiquidationSummaryTitle}
      flush
      collapsible
      className="border-skyblue/40 [&>header]:bg-skyblue/10"
      actions={caViewHref ? <a href={`${caViewHref}#ca-accounting-entries`} className="text-xs font-semibold text-skyblue underline">View CA Ledger</a> : undefined}
    >
      {!summary ? (
        <div className="p-4 text-sm">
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
        <div className="space-y-3 bg-offwhite/30 p-3 text-sm text-darknavy sm:p-4">
          {isOver ? (
            <p role="alert" className="rounded border border-coralpink/40 bg-coralpink/10 p-2 text-coralpink">
              {getJournalVoucherOverLiquidationWarning(formatAmount(summary.overLiquidated))}
            </p>
          ) : summary.remaining > 0 ? (
            <p role="status" className="rounded border border-citron bg-citron/15 p-2">
              {getJournalVoucherUnderLiquidationWarning(formatAmount(summary.remaining))}
            </p>
          ) : null}

          <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,4fr)_minmax(0,5fr)]">
            <dl className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] content-start gap-x-3">
              <SummaryInfo label="CA No." value={summary.cashAdvanceNo} />
              <SummaryInfo label="Employee" value={summary.employeeName} />
              <SummaryInfo label="CA Type" value={summary.cashAdvanceType} />
              <SummaryInfo label="CA Date" value={formatTransactionDisplayDate(summary.cashAdvanceDate)} />
              <SummaryInfo label="Liquidation Due" value={formatTransactionDisplayDate(summary.liquidationDueDate)} />
              <SummaryInfo label="Status" value={summary.state} />
            </dl>

            <div className="min-w-0 tabular-nums xl:border-x xl:border-darknavy/15 xl:px-4">
              <dl>
                <SummaryAmount label="Total CA Released" value={summary.released} />
                <SummaryAmount label="Previously Liquidated" value={summary.previouslyLiquidated} />
                <SummaryAmount label="Current Liquidation" value={summary.currentLiquidation} />
                {isOver ? (
                  <>
                    <SummaryAmount label="Total Liquidated" value={summary.totalLiquidated} />
                    <SummaryAmount label="Over-Liquidated Amount" value={summary.overLiquidated} className="font-bold text-coralpink" />
                  </>
                ) : (
                  <SummaryAmount label="Remaining Unliquidated CA" value={summary.remaining} className="font-bold" />
                )}
              </dl>
            </div>

            <div className="min-w-0">
              <h3 className="border-b border-darknavy/10 py-1.5 font-bold">Liquidation History ({summary.history.length})</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <caption className="sr-only">Liquidation Journal Vouchers for this Cash Advance.</caption>
                  <thead className="bg-skyblue/10">
                    <tr className="border-b border-darknavy/10">
                      <th scope="col" className="px-2 py-1.5">Date</th>
                      <th scope="col" className="px-2 py-1.5">Document No.</th>
                      <th scope="col" className="px-2 py-1.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.history.map((row) => (
                      <tr key={`${row.id}:${row.documentNo}`} className="border-b border-darknavy/10 align-top">
                        <td className="whitespace-nowrap px-2 py-1.5">{formatTransactionDisplayDate(row.date)}</td>
                        <td className="px-2 py-1.5">{row.documentNo}</td>
                        <td className="px-2 py-1.5 text-right tabular-nums">{formatAmount(row.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-b border-darknavy/10 font-bold">
                      <td className="px-2 py-1.5" colSpan={2}>Total Liquidated</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{formatAmount(summary.totalLiquidated)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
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
    <div className="col-span-2 grid grid-cols-subgrid border-b border-darknavy/10 py-1.5">
      <dt>{label}:</dt>
      <dd className="min-w-0 whitespace-pre-wrap break-words font-semibold">{value || "—"}</dd>
    </div>
  );
}

function SummaryAmount({ label, value, className = "" }: { label: string; value: number; className?: string }) {
  return (
    <div className={`grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-darknavy/10 py-1.5 ${className}`}>
      <dt>{label}</dt>
      <dd className="text-right">{formatAmount(value)}</dd>
    </div>
  );
}
