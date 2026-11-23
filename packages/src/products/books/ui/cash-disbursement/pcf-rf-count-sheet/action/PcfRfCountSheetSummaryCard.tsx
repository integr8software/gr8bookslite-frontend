"use client";

import { PcfRfCountSheetVoucherLabels } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import type { PcfRfCountSheetFundType, PcfRfCountSheetTotals } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { TransactionField } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

type PcfRfCountSheetSummaryCardProps = {
  fundType: PcfRfCountSheetFundType;
  totals: PcfRfCountSheetTotals;
  authorizedFundAmount: number;
  authorizedFundAmountError?: string;
  remarks: string;
  onAuthorizedAmountChange: (amount: number) => void;
  onRemarksChange: (remarks: string) => void;
};

const overShortText = (amount: number) => (amount < 0 ? `(${formatAmount(Math.abs(amount))})` : formatAmount(amount));

/** Computed totals are plain rows; the authorized amount and remarks are the only editable fields. */
export function PcfRfCountSheetSummaryCard({
  fundType,
  totals,
  authorizedFundAmount,
  authorizedFundAmountError,
  remarks,
  onAuthorizedAmountChange,
  onRemarksChange,
}: PcfRfCountSheetSummaryCardProps) {
  const labels = PcfRfCountSheetVoucherLabels[fundType];
  const rows = [
    { label: "Cash on Hand", value: formatAmount(totals.totalCashOnHand) },
    { label: "Unreleased Checks", value: formatAmount(totals.totalUnreleasedChecks) },
    { label: "Total Cash and Checks", value: formatAmount(totals.totalCashAndChecks) },
    { label: labels.less, value: `(${formatAmount(totals.totalOutstandingPcvs)})` },
  ];
  const overShortTone = totals.overShortAmount < 0 ? "text-coralpink" : "text-darknavy";

  return (
    <div className="grid min-w-0 gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid min-w-0 content-start gap-3">
        <dl className="grid gap-1.5 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-4">
              <dt className="text-darknavy/70">{row.label}</dt>
              <dd className="font-medium tabular-nums text-darknavy">{row.value}</dd>
            </div>
          ))}
          <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-darknavy/10 pt-2">
            <dt className="font-semibold text-darknavy">{labels.actual}</dt>
            <dd className="font-bold tabular-nums text-darknavy">{formatAmount(totals.actualPettyCashOnHand)}</dd>
          </div>
        </dl>
        <div className="transaction-form-panel transaction-compact-fields">
          <TransactionField compact controlId="pcf-rf-count-sheet-authorized-amount" label="Authorized Fund Amount" isRequired error={authorizedFundAmountError}>
            <MoneyNumberField
              id="pcf-rf-count-sheet-authorized-amount"
              value={authorizedFundAmount === 0 ? "" : String(authorizedFundAmount)}
              placeholder="0.00"
              onValueChange={(value) => onAuthorizedAmountChange(parseMoneyNumberInput(value))}
              className="h-8 w-full border border-darknavy/10 bg-white px-3 text-right text-sm font-medium tabular-nums text-darknavy outline-none focus:border-skyblue/45 focus:ring-4 focus:ring-skyblue/15"
            />
          </TransactionField>
        </div>
        <div className="flex items-baseline justify-between gap-4 rounded-md bg-offwhite px-3 py-2 text-sm">
          <span className="font-semibold text-darknavy">Over / (Short)</span>
          <span className={`font-bold tabular-nums ${overShortTone}`}>{overShortText(totals.overShortAmount)}</span>
        </div>
      </div>

      <div className="grid min-w-0 content-start gap-1.5">
        <label htmlFor="pcf-rf-count-sheet-remarks" className="text-sm font-semibold text-darknavy">
          Remarks / Findings
        </label>
        <textarea
          id="pcf-rf-count-sheet-remarks"
          value={remarks}
          onChange={(event) => onRemarksChange(event.target.value)}
          placeholder="Cash on hand is in order and ready for replenishment."
          rows={4}
          className="min-h-24 w-full resize-y rounded-lg border border-darknavy/10 bg-white px-3 py-2 text-sm font-medium text-darknavy outline-none placeholder:text-darknavy/35 focus:border-skyblue/45 focus:ring-4 focus:ring-skyblue/15"
        />
      </div>
    </div>
  );
}
