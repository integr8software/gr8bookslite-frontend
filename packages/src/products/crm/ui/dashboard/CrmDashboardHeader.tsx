"use client";

import Link from "next/link";
import { ArrowRight, BarChart3, Calendar, Plus, Sparkles, UserPlus } from "lucide-react";
import type { CrmTimeHorizon } from "../../hooks/dashboard/useCrmDashboard";

interface CrmDashboardHeaderProps {
  timeHorizon: CrmTimeHorizon;
  onTimeHorizonChange: (horizon: CrmTimeHorizon) => void;
}

export function CrmDashboardHeader({
  timeHorizon,
  onTimeHorizonChange,
}: CrmDashboardHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-darknavy/10 bg-white p-6 shadow-xs lg:flex-row lg:items-center">
      <div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-skyblue/10 px-2.5 py-1 text-xs font-semibold text-skyblue">
            <Sparkles className="h-3.5 w-3.5" />
            Executive CRM
          </span>
          <span className="text-xs text-darknavy/50">• Real-Time Analytics</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-darknavy">
          Sales & Pipeline Dashboard
        </h1>
        <p className="mt-1 text-xs text-darknavy/60">
          Monitor your customer acquisition, deal progression, revenue forecasts, and sales performance.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Time Horizon Selector */}
        <div className="flex items-center gap-1.5 rounded-xl border border-darknavy/15 bg-offwhite/50 px-3 py-2 text-xs text-darknavy">
          <Calendar className="h-3.5 w-3.5 text-darknavy/50" />
          <select
            value={timeHorizon}
            onChange={(e) => onTimeHorizonChange(e.target.value as CrmTimeHorizon)}
            className="bg-transparent font-medium text-darknavy focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Time</option>
            <option value="THIS_MONTH">This Month</option>
            <option value="THIS_QUARTER">This Quarter</option>
            <option value="THIS_YEAR">This Year (2026)</option>
          </select>
        </div>

        {/* Quick Actions */}
        <Link
          href="/crm/commercial/leads"
          className="inline-flex items-center gap-1.5 rounded-xl border border-darknavy/20 bg-white px-3.5 py-2 text-xs font-semibold text-darknavy hover:bg-offwhite transition shadow-xs"
        >
          <UserPlus className="h-3.5 w-3.5 text-skyblue" />
          + New Lead
        </Link>

        <Link
          href="/crm/pipeline"
          className="inline-flex items-center gap-1.5 rounded-xl bg-skyblue px-4 py-2 text-xs font-semibold text-white hover:bg-skyblue/90 transition shadow-xs"
        >
          <span>Pipeline Board</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
