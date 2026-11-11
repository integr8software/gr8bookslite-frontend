"use client";

import { Briefcase, CheckCircle2, TrendingUp, Users } from "lucide-react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import type { CrmDashboardKpis } from "../../types/dashboard/CrmDashboardTypes";

interface CrmDashboardKPIsProps {
  kpis: CrmDashboardKpis;
  isLoading?: boolean;
}

export function CrmDashboardKPIs({ kpis, isLoading }: CrmDashboardKPIsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Total Pipeline Value */}
      <div className="group rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs transition hover:border-skyblue/40 hover:shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-darknavy/50">
            Total Pipeline Value
          </span>
          <div className="rounded-xl bg-sky-50 p-2 text-skyblue">
            <Briefcase className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-black tracking-tight text-darknavy">
          {isLoading ? "—" : formatCurrency(kpis.totalPipelineValue)}
        </p>
        <div className="mt-1 flex items-center justify-between text-xs text-darknavy/60">
          <span>{kpis.openOpportunitiesCount} active deals</span>
          <span className="font-semibold text-emerald-600">Active</span>
        </div>
      </div>

      {/* 2. Weighted Forecast */}
      <div className="group rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-darknavy/50">
            Weighted Forecast
          </span>
          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
            <TrendingUp className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-black tracking-tight text-emerald-700">
          {isLoading ? "—" : formatCurrency(kpis.weightedForecast)}
        </p>
        <div className="mt-1 flex items-center justify-between text-xs text-darknavy/60">
          <span>Probability-adjusted</span>
          <span className="font-semibold text-emerald-600">Expected</span>
        </div>
      </div>

      {/* 3. Total Inbound Leads */}
      <div className="group rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-darknavy/50">
            Total Inquiries / Leads
          </span>
          <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
            <Users className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-black tracking-tight text-darknavy">
          {isLoading ? "—" : kpis.totalLeadsCount}
        </p>
        <div className="mt-1 flex items-center justify-between text-xs text-darknavy/60">
          <span>
            <strong>{kpis.newLeadsCount}</strong> new • <strong>{kpis.qualifiedLeadsCount}</strong> qualified
          </span>
          <span className="rounded bg-sky-100 px-1.5 py-0.2 text-[10px] font-bold text-sky-800">
            Lead Funnel
          </span>
        </div>
      </div>

      {/* 4. Win / Conversion Rate */}
      <div className="group rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs transition hover:border-purple-300 hover:shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-darknavy/50">
            Win / Close Rate
          </span>
          <div className="rounded-xl bg-purple-50 p-2 text-purple-600">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-black tracking-tight text-purple-700">
          {isLoading ? "—" : `${kpis.winRatePercent}%`}
        </p>
        <div className="mt-1 flex items-center justify-between text-xs text-darknavy/60">
          <span>{kpis.wonDealsCount} deals won ({formatCurrency(kpis.wonDealsValue)})</span>
          <span className="font-semibold text-purple-600">Success</span>
        </div>
      </div>
    </div>
  );
}
