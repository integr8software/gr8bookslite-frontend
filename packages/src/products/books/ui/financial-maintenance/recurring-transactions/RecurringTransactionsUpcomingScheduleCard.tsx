"use client";

import { Calendar } from "lucide-react";
import type { RecurringScheduleItem } from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

interface RecurringTransactionsUpcomingScheduleCardProps {
  schedules: RecurringScheduleItem[];
  currency?: string;
}

function formatPhpAmount(amount: number): string {
  return `PHP ${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function RecurringTransactionsUpcomingScheduleCard({
  schedules,
}: RecurringTransactionsUpcomingScheduleCardProps) {
  return (
    <div className="flex h-full flex-col justify-between rounded-md border border-darknavy/10 bg-white p-4 shadow-xs">
      <div>
        {/* Header */}
        <div className="flex h-9 items-center justify-between border-b border-darknavy/10 pb-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-darknavy">Upcoming Schedule (Next 3 Runs)</h2>
          </div>
          <button
            type="button"
            className="text-xs font-semibold text-blue-600 hover:underline"
            onClick={() => {}}
          >
            View All Schedules
          </button>
        </div>

        {/* Schedule Table */}
        <div className="mt-2.5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-darknavy/10 text-[11px] font-semibold text-darknavy/60">
                <th className="pb-2 pr-2 w-8">#</th>
                <th className="pb-2 pr-4">Run Date</th>
                <th className="pb-2 pr-4">Transaction Date</th>
                <th className="pb-2 pr-4">Amount</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-darknavy/5 font-medium text-darknavy">
              {schedules.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-xs text-darknavy/40">
                    No upcoming runs scheduled.
                  </td>
                </tr>
              ) : (
                schedules.slice(0, 3).map((item, index) => (
                  <tr key={item.id || index} className="hover:bg-darknavy/[0.01]">
                    <td className="py-3 pr-2 text-darknavy/50">{item.runNumber ?? index + 1}</td>
                    <td className="py-3 pr-4 font-semibold text-darknavy">{item.runDate}</td>
                    <td className="py-3 pr-4 text-darknavy/70">{item.transactionDate}</td>
                    <td className="py-3 pr-4 font-semibold text-darknavy">
                      {formatPhpAmount(item.amount)}
                    </td>
                    <td className="py-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-sky-600" />
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
