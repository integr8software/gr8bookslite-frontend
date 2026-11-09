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
    <div className="overflow-x-auto bg-white">
      <table className="w-full min-w-[24rem] border-collapse text-sm text-darknavy">
        <thead>
          <tr className="bg-darknavy/10 border-b border-darknavy/20 text-darknavy font-semibold">
            <th className="py-1.5 px-3 text-left border-r border-slate-200 w-1/3">Denomination</th>
            <th className="py-1.5 px-3 text-center border-r border-slate-200 w-1/4">Qty</th>
            <th className="py-1.5 px-3 text-right">Amount (₱)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {denominations.map((item, idx) => (
            <tr key={item.denomination} className="hover:bg-slate-50/70 transition-colors">
              <td className="py-1.5 px-3 font-medium text-darknavy border-r border-slate-200">
                {item.label || formatCurrency(item.denomination, currency).replace("PHP", "").trim()}
              </td>
              <td className="py-1 px-2 border-r border-slate-200 text-center">
                {readOnly ? (
                  <span className="font-medium text-darknavy">{item.quantity}</span>
                ) : (
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label={`${item.label || item.denomination} quantity`}
                    value={item.quantity === 0 ? "" : item.quantity}
                    placeholder="0"
                    onChange={(e) => handleQtyChange(idx, parseInt(e.target.value.replace(/\D/g, ""), 10))}
                    className="h-8 w-20 border-0 bg-transparent px-2 text-center text-sm font-medium text-darknavy outline-none focus:bg-skyblue/10 focus:ring-1 focus:ring-inset focus:ring-skyblue/35"
                  />
                )}
              </td>
              <td className="py-1.5 px-3 text-right font-medium text-darknavy">
                {item.amount > 0 ? Number(item.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "-"}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-offwhite/70 border-t border-darknavy/20 font-bold text-darknavy">
            <td colSpan={2} className="py-2.5 px-3 text-left">
              Total Cash On Hand
            </td>
            <td className="py-2.5 px-3 text-right text-darknavy font-extrabold text-sm">
              ₱{totalCashOnHand.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
