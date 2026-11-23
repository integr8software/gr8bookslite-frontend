"use client";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

import React, { useEffect, useState } from "react";
import { Check, Loader2, Search, X } from "lucide-react";
import type { PettyCashCountVoucherItem } from "@gr8books/frontend/products/books/types/cash-disbursement/count-sheet/CountSheetTypes";
import { fetchUnreimbursedPcvs, fetchUnreimbursedRevolvingFunds } from "@gr8books/frontend/products/books/services/cash-disbursement/count-sheet/CountSheetApi";

type UnreimbursedPcvModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (selectedVouchers: PettyCashCountVoucherItem[]) => void;
  alreadySelectedPcvNos?: string[];
  fundType: "PETTY_CASH" | "REVOLVING_FUND";
};

export function UnreimbursedPcvModal({
  isOpen,
  onClose,
  onSelect,
  alreadySelectedPcvNos = [],
  fundType,
}: UnreimbursedPcvModalProps) {
  const isRevolving = fundType === "REVOLVING_FUND";
  const voucherLabel = isRevolving ? "Revolving Fund" : "Petty Cash Voucher";
  const numberLabel = isRevolving ? "RF No." : "PCV No.";
  const [loading, setLoading] = useState(false);
  const [candidates, setCandidates] = useState<PettyCashCountVoucherItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setLoading(true);

    (isRevolving ? fetchUnreimbursedRevolvingFunds(search) : fetchUnreimbursedPcvs(search))
      .then((res) => {
        if (!isMounted) return;
        setCandidates(res.records || []);
        // Pre-select ones already in the count sheet
        const initial = new Set<string>();
        (res.records || []).forEach((r) => {
          if (alreadySelectedPcvNos.includes(r.pcvNo)) {
            initial.add(r.pcvNo);
          }
        });
        setSelectedIds(initial);
      })
      .catch((err) => {
        console.error("Failed to fetch unreimbursed PCVs", err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, search, alreadySelectedPcvNos, isRevolving]);

  if (!isOpen) return null;

  const handleToggle = (pcvNo: string) => {
    const next = new Set(selectedIds);
    if (next.has(pcvNo)) {
      next.delete(pcvNo);
    } else {
      next.add(pcvNo);
    }
    setSelectedIds(next);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(candidates.map((c) => c.pcvNo)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleConfirm = () => {
    const selected = candidates.filter((c) => selectedIds.has(c.pcvNo));
    onSelect(selected);
    onClose();
  };

  const isAllSelected = candidates.length > 0 && selectedIds.size === candidates.length;
  const totalSelectedAmount = candidates
    .filter((c) => selectedIds.has(c.pcvNo))
    .reduce((sum, c) => sum + (c.amount || 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-lg shadow-xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Select Outstanding {voucherLabel}s</h2>
            <p className="text-xs text-slate-500">Pick unreimbursed vouchers to include in the count sheet.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-200/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Toolbar */}
        <div className="p-3 border-b border-slate-100 bg-white flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder={`Search by ${numberLabel}, payee, or particulars...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
            />
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-auto p-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              <span className="text-xs">Loading pending vouchers...</span>
            </div>
          ) : candidates.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs italic">
              No unreplenished {voucherLabel}s found.
            </div>
          ) : (
            <table className="w-full text-xs border border-slate-200 rounded overflow-hidden">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                <tr>
                  <th className="py-2 px-3 text-center w-10">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="py-2 px-3 text-left font-semibold">{numberLabel}</th>
                  <th className="py-2 px-3 text-left font-semibold w-24">Date</th>
                  <th className="py-2 px-3 text-left font-semibold">Payee / Particulars</th>
                  <th className="py-2 px-3 text-right font-semibold w-28">Amount (₱)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {candidates.map((item) => {
                  const isChecked = selectedIds.has(item.pcvNo);
                  return (
                    <tr
                      key={item.pcvNo}
                      onClick={() => handleToggle(item.pcvNo)}
                      className={`cursor-pointer transition-colors ${
                        isChecked ? "bg-blue-50/60" : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="py-2 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggle(item.pcvNo)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="py-2 px-3 font-semibold text-blue-900">{item.pcvNo}</td>
                      <td className="py-2 px-3 text-slate-600">{formatTransactionDisplayDate(item.pcvDate) || "-"}</td>
                      <td className="py-2 px-3 text-slate-800">{item.payeeParticulars || "-"}</td>
                      <td className="py-2 px-3 text-right font-semibold text-slate-900">
                        {Number(item.amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-200 bg-slate-50">
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{selectedIds.size}</span> vouchers selected &bull; Total:{" "}
            <span className="font-bold text-blue-900">
              ₱{totalSelectedAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 rounded border border-slate-300 bg-white hover:bg-slate-50 shadow-2xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-1 px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded shadow-2xs transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              Apply Selected Vouchers
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
