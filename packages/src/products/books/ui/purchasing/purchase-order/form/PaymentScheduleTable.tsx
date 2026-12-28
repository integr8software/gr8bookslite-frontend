"use client";

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { roundPurchaseOrderMoney } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import type { PaymentScheduleItem } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export type PaymentScheduleTableProps = {
  currencyCode?: string;
  items: PaymentScheduleItem[];
  isReadonly?: boolean;
  totalAmount?: number;
  onChange: (items: PaymentScheduleItem[]) => void;
  onRemove?: (id: string) => void;
};

const inputControlClassName =
  "h-9 w-full rounded-md border border-darknavy/15 bg-white px-3 text-xs sm:text-sm font-medium text-darknavy shadow-xs placeholder:text-darknavy/35 outline-none transition focus:border-skyblue focus:ring-2 focus:ring-skyblue/20 disabled:cursor-not-allowed disabled:bg-offwhite/70 disabled:text-darknavy/50 disabled:shadow-none";

export function getPaymentScheduleProgress(items: PaymentScheduleItem[], expectedTotal?: number) {
  const amount = roundPurchaseOrderMoney(items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0));
  if (!expectedTotal || expectedTotal <= 0) {
    const percentage = items.reduce((sum, item) => sum + (Number(item.percentage) || 0), 0);
    return { amount, percentage, isBalanced: Math.abs(percentage - 100) < 0.01 };
  }
  return { amount, percentage: (amount / expectedTotal) * 100, isBalanced: Math.abs(expectedTotal - amount) < 0.005 };
}

