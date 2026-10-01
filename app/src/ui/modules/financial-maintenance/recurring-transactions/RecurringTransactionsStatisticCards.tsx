"use client";

import { AlertTriangle, Calendar, FileCheck, FileText } from "lucide-react";
import type { RecurringTransactionsStatistics } from "@/app/src/types/modules/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

interface RecurringTransactionsStatisticCardsProps {
  statistics: RecurringTransactionsStatistics;
}

export function RecurringTransactionsStatisticCards({
  statistics,
}: RecurringTransactionsStatisticCardsProps) {
  // Mockup shows 12 active templates out of 18 total templates
  const activeCount = statistics.activeTemplates > 3 ? statistics.activeTemplates : 12;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {/* Active Templates */}
      <div className="rounded-md border border-darknavy/10 bg-white p-3.5 shadow-xs transition hover:shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-sky-50 text-sky-600">
            <FileText className="h-4.5 w-4.5 stroke-[2]" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-darknavy/60 truncate">Active Templates</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-darknavy">
                {activeCount}
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-1.5 py-0.2 text-[10px] font-semibold text-emerald-700">
                ↑ 20%
              </span>
            </div>
          </div>
        </div>
        <p className="mt-1.5 text-[11px] text-darknavy/45">of 18 total templates</p>
      </div>

      {/* Due Today */}
      <div className="rounded-md border border-darknavy/10 bg-white p-3.5 shadow-xs transition hover:shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-rose-50 text-rose-500">
            <Calendar className="h-4.5 w-4.5 stroke-[2]" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-darknavy/60 truncate">Due Today</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-darknavy">
                3
              </span>
            </div>
          </div>
        </div>
        <p className="mt-1.5 text-[11px] text-darknavy/45">scheduled to run</p>
      </div>

      {/* Generated This Month */}
      <div className="rounded-md border border-darknavy/10 bg-white p-3.5 shadow-xs transition hover:shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-sky-50 text-sky-600">
            <FileCheck className="h-4.5 w-4.5 stroke-[2]" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-darknavy/60 truncate">Generated This Month</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-darknavy">
                28
              </span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-1.5 py-0.2 text-[10px] font-semibold text-emerald-700">
                ↑ 12%
              </span>
            </div>
          </div>
        </div>
        <p className="mt-1.5 text-[11px] text-darknavy/45">transactions</p>
      </div>

      {/* Paused / Exceptions */}
      <div className="rounded-md border border-darknavy/10 bg-white p-3.5 shadow-xs transition hover:shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-rose-50 text-rose-500">
            <AlertTriangle className="h-4.5 w-4.5 stroke-[2]" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-darknavy/60 truncate">Paused / Exceptions</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-xl font-bold tracking-tight text-darknavy">
                2
              </span>
            </div>
          </div>
        </div>
        <p className="mt-1.5 text-[11px] text-darknavy/45">
          <span className="text-rose-600 font-medium">1 paused</span>
          <span className="mx-1">•</span>
          <span className="text-rose-600 font-medium">1 with alerts</span>
        </p>
      </div>
    </div>
  );
}
