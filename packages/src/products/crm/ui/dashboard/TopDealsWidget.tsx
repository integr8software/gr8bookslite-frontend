"use client";

import Link from "next/link";
import { AlertCircle, ArrowUpRight, Calendar, Layers } from "lucide-react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { StageColorStyles } from "../../constants/pipeline/PipelineConstants";
import type { CrmDashboardTopDeal } from "../../types/dashboard/CrmDashboardTypes";

interface TopDealsWidgetProps {
  deals: CrmDashboardTopDeal[];
}

export function TopDealsWidget({ deals }: TopDealsWidgetProps) {
  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3">
        <div>
          <h3 className="text-sm font-bold text-darknavy">Priority Deals Closing Soon</h3>
          <p className="text-xs text-darknavy/50">
            High-value opportunities requiring immediate sales follow-up
          </p>
        </div>
        <Link
          href="/crm/pipeline"
          className="inline-flex items-center gap-1 text-xs font-semibold text-skyblue hover:underline"
        >
          <span>Pipeline Board</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-darknavy/5 overflow-hidden rounded-xl border border-darknavy/10">
        {deals.length === 0 ? (
          <div className="p-6 text-center text-xs text-darknavy/50">
            No active opportunities in the pipeline.
          </div>
        ) : (
          deals.map((deal) => {
            const colorStyle =
              StageColorStyles[deal.stageColor || "sky"] ?? StageColorStyles.sky;

            const isOverdue =
              deal.expectedCloseDate &&
              new Date(deal.expectedCloseDate).getTime() < Date.now();

            const formattedDate = deal.expectedCloseDate
              ? new Date(deal.expectedCloseDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : "No date";

            return (
              <div
                key={deal.id}
                className="flex flex-col gap-2 p-3 transition hover:bg-offwhite/50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-skyblue">
                      {deal.opportunityNo}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.2 text-[10px] font-semibold ${colorStyle.badge}`}
                    >
                      {deal.stageName}
                    </span>
                  </div>
                  <h4 className="mt-0.5 truncate text-xs font-bold text-darknavy">
                    {deal.title}
                  </h4>
                  <p className="truncate text-[11px] text-darknavy/60">{deal.accountName}</p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-right">
                    <p className="text-xs font-extrabold text-darknavy">
                      {formatCurrency(deal.amount)}
                    </p>
                    <p className="text-[11px] text-darknavy/50">{deal.probability}% win prob</p>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium ${
                      isOverdue
                        ? "bg-rose-50 text-rose-700 font-semibold"
                        : "bg-darknavy/5 text-darknavy/70"
                    }`}
                  >
                    {isOverdue ? (
                      <AlertCircle className="h-3 w-3 text-rose-600" />
                    ) : (
                      <Calendar className="h-3 w-3 text-darknavy/40" />
                    )}
                    <span>{formattedDate}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
