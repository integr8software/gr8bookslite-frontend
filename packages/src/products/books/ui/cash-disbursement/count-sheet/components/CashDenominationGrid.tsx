"use client";

import React from "react";
import type { PettyCashCountDenominationItem } from "@gr8books/frontend/products/books/types/cash-disbursement/count-sheet/CountSheetTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

type CashDenominationGridProps = {
  denominations: PettyCashCountDenominationItem[];
  onChange: (updated: PettyCashCountDenominationItem[]) => void;
  currency?: string;
  readOnly?: boolean;
};

export function CashDenominationGrid({
  denominations,
  onChange,
  currency = "PHP",
  readOnly = false,
}: CashDenominationGridProps) {
  const handleQtyChange = (index: number, newQty: number) => {
    const qty = Math.max(0, isNaN(newQty) ? 0 : newQty);
    const updated = [...denominations];
    const denom = updated[index];
    const amount = Number((denom.denomination * qty).toFixed(2));
    updated[index] = {
      ...denom,
      quantity: qty,
      amount,
    };
    onChange(updated);
  };

  const totalCashOnHand = denominations.reduce((acc, curr) => acc + (curr.amount || 0), 0);

  return (
    <div className="flex flex-col border border-slate-300 rounded overflow-hidden bg-white shadow-sm">
      <div className="bg-sky-100 text-slate-800 font-bold px-3 py-2 text-xs tracking-wider border-b border-slate-300">
        A. CASH ON HAND
      </div>

      <table className="w-full text-xs border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
            <th className="py-1.5 px-3 text-left border-r border-slate-200 w-1/3">Denomination</th>
            <th className="py-1.5 px-3 text-center border-r border-slate-200 w-1/4">Qty</th>
            <th className="py-1.5 px-3 text-right">Amount (₱)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {denominations.map((item, idx) => (
            <tr key={item.denomination} className="hover:bg-slate-50/70 transition-colors">
              <td className="py-1.5 px-3 font-medium text-slate-700 border-r border-slate-200">
                {item.label || formatCurrency(item.denomination, currency).replace("PHP", "").trim()}
              </td>
              <td className="py-1 px-2 border-r border-slate-200 text-center">
                {readOnly ? (
                  <span className="font-semibold text-slate-800">{item.quantity}</span>
                ) : (
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={item.quantity === 0 ? "" : item.quantity}
                    placeholder="0"
                    onChange={(e) => handleQtyChange(idx, parseInt(e.target.value, 10))}
                    className="w-20 text-center font-medium py-0.5 px-2 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                )}
              </td>
              <td className="py-1.5 px-3 text-right font-semibold text-slate-800">
                {item.amount > 0 ? Number(item.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "-"}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-sky-50/70 border-t-2 border-slate-300 font-bold text-slate-900">
            <td colSpan={2} className="py-2.5 px-3 text-left">
              Total Cash On Hand
            </td>
            <td className="py-2.5 px-3 text-right text-blue-900 font-extrabold text-sm">
              ₱{totalCashOnHand.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
