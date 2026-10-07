"use client";

import React from "react";
import { Plus, Trash2 } from "lucide-react";
import type { PettyCashCountCheckItem } from "@/app/src/types/modules/cash-disbursement/petty-cash-count-sheet/PettyCashCountSheetTypes";

type ChecksOnHandGridProps = {
  checks: PettyCashCountCheckItem[];
  onChange: (updated: PettyCashCountCheckItem[]) => void;
  defaultBank?: string | null;
  readOnly?: boolean;
};

export function ChecksOnHandGrid({
  checks,
  onChange,
  defaultBank = null,
  readOnly = false,
}: ChecksOnHandGridProps) {
  const handleAddCheck = () => {
    const newCheck: PettyCashCountCheckItem = {
      bankPayee: defaultBank || "",
      checkNo: "",
      checkDate: new Date().toISOString().slice(0, 10),
      amount: 0,
    };
    onChange([...checks, newCheck]);
  };

  const handleRemoveCheck = (index: number) => {
    const updated = checks.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleFieldChange = (index: number, field: "bankPayee" | "checkNo" | "amount", value: string) => {
    const updated = [...checks];
    updated[index] = {
      ...updated[index],
      [field]: field === "amount" ? (isNaN(parseFloat(value)) ? 0 : parseFloat(value)) : value,
    };
    onChange(updated);
  };

  const totalChecksOnHand = checks.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  return (
    <div className="flex flex-col border border-slate-300 rounded overflow-hidden bg-white shadow-sm h-full">
      <div className="bg-sky-100 text-slate-800 font-bold px-3 py-2 text-xs tracking-wider border-b border-slate-300 flex items-center justify-between">
        <span>B. CHECKS ON HAND</span>
        {!readOnly && (
          <button
            type="button"
            onClick={handleAddCheck}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:text-blue-900 bg-white px-2 py-0.5 rounded border border-blue-200 shadow-2xs hover:bg-blue-50 transition-colors"
          >
            <Plus className="w-3 h-3" />
            Add Check
          </button>
        )}
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
              <th className="py-1.5 px-3 text-left border-r border-slate-200">Bank / Payee</th>
              <th className="py-1.5 px-3 text-left border-r border-slate-200 w-28">Check No.</th>
              <th className="py-1.5 px-3 text-right w-28">Amount (₱)</th>
              {!readOnly && <th className="py-1.5 px-2 text-center w-10"></th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {checks.length === 0 ? (
              <tr>
                <td
                  colSpan={readOnly ? 3 : 4}
                  className="py-6 text-center text-slate-400 italic font-medium"
                >
                  No checks on hand recorded.
                </td>
              </tr>
            ) : (
              checks.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-1 px-2 border-r border-slate-200">
                    {readOnly ? (
                      <span className="font-medium text-slate-700">{item.bankPayee || "-"}</span>
                    ) : (
                      <input
                        type="text"
                        value={item.bankPayee}
                        placeholder={defaultBank || "Bank / Payee"}
                        onChange={(e) => handleFieldChange(idx, "bankPayee", e.target.value)}
                        className="w-full py-0.5 px-2 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium text-slate-800"
                      />
                    )}
                  </td>
                  <td className="py-1 px-2 border-r border-slate-200">
                    {readOnly ? (
                      <span className="font-medium text-slate-700">{item.checkNo || "-"}</span>
                    ) : (
                      <input
                        type="text"
                        value={item.checkNo}
                        placeholder="000123"
                        onChange={(e) => handleFieldChange(idx, "checkNo", e.target.value)}
                        className="w-full py-0.5 px-2 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
                      />
                    )}
                  </td>
                  <td className="py-1 px-2 text-right">
                    {readOnly ? (
                      <span className="font-semibold text-slate-800">
                        {Number(item.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    ) : (
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.amount === 0 ? "" : item.amount}
                        placeholder="0.00"
                        onChange={(e) => handleFieldChange(idx, "amount", e.target.value)}
                        className="w-full text-right py-0.5 px-2 border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold text-slate-800"
                      />
                    )}
                  </td>
                  {!readOnly && (
                    <td className="py-1 px-1 text-center">
                      <button
                        type="button"
                        onClick={() => handleRemoveCheck(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 transition-colors"
                        title="Remove row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-sky-50/70 border-t-2 border-slate-300 font-bold text-slate-900 px-3 py-2.5 flex items-center justify-between">
        <span>Total Checks On Hand</span>
        <span className="text-blue-900 font-extrabold text-sm">
          ₱{totalChecksOnHand.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>
    </div>
  );
}
