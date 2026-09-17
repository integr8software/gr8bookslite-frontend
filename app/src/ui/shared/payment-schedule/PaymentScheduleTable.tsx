"use client";

import type { PaymentScheduleItem } from "@/app/src/types/modules/purchasing/purchase-order/PurchaseOrderTypes";
import { MoneyNumberField, parseMoneyNumberInput } from "@/app/src/ui/shared/money/MoneyNumberField";

type PaymentScheduleTableProps = {
  items: PaymentScheduleItem[];
  isReadonly?: boolean;
  onChange: (items: PaymentScheduleItem[]) => void;
  onRemove?: (id: string) => void;
};

export function PaymentScheduleTable({ items, isReadonly = false, onChange, onRemove }: PaymentScheduleTableProps) {
  const totalPercentage = items.reduce((sum, item) => sum + (Number(item.percentage) || 0), 0);
  const totalAmount = items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const update = (id: string, changes: Partial<PaymentScheduleItem>) => onChange(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  return (
    <div className="overflow-x-auto rounded-lg border border-darknavy/10">
      <table className="w-full text-left text-sm text-darknavy">
        <thead className="border-b border-darknavy/10 bg-offwhite/70 text-xs font-semibold uppercase text-darknavy/70">
          <tr><th className="w-16 px-4 py-3 text-center">#</th><th className="w-40 px-4 py-3">Due Date</th><th className="w-28 px-4 py-3 text-right">Percentage</th><th className="w-40 px-4 py-3 text-right">Amount (PHP)</th><th className="px-4 py-3">Remarks</th>{!isReadonly && <th className="w-16 px-4 py-3">Action</th>}</tr>
        </thead>
        <tbody className="divide-y divide-darknavy/10 bg-white">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-4 py-2 text-center text-xs font-semibold">{item.installmentNo}</td>
              <td className="px-4 py-2"><input type="date" value={item.dueDate} disabled={isReadonly} onChange={(e) => update(item.id, { dueDate: e.target.value })} className="h-9 w-full rounded-md border border-darknavy/15 px-2 text-xs disabled:bg-offwhite/45" /></td>
              <td className="px-4 py-2"><input type="number" min="0" value={item.percentage || ""} disabled={isReadonly} onChange={(e) => { const percentage = Math.max(0, Number(e.target.value) || 0); update(item.id, { percentage, amount: Math.round((items.reduce((s, i) => s + Number(i.amount || 0), 0) * percentage / 100) * 100) / 100 }); }} className="h-9 w-full rounded-md border border-darknavy/15 px-2 text-right text-xs disabled:bg-offwhite/45" /></td>
              <td className="px-4 py-2"><MoneyNumberField value={String(item.amount ?? "")} readOnly={isReadonly} onValueChange={(value) => { const amount = Math.max(0, parseMoneyNumberInput(value)); const base = items.reduce((s, i) => s + Number(i.amount || 0), 0); update(item.id, { amount, percentage: base ? (amount / base) * 100 : 0 }); }} className="h-9 w-full rounded-md border border-darknavy/15 px-2 text-right text-xs" /></td>
              <td className="px-4 py-2"><input value={item.remarks} disabled={isReadonly} onChange={(e) => update(item.id, { remarks: e.target.value })} className="h-9 w-full rounded-md border border-darknavy/15 px-2 text-xs disabled:bg-offwhite/45" /></td>
              {!isReadonly && <td className="px-4 py-2 text-center"><button type="button" onClick={() => onRemove?.(item.id)} className="text-coralpink">×</button></td>}
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-darknavy/15 bg-offwhite/80 text-xs font-bold"><tr><td className="px-4 py-3">Totals</td><td /><td className="px-4 py-3 text-right">{totalPercentage.toFixed(2)}%</td><td className="px-4 py-3 text-right">PHP {totalAmount.toFixed(2)}</td><td colSpan={isReadonly ? 1 : 2} /></tr></tfoot>
      </table>
    </div>
  );
}
