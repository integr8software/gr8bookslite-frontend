"use client";

import React from "react";

type CountSheetSummaryCardProps = {
  fundType: "PETTY_CASH" | "REVOLVING_FUND";
  totalCashOnHand: number;
  totalChecksOnHand: number;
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

export function CountSheetSummaryCard({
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
}: CountSheetSummaryCardProps) {
  const isRevolving = fundType === "REVOLVING_FUND";
  const isOver = overShortAmount > 0;
  const isShort = overShortAmount < 0;

  return (
    <div className="space-y-4">
      {/* Prominent Highlight Ribbon: TOTAL CASH & CHECKS ON HAND (A + B) */}
      <div className="bg-sky-100/80 border-2 border-sky-300 rounded p-3 flex items-center justify-between shadow-xs">
        <span className="font-bold text-slate-800 text-xs sm:text-sm tracking-wide">
          TOTAL CASH & CHECKS ON HAND (A + B)
        </span>
        <span className="font-extrabold text-blue-900 text-base sm:text-lg">
          ₱{totalCashAndChecks.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>

      {/* Grid: D. SUMMARY (Left) + E. REMARKS (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Section D: Summary */}
        <div className="border border-slate-300 rounded overflow-hidden bg-white shadow-sm flex flex-col">
          <div className="bg-sky-100 text-slate-800 font-bold px-3 py-2 text-xs tracking-wider border-b border-slate-300">
            D. SUMMARY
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
                <td className="py-2 px-3 text-slate-700">Total Cash & Checks on Hand</td>
                <td className="py-2 px-3 text-right font-medium text-slate-800">
                  {totalCashAndChecks.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-slate-700">Less: Outstanding {isRevolving ? "RFs" : "PCVs"}</td>
                <td className="py-2 px-3 text-right font-medium text-slate-800">
                  {totalOutstandingPcvs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
              <tr className="bg-slate-50 font-bold border-t border-b border-slate-200">
                <td className="py-2 px-3 text-slate-900">Actual {isRevolving ? "Revolving Fund" : "Petty Cash"} on Hand</td>
                <td className="py-2 px-3 text-right text-blue-900 font-bold">
                  {actualPettyCashOnHand.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-slate-700">Authorized Fund Amount</td>
                <td className="py-1 px-2 text-right">
                  {readOnly ? (
                    <span className="font-medium text-slate-800 py-1 px-1">
                      {authorizedFundAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  ) : (
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={authorizedFundAmount === 0 ? "" : authorizedFundAmount}
                      onChange={(e) => onAuthorizedAmountChange?.(parseFloat(e.target.value) || 0)}
                      className="w-28 text-right py-0.5 px-2 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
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
                      ? `(${Math.abs(overShortAmount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`
                      : overShortAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section E: Remarks */}
        <div className="border border-slate-300 rounded overflow-hidden bg-white shadow-sm flex flex-col">
          <div className="bg-sky-100 text-slate-800 font-bold px-3 py-2 text-xs tracking-wider border-b border-slate-300">
            E. REMARKS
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
