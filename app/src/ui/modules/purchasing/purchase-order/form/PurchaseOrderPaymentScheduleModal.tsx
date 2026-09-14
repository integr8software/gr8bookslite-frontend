"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarClock, Plus, RotateCcw, Trash2, X } from "lucide-react";
import {
  createPurchaseOrderId,
  formatPurchaseOrderAmount,
  generateDefaultPaymentSchedule,
  roundPurchaseOrderMoney,
  type PurchaseOrderTermScheduleContext,
} from "@/app/src/data/modules/purchasing/purchase-order/PurchaseOrderData";
import type { PaymentScheduleItem } from "@/app/src/types/modules/purchasing/purchase-order/PurchaseOrderTypes";
import { MoneyNumberField, parseMoneyNumberInput } from "@/app/src/ui/shared/money/MoneyNumberField";

type PurchaseOrderPaymentScheduleModalProps = {
  availableTerms?: PurchaseOrderTermScheduleContext[];
  isOpen: boolean;
  isReadonly: boolean;
  poDate: string;
  schedules: PaymentScheduleItem[];
  termId?: string;
  termsOfPayment: string;
  totalAmount: number;
  onClose: () => void;
  onSave: (schedules: PaymentScheduleItem[]) => void;
};

export function PurchaseOrderPaymentScheduleModal(props: PurchaseOrderPaymentScheduleModalProps) {
  if (!props.isOpen) return null;
  return <PurchaseOrderPaymentScheduleModalInner {...props} />;
}

