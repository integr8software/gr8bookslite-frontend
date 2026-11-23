"use client";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

import React from "react";

type PcfRfCountSheetSummaryCardProps = {
  fundType: "PETTY_CASH" | "REVOLVING_FUND";
  totalCashOnHand: number;
  totalUnreleasedChecks: number;
  totalCashAndChecks: number;
  totalOutstandingPcvs: number;
  actualPettyCashOnHand: number;
  authorizedFundAmount: number;
  overShortAmount: number;
  remarks: string;
  onRemarksChange?: (val: string) => void;
  onAuthorizedAmountChange?: (val: number) => void;
  readOnly?: boolean;
};

export function PcfRfCountSheetSummaryCard({
  fundType,
  totalCashAndChecks,
  totalOutstandingPcvs,
  actualPettyCashOnHand,
  authorizedFundAmount,
  overShortAmount,
  remarks,
  onRemarksChange,
  onAuthorizedAmountChange,
  readOnly = false,
}: PcfRfCountSheetSummaryCardProps) {
  const isRevolving = fundType === "REVOLVING_FUND";
  const isOver = overShortAmount > 0;
  const isShort = overShortAmount < 0;

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col overflow-hidden rounded-md border border-darknavy/10 bg-white">
          <div className="border-b border-darknavy/10 bg-offwhite/70 px-3 py-2 text-sm font-semibold text-darknavy">
            Summary
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-1.5 px-3 text-left">Particulars</th>
                <th className="py-1.5 px-3 text-right w-36">Amount (₱)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2 px-3 text-slate-700">Total Cash & Unreleased Checks</td>
                <td className="py-2 px-3 text-right font-medium text-slate-800">
                  {formatAmount(totalCashAndChecks)}
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-slate-700">Less: Outstanding {isRevolving ? "RFs" : "PCVs"}</td>
                <td className="py-2 px-3 text-right font-medium text-slate-800">
                  {formatAmount(totalOutstandingPcvs)}
                </td>
              </tr>
              <tr className="bg-slate-50 font-bold border-t border-b border-slate-200">
                <td className="py-2 px-3 text-slate-900">Actual {isRevolving ? "Revolving Fund" : "Petty Cash"} on Hand</td>
                <td className="py-2 px-3 text-right text-blue-900 font-bold">
                  {formatAmount(actualPettyCashOnHand)}
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-slate-700">Authorized Fund Amount</td>
                <td className="py-1 px-2 text-right">
                  {/* The authorized amount comes from the PCF/RF fund; it is editable only when a change handler is given. */}
                  {readOnly || !onAuthorizedAmountChange ? (
                    <span className="font-medium text-slate-800 py-1 px-1">
                      {formatAmount(authorizedFundAmount)}
                    </span>
                  ) : (
                    <MoneyNumberField
                      value={authorizedFundAmount === 0 ? "" : String(authorizedFundAmount)}
                      aria-label="Authorized Fund Amount"
                      onValueChange={(value) => onAuthorizedAmountChange?.(parseMoneyNumberInput(value))}
                      className="h-8 w-32 border border-darknavy/15 bg-white px-2 text-right font-medium text-darknavy outline-none focus:ring-2 focus:ring-skyblue/35"
                    />
                  )}
                </td>
              </tr>
              <tr className="bg-sky-50/70 border-t-2 border-slate-300 font-bold text-slate-900">
                <td className="py-2 px-3">Over (Short)</td>
                <td className="py-2 px-3 text-right">
                  <span
                    className={`inline-block font-extrabold text-sm ${
                      isOver ? "text-emerald-700" : isShort ? "text-rose-700" : "text-slate-800"
                    }`}
                  >
                    {isShort
                      ? `(${formatAmount(Math.abs(overShortAmount))})`
                      : formatAmount(overShortAmount)}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex flex-col overflow-hidden rounded-md border border-darknavy/10 bg-white">
          <div className="border-b border-darknavy/10 bg-offwhite/70 px-3 py-2 text-sm font-semibold text-darknavy">
            Remarks
          </div>
          <div className="p-3 flex-1 flex flex-col">
            {readOnly ? (
              <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                {remarks || "Cash on hand is in order and ready for replenishment."}
              </p>
            ) : (
              <textarea
                value={remarks}
                onChange={(e) => onRemarksChange?.(e.target.value)}
                placeholder="Cash on hand is in order and ready for replenishment."
                rows={5}
                className="w-full flex-1 text-xs p-2 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none font-medium text-slate-800 leading-relaxed"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
