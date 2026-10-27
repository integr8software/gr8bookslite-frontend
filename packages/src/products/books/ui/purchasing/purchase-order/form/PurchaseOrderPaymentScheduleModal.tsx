"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Plus, RotateCcw, X } from "lucide-react";
import {
  createPurchaseOrderId,
  formatPurchaseOrderAmount,
  generateDefaultPaymentSchedule,
  roundPurchaseOrderMoney,
  type PurchaseOrderTermScheduleContext,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import type { PaymentScheduleItem } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import { PaymentScheduleTable } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/form/PaymentScheduleTable";

type PurchaseOrderPaymentScheduleModalProps = {
  availableTerms?: PurchaseOrderTermScheduleContext[];
  currencyCode?: string;
  isOpen: boolean;
  isReadonly: boolean;
  poDate: string;
  schedules: PaymentScheduleItem[];
  termId?: string;
  termsOfPayment: string;
  totalAmount: number;
  totalAmountLabel?: string;
  onClose: () => void;
  onSave: (schedules: PaymentScheduleItem[]) => void;
};

export function PurchaseOrderPaymentScheduleModal(props: PurchaseOrderPaymentScheduleModalProps) {
  return props.isOpen ? <PurchaseOrderPaymentScheduleModalInner {...props} /> : null;
}

function PurchaseOrderPaymentScheduleModalInner({
  availableTerms = [],
  currencyCode = "PHP",
  isReadonly,
  onClose,
  onSave,
  poDate,
  schedules,
  termId = "",
  termsOfPayment,
  totalAmount,
  totalAmountLabel = "Total PO Amount",
}: PurchaseOrderPaymentScheduleModalProps) {
  const [items, setItems] = useState<PaymentScheduleItem[]>(() => {
    const defaults = generateDefaultPaymentSchedule(poDate, termId || termsOfPayment, totalAmount, availableTerms);
    return schedules.length > 1 || (schedules.length === 1 && defaults.length === 1) ? schedules : defaults;
  });

  const totalPercentage = useMemo(() => items.reduce((sum, item) => sum + Number(item.percentage || 0), 0), [items]);
  const totalScheduled = useMemo(() => items.reduce((sum, item) => sum + Number(item.amount || 0), 0), [items]);
  const remaining = roundPurchaseOrderMoney(totalAmount - totalScheduled);
  const isBalanced = Math.abs(totalPercentage - 100) < 0.01;

  const portalElement = typeof document === "undefined" ? null : document.body;
  if (!portalElement) return null;

  const addRow = () =>
    setItems((current) => {
      const percentage = Math.max(0, 100 - totalPercentage);
      const no = current.length + 1;
      return [
        ...current,
        {
          id: createPurchaseOrderId("sched"),
          installmentNo: no,
          dueDate: poDate || new Date().toISOString().slice(0, 10),
          percentage,
          amount: roundPurchaseOrderMoney((totalAmount * percentage) / 100),
          remarks: `Installment #${no}`,
        },
      ];
    });

  const removeRow = (id: string) =>
    setItems((current) => current.filter((item) => item.id !== id).map((item, index) => ({ ...item, installmentNo: index + 1 })));

  const resetRows = () => setItems(generateDefaultPaymentSchedule(poDate, termId || termsOfPayment, totalAmount, availableTerms));

  return createPortal(
    <div
      role="presentation"
      className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-950/35 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-schedule-modal-title"
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-darknavy/10 px-6 py-4">
          <div className="flex items-center ">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 id="payment-schedule-modal-title" className="text-base font-bold text-darknavy">
                  Payment Schedule
                </h2>
                <span className="inline-flex items-center rounded-full bg-skyblue/10 px-2.5 py-0.5 text-xs font-semibold text-skyblue">
                  {termsOfPayment || "Custom Terms"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-darknavy/60">
                {totalAmountLabel}: <strong className="font-mono font-bold text-darknavy">{currencyCode} {formatPurchaseOrderAmount(totalAmount)}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-darknavy/45 transition hover:bg-darknavy/5 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/30"
            aria-label="Close"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Action Toolbar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {!isReadonly && (
                <>
                  <button
                    type="button"
                    onClick={addRow}
                    className="inline-flex items-center gap-1.5 rounded-md bg-skyblue px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-skyblue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Installment
                  </button>
                  <button
                    type="button"
                    onClick={resetRows}
                    className="inline-flex items-center gap-1.5 rounded-md border border-darknavy/15 bg-white px-3 py-1.5 text-xs font-semibold text-darknavy/75 shadow-xs transition hover:bg-darknavy/5 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset to Terms
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold tabular-nums ${
                  isBalanced
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                    : "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20"
                }`}
              >
                {totalPercentage.toFixed(2)}% Scheduled
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-darknavy/10 bg-slate-50 px-2.5 py-1 text-xs font-medium text-darknavy/70">
                <span>Balance:</span>
                <strong className={`font-mono font-bold ${Math.abs(remaining) < 0.01 ? "text-darknavy" : "text-coralpink"}`}>
                  PHP {formatPurchaseOrderAmount(remaining)}
                </strong>
              </span>
            </div>
          </div>

          {/* Payment Schedule Table */}
          <PaymentScheduleTable items={items} isReadonly={isReadonly} onChange={setItems} onRemove={removeRow} totalAmount={totalAmount} />
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-2.5 border-t border-darknavy/10 bg-offwhite/50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 min-w-24 items-center justify-center rounded-md border border-darknavy/15 bg-white px-4 text-xs font-semibold text-darknavy shadow-xs transition hover:bg-darknavy/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/30 sm:text-sm"
          >
            {isReadonly ? "Close" : "Cancel"}
          </button>
          {!isReadonly && (
            <button
              type="button"
              onClick={() => {
                onSave(items);
                onClose();
              }}
              className="inline-flex h-9 min-w-28 items-center justify-center rounded-md bg-skyblue px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-skyblue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 sm:text-sm"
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