function PurchaseOrderPaymentScheduleModalInner({
  availableTerms = [],
  isReadonly,
  onClose,
  onSave,
  poDate,
  schedules,
  termId = "",
  termsOfPayment,
  totalAmount,
}: PurchaseOrderPaymentScheduleModalProps) {
  const [items, setItems] = useState<PaymentScheduleItem[]>(() => {
    const defaultList = generateDefaultPaymentSchedule(
      poDate,
      termId || termsOfPayment,
      totalAmount,
      availableTerms,
    );
    if (schedules && schedules.length > 1) {
      const hasZeroAmounts = schedules.every((s) => Number(s.amount) === 0);
      if (hasZeroAmounts && totalAmount > 0) {
        return schedules.map((s, idx) => {
          if (idx === schedules.length - 1) {
            const prevSum = schedules.slice(0, -1).reduce(
              (sum, prev) => sum + roundPurchaseOrderMoney(totalAmount * ((Number(prev.percentage) || 0) / 100)),
              0,
            );
            return { ...s, amount: roundPurchaseOrderMoney(totalAmount - prevSum) };
          }
          return {
            ...s,
            amount: roundPurchaseOrderMoney(totalAmount * ((Number(s.percentage) || 0) / 100)),
          };
        });
      }
      return schedules;
    }
    if (schedules && schedules.length === 1 && defaultList.length === 1) {
      return schedules;
    }
    return defaultList;
  });

  const totalScheduledPercentage = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item.percentage) || 0), 0),
    [items],
  );

  const totalScheduledAmount = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [items],
  );

  const remainingBalance = Math.round((totalAmount - totalScheduledAmount + Number.EPSILON) * 100) / 100;
  const isPercentageBalanced = Math.abs(totalScheduledPercentage - 100) < 0.01;

  const portalElement = typeof document === "undefined" ? null : document.body;
  if (!portalElement) return null;

  function handleAddRow() {
    const nextNo = items.length + 1;
    const remainingPct = Math.max(0, 100 - totalScheduledPercentage);
    const nextAmount = Math.max(0, Math.round((totalAmount * (remainingPct / 100) + Number.EPSILON) * 100) / 100);

    setItems([
      ...items,
      {
        id: createPurchaseOrderId("sched"),
        installmentNo: nextNo,
        dueDate: poDate || new Date().toISOString().slice(0, 10),
        percentage: remainingPct,
        amount: nextAmount,
        remarks: `Installment #${nextNo}`,
      },
    ]);
  }

  function handleRemoveRow(id: string) {
    const next = items.filter((item) => item.id !== id);
    setItems(next.map((item, index) => ({ ...item, installmentNo: index + 1 })));
  }

  function handleUpdatePercentage(id: string, percentage: number) {
    const validPct = Math.max(0, percentage);
    const calculatedAmount = Math.round((totalAmount * (validPct / 100) + Number.EPSILON) * 100) / 100;

    setItems(
      items.map((item) =>
        item.id === id ? { ...item, percentage: validPct, amount: calculatedAmount } : item,
      ),
    );
  }

  function handleUpdateAmount(id: string, amount: number) {
    const validAmount = Math.max(0, amount);
    const calculatedPct = totalAmount > 0 ? (validAmount / totalAmount) * 100 : 0;

    setItems(
      items.map((item) =>
        item.id === id ? { ...item, amount: validAmount, percentage: calculatedPct } : item,
      ),
    );
  }

  function handleResetFromTerms() {
    setItems(
      generateDefaultPaymentSchedule(
        poDate,
        termId || termsOfPayment,
        totalAmount,
        availableTerms,
      ),
    );
  }

  function handleSave() {
    onSave(items);
    onClose();
  }

  return createPortal(
    <div
      role="presentation"
      className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/35 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-schedule-modal-title"
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/20 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-darknavy/10 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-skyblue" />
              <h2 id="payment-schedule-modal-title" className="text-lg font-bold text-darknavy">
                Payment Schedule
              </h2>
            </div>
            <p className="mt-1 text-xs text-darknavy/60">
              Terms: <span className="font-semibold text-darknavy">{termsOfPayment || "Not specified"}</span> · Total PO Net Amount:{" "}
              <span className="font-semibold text-darknavy">PHP {formatPurchaseOrderAmount(totalAmount)}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-darknavy/50 transition hover:bg-darknavy/5 hover:text-darknavy"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {!isReadonly && (
                <>
                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-darknavy/15 bg-white px-3 py-1.5 text-xs font-semibold text-darknavy transition hover:bg-offwhite shadow-sm"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Installment
                  </button>
                  <button
                    type="button"
                    onClick={handleResetFromTerms}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-darknavy/15 bg-white px-3 py-1.5 text-xs font-semibold text-darknavy/70 transition hover:bg-offwhite shadow-sm"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset to Terms
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isPercentageBalanced
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {isPercentageBalanced ? "100% Scheduled" : `${totalScheduledPercentage}% Scheduled`}
              </span>
              {Math.abs(remainingBalance) > 0.01 && (
                <span className="text-xs text-coralpink font-semibold">
                  Balance: PHP {formatPurchaseOrderAmount(remainingBalance)}
                </span>
              )}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-darknavy/10">
            <table className="w-full text-left text-sm text-darknavy">
              <thead className="border-b border-darknavy/10 bg-offwhite/70 text-xs font-semibold uppercase text-darknavy/70">
                <tr>
                  <th className="w-16 px-4 py-3 text-center">#</th>
                  <th className="w-40 px-4 py-3">Due Date</th>
                  <th className="w-28 px-4 py-3 text-right">Percentage</th>
                  <th className="w-40 px-4 py-3 text-right">Amount (PHP)</th>
                  <th className="px-4 py-3">Remarks</th>
                  {!isReadonly && <th className="w-16 px-4 py-3 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-darknavy/10 bg-white">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={isReadonly ? 5 : 6} className="py-8 text-center text-xs text-darknavy/50">
                      No payment installments defined. Click &quot;Add Installment&quot; or &quot;Reset to Terms&quot;.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id} className="hover:bg-offwhite/30 transition">
                      <td className="px-4 py-2 text-center font-semibold text-xs text-darknavy/60">
                        {item.installmentNo}
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="date"
                          value={item.dueDate}
                          disabled={isReadonly}
                          onChange={(e) =>
                            setItems(
                              items.map((i) => (i.id === item.id ? { ...i, dueDate: e.target.value } : i)),
                            )
                          }
                          className="h-9 w-full rounded-md border border-darknavy/15 px-2.5 text-xs font-medium text-darknavy outline-none focus:border-skyblue focus:ring-1 focus:ring-skyblue disabled:bg-offwhite/45"
                        />
                      </td>
                      <td className="px-4 py-2 text-right">
                        <div className="relative inline-flex w-full items-center">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="any"
                            value={item.percentage ? roundPurchaseOrderMoney(item.percentage) : ""}
                            disabled={isReadonly}
                            onChange={(e) => handleUpdatePercentage(item.id, Number(e.target.value) || 0)}
                            className="h-9 w-full rounded-md border border-darknavy/15 pr-6 pl-2.5 text-right text-xs font-medium text-darknavy outline-none focus:border-skyblue focus:ring-1 focus:ring-skyblue disabled:bg-offwhite/45"
                          />
                          <span className="pointer-events-none absolute right-2 text-xs font-semibold text-darknavy/40">
                            %
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <MoneyNumberField
                          value={String(item.amount ?? "")}
                          readOnly={isReadonly}
                          onValueChange={(val) => handleUpdateAmount(item.id, parseMoneyNumberInput(val))}
                          className="h-9 w-full rounded-md border border-darknavy/15 px-2.5 text-right text-xs font-medium text-darknavy tabular-nums outline-none focus:border-skyblue focus:ring-1 focus:ring-skyblue disabled:bg-offwhite/45"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          value={item.remarks}
                          disabled={isReadonly}
                          placeholder="e.g. Downpayment, Upon delivery, Net 30"
                          onChange={(e) =>
                            setItems(
                              items.map((i) => (i.id === item.id ? { ...i, remarks: e.target.value } : i)),
                            )
                          }
                          className="h-9 w-full rounded-md border border-darknavy/15 px-2.5 text-xs font-medium text-darknavy outline-none focus:border-skyblue focus:ring-1 focus:ring-skyblue disabled:bg-offwhite/45"
                        />
                      </td>
                      {!isReadonly && (
                        <td className="px-4 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(item.id)}
                            className="rounded p-1 text-darknavy/40 hover:bg-rose-50 hover:text-coralpink transition"
                            title="Remove installment"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="border-t-2 border-darknavy/15 bg-offwhite/80 font-bold text-xs text-darknavy">
                <tr>
                  <td className="px-4 py-3 text-center">Totals</td>
                  <td className="px-4 py-3" />
                  <td className="px-4 py-3 text-right tabular-nums">{totalScheduledPercentage.toFixed(2)}%</td>
                  <td className="px-4 py-3 text-right tabular-nums">PHP {formatPurchaseOrderAmount(totalScheduledAmount)}</td>
                  <td colSpan={isReadonly ? 1 : 2} className="px-4 py-3 text-xs text-darknavy/60 font-medium">
                    {Math.abs(remainingBalance) < 0.01 ? "Fully allocated" : `Remaining: PHP ${formatPurchaseOrderAmount(remainingBalance)}`}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-darknavy/10 bg-offwhite/40 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-darknavy/20 px-4 py-2 text-sm font-semibold text-darknavy transition hover:bg-white shadow-sm"
          >
            {isReadonly ? "Close" : "Cancel"}
          </button>
          {!isReadonly && (
            <button
              type="button"
              onClick={handleSave}
              className="rounded-lg bg-skyblue px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-skyblue/90"
            >
              Save Schedule
            </button>
          )}
        </div>
      </section>
    </div>,
    portalElement,
  );
}
