import { Calendar } from "lucide-react";
import type { RecurringScheduleItem } from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

interface RecurringTransactionsSchedulePreviewCardProps {
  upcomingSchedules: RecurringScheduleItem[];
  currency: string;
}

export function RecurringTransactionsSchedulePreviewCard({
  upcomingSchedules,
  currency,
}: RecurringTransactionsSchedulePreviewCardProps) {
  return (
    <div
      id="schedule-preview-card"
      className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center gap-2 border-b border-darknavy/10 pb-3">
        <Calendar className="h-4 w-4 text-blue-600" />
        <h2 className="text-sm font-bold text-darknavy">Schedule Preview</h2>
      </div>
      <p className="mt-2 text-xs text-darknavy/60">
        Next 3 local preview dates. No document is generated.
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-darknavy/10 text-[11px] font-semibold text-darknavy/60">
              <th className="pb-2 pr-2">#</th>
              <th className="pb-2 pr-3">Run Date</th>
              <th className="pb-2 pr-3">Transaction Date</th>
              <th className="pb-2">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-darknavy/5 font-medium text-darknavy">
            {upcomingSchedules.length === 0 && <tr><td colSpan={4} className="py-5 text-center text-darknavy/60">Choose a valid schedule with an upcoming date.</td></tr>}
            {upcomingSchedules.slice(0, 3).map((item, index) => (
              <tr key={item.id || index}>
                <td className="py-2.5 pr-2 text-darknavy/60">{item.runNumber}</td>
                <td className="py-2.5 pr-3 font-semibold text-darknavy">{item.runDate}</td>
                <td className="py-2.5 pr-3 text-darknavy/70">{item.transactionDate}</td>
                <td className="py-2.5 font-semibold text-darknavy">
                  {formatCurrency(item.amount, currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