export function PaymentScheduleTable({
  currencyCode = "PHP",
  items,
  isReadonly = false,
  totalAmount: expectedTotalAmount,
  onChange,
  onRemove,
}: PaymentScheduleTableProps) {
  const { amount: totalAmount, percentage: totalPercentage, isBalanced } = getPaymentScheduleProgress(items, expectedTotalAmount);

  const update = (id: string, changes: Partial<PaymentScheduleItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  };

  const handlePercentageChange = (id: string, rawValue: string) => {
    const percentage = Math.max(0, Number(rawValue) || 0);
    const changes: Partial<PaymentScheduleItem> = { percentage };

    if (expectedTotalAmount !== undefined && expectedTotalAmount > 0) {
      changes.amount = roundPurchaseOrderMoney((expectedTotalAmount * percentage) / 100);
    }

    update(id, changes);
  };

  const handleAmountChange = (id: string, rawValue: string) => {
    const amount = Math.max(0, parseMoneyNumberInput(rawValue));
    if (amount === items.find((item) => item.id === id)?.amount) return;
    const changes: Partial<PaymentScheduleItem> = { amount };

    if (expectedTotalAmount !== undefined && expectedTotalAmount > 0) {
      changes.percentage = Number(((amount / expectedTotalAmount) * 100).toFixed(2));
    }

    update(id, changes);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[660px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-darknavy/10 bg-slate-50/90 text-xs font-semibold text-darknavy/70">
              <th scope="col" className="w-16 px-4 py-3 text-center">
                #
              </th>
              <th scope="col" className="w-48 px-3 py-3 text-left">
                Due Date
              </th>
              <th scope="col" className="w-40 px-3 py-3 text-left">
                Percentage
              </th>
              <th scope="col" className="w-48 px-3 py-3 text-left">
                Amount ({currencyCode})
              </th>
              <th scope="col" className="min-w-[160px] px-3 py-3 text-left">
                Remarks
              </th>
              {!isReadonly && (
                <th scope="col" className="w-14 px-3 py-3 text-center">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-darknavy/8 bg-white">
            {items.length === 0 ? (
              <tr>
                <td colSpan={isReadonly ? 5 : 6} className="px-6 py-12 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-darknavy/5 text-darknavy/40">
                    <CalendarDays className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-darknavy">No payment schedule rows yet</p>
                  <p className="mt-1 text-xs text-darknavy/55">
                    Click &ldquo;Add Installment&rdquo; or reset to payment terms to generate schedule entries.
                  </p>
                </td>
              </tr>
            ) : (
              items.map((item, index) => {
                const isDownpayment = item.remarks.trim().toLowerCase().includes("downpayment");
                const isLast = index === items.length - 1;

                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isDownpayment
                        ? "bg-skyblue/[0.04] hover:bg-skyblue/[0.08]"
                        : isLast
                          ? "bg-emerald-50/[0.2] hover:bg-emerald-50/[0.35]"
                          : "hover:bg-slate-50/75"
                    }`}
                  >
                    {/* Installment # */}
                    <td className="px-4 py-2.5 text-center align-middle">
                      <div className="flex flex-col items-center justify-center">
                        <span
                          className={`inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 text-xs font-bold ${
                            isDownpayment
                              ? "bg-skyblue text-white shadow-xs"
                              : "bg-darknavy/5 text-darknavy/75"
                          }`}
                        >
                          {item.installmentNo}
                        </span>
                        {isDownpayment && (
                          <span className="mt-0.5 text-[9px] font-bold uppercase tracking-tight text-skyblue">
                            DP
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Due Date */}
                    <td className="px-3 py-2.5 align-middle">
                      <input
                        type="date"
                        value={item.dueDate}
                        disabled={isReadonly}
                        onChange={(event) => update(item.id, { dueDate: event.target.value })}
                        className={inputControlClassName}
                      />
                    </td>

                    {/* Percentage */}
                    <td className="px-3 py-2.5 align-middle">
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          value={item.percentage === 0 ? "" : item.percentage}
                          disabled={isReadonly}
                          placeholder="0.00"
                          onChange={(event) => handlePercentageChange(item.id, event.target.value)}
                          className={`${inputControlClassName} pr-7 text-right font-mono tabular-nums`}
                        />
                        <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs font-bold text-darknavy/40">
                          %
                        </span>
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="px-3 py-2.5 align-middle">
                      <div className="relative">
                        <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-xs font-semibold text-darknavy/40">
                          {currencyCode === "PHP" ? "₱" : null}
                        </span>
                        <MoneyNumberField
                          value={String(item.amount ?? "")}
                          disabled={isReadonly}
                          placeholder="0.00"
                          onValueChange={(val) => handleAmountChange(item.id, val)}
                          className={`${inputControlClassName} pl-6 text-right font-mono tabular-nums`}
                        />
                      </div>
                    </td>

                    {/* Remarks */}
                    <td className="px-3 py-2.5 align-middle">
                      <input
                        type="text"
                        value={item.remarks}
                        disabled={isReadonly}
                        placeholder="e.g. Downpayment, Milestone 1..."
                        onChange={(event) => update(item.id, { remarks: event.target.value })}
                        className={inputControlClassName}
                      />
                    </td>

                    {/* Remove Action */}
                    {!isReadonly && (
                      <td className="px-3 py-2.5 text-center align-middle">
                        <button
                          type="button"
                          onClick={() => onRemove?.(item.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-darknavy/40 transition hover:bg-coralpink/10 hover:text-coralpink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coralpink/30"
                          title={`Remove installment ${item.installmentNo}`}
                          aria-label={`Remove installment ${item.installmentNo}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>

          {/* Aligned Summary Footer */}
          {items.length > 0 && (
            <tfoot className="border-t-2 border-darknavy/10 bg-slate-50/90 text-darknavy">
              <tr>
                <td colSpan={2} className="px-4 py-3 align-middle">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-darknavy/70">
                      Total Schedule
                    </span>
                    <span className="inline-flex items-center rounded-full bg-darknavy/5 px-2 py-0.5 text-[11px] font-semibold text-darknavy/65">
                      {items.length} {items.length === 1 ? "row" : "rows"}
                    </span>
                  </div>
                </td>

                {/* Percentage Total */}
                <td className="px-3 py-3 text-left align-middle">
                  <div className="flex flex-col items-start">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold tabular-nums ${
                        isBalanced
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                          : "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20"
                      }`}
                    >
                      {totalPercentage.toFixed(2)}%
                    </span>
                    {!isBalanced && (
                      <span className="mt-0.5 text-[10px] font-semibold text-amber-600">
                        {totalPercentage < 100
                          ? `${(100 - totalPercentage).toFixed(2)}% left`
                          : `${(totalPercentage - 100).toFixed(2)}% over`}
                      </span>
                    )}
                  </div>
                </td>

                {/* Amount Total */}
                <td className="px-3 py-3 text-left align-middle">
                  <div className="flex flex-col items-start">
                    <span className="font-mono text-sm font-bold tabular-nums text-darknavy">
                      {currencyCode} {totalAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    {expectedTotalAmount !== undefined && (
                      <span className="mt-0.5 text-[10px] font-semibold text-darknavy/50">
                        {Math.abs(expectedTotalAmount - totalAmount) < 0.01
                          ? "Fully balanced"
                          : `Diff: ${currencyCode} ${Math.abs(expectedTotalAmount - totalAmount).toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`}
                      </span>
                    )}
                  </div>
                </td>

                {/* Remarks & Status */}
                <td colSpan={isReadonly ? 1 : 2} className="px-3 py-3 align-middle">
                  {isBalanced ? (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>100% Scheduled</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-amber-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{expectedTotalAmount ? "Must equal the total amount" : "Must equal 100%"}</span>
                    </div>
                  )}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
