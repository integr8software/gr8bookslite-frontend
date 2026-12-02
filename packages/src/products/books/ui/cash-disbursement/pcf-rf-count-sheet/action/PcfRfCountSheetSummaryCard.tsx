"use client";

import { FundAccountingMethodLabels } from "@gr8books/frontend/products/books/constants/financial-maintenance/fund-maintenance/FundMaintenanceConstants";
import { getPcfRfExpectedCash } from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import type { FundAccountingMethod } from "@gr8books/frontend/products/books/types/financial-maintenance/fund-maintenance/FundMaintenanceTypes";
import { PcfRfCountSheetVoucherLabels } from "@gr8books/frontend/products/books/constants/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import type { PcfRfCountSheetFundType, PcfRfCountSheetTotals } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";
import { TransactionField, TransactionFieldClassName } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

type PcfRfCountSheetSummaryCardProps = {
  fundType: PcfRfCountSheetFundType;
  /** Fund accounting method; FLUCTUATING adds the physical cash position (same variance). */
  accountingMethod?: FundAccountingMethod | null;
  totals: PcfRfCountSheetTotals;
  remarks: string;
  /** Without a handler the remarks are read-only (view page). */
  onRemarksChange?: (remarks: string) => void;
};

const overShortText = (amount: number) => (amount < 0 ? `(${formatAmount(Math.abs(amount))})` : formatAmount(amount));
const CountResultLabels = { BALANCED: "Balanced", SHORTAGE: "Shortage", OVERAGE: "Overage" } as const;

/**
 * Imprest reconciliation (decision 2026-11-28): cash on hand + outstanding vouchers + checks on hand = fund accounted for,
 * compared with the authorized fund plus prior posted settlements at the count time. Only the remarks are editable.
 */
export function PcfRfCountSheetSummaryCard({ fundType, accountingMethod, totals, remarks, onRemarksChange }: PcfRfCountSheetSummaryCardProps) {
  const labels = PcfRfCountSheetVoucherLabels[fundType];
  const rows = [
    { label: "Prior Posted Settlements", value: formatAmount(totals.settlementAdjustmentAmount ?? 0) },
    { label: "Reconciliation Basis", value: formatAmount(totals.authorizedFundAmount + (totals.settlementAdjustmentAmount ?? 0)) },
    { label: "Physical Cash on Hand", value: formatAmount(totals.totalCashOnHand) },
    { label: labels.less, value: formatAmount(totals.totalOutstandingPcvs) },
    { label: "Add: Checks on Hand", value: formatAmount(totals.totalEligibleItems) },
  ];
  const overShortTone = totals.overShortAmount < 0 ? "text-coralpink" : "text-darknavy";

  return (
    <div className="grid min-w-0 gap-5 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid min-w-0 content-start gap-3">
        <dl className="grid gap-1.5 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-darknavy">Authorized Fund Amount</dt>
            <dd className="tabular-nums text-darknavy">{formatAmount(totals.authorizedFundAmount)}</dd>
          </div>
          {rows.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-4">
              <dt className="text-darknavy">{row.label}</dt>
              <dd className="tabular-nums text-darknavy">{row.value}</dd>
            </div>
          ))}
          <div className="mt-1 flex items-baseline justify-between gap-4 border-t border-darknavy/10 pt-2">
            <dt className="font-semibold text-darknavy">{labels.actual}</dt>
            <dd className="font-bold tabular-nums text-darknavy">{formatAmount(totals.totalFundAccountedFor)}</dd>
          </div>
        </dl>
        {accountingMethod ? (
          <dl className="grid gap-1.5 border-t border-darknavy/10 pt-2 text-sm">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-darknavy">Accounting Method</dt>
              <dd className="text-darknavy">{FundAccountingMethodLabels[accountingMethod]}</dd>
            </div>
            {accountingMethod === "FLUCTUATING" ? (
              <>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-darknavy">Expected Cash (Basis less Outstanding)</dt>
                  <dd className="tabular-nums text-darknavy">{formatAmount(getPcfRfExpectedCash(totals))}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-darknavy">Physical Cash and Checks on Hand</dt>
                  <dd className="tabular-nums text-darknavy">{formatAmount(totals.totalCashOnHand + totals.totalEligibleItems)}</dd>
                </div>
              </>
            ) : null}
          </dl>
        ) : null}
        <div className="flex items-baseline justify-between gap-4 rounded-md bg-offwhite px-3 py-2 text-sm">
          <span className="font-semibold text-darknavy">Over / (Short)</span>
          <span className={`font-bold tabular-nums ${overShortTone}`}>{overShortText(totals.overShortAmount)}</span>
        </div>
        <div className="flex items-baseline justify-between gap-4 px-3 text-sm">
          <span className="font-semibold text-darknavy">Count Result</span>
          <span className={`font-bold ${overShortTone}`}>{CountResultLabels[totals.countResult]}</span>
        </div>
      </div>

      {/* Same label and field style as other forms' Remarks; a plain textarea keeps the unlimited remarks column. */}
      <div className="transaction-form-panel transaction-compact-fields min-w-0 content-start">
        <TransactionField compact controlId="pcf-rf-count-sheet-remarks" label="Remarks / Findings">
          <textarea
            id="pcf-rf-count-sheet-remarks"
            value={remarks}
            readOnly={!onRemarksChange}
            onChange={(event) => onRemarksChange?.(event.target.value)}
            placeholder={onRemarksChange ? "Enter reconciliation findings..." : ""}
            rows={4}
            className={`${TransactionFieldClassName} min-h-28 max-w-full resize-y py-3`}
          />
        </TransactionField>
      </div>
    </div>
  );
}
