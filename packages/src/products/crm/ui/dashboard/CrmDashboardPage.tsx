"use client";

import { useCrmDashboard } from "../../hooks/dashboard/useCrmDashboard";
import { CrmDashboardHeader } from "./CrmDashboardHeader";
import { CrmDashboardKPIs } from "./CrmDashboardKPIs";
import { PipelineStageChart } from "./PipelineStageChart";
import { LeadSourceDonutChart } from "./LeadSourceDonutChart";
import { MonthlyForecastChart } from "./MonthlyForecastChart";
import { SalesRepLeaderboard } from "./SalesRepLeaderboard";
import { TopDealsWidget } from "./TopDealsWidget";
import { RecentLeadsWidget } from "./RecentLeadsWidget";

export function CrmDashboardPage() {
  const { summary, isLoading, timeHorizon, setTimeHorizon } = useCrmDashboard();

  return (
    <div className="mx-auto flex w-full max-w-[96rem] flex-col gap-6 p-4 sm:p-6">
      {/* 1. Header & Controls */}
      <CrmDashboardHeader
        timeHorizon={timeHorizon}
        onTimeHorizonChange={setTimeHorizon}
      />

      {/* 2. Top Summary KPI Cards */}
      <CrmDashboardKPIs kpis={summary.kpis} isLoading={isLoading} />

      {/* 3. Primary Charts: Pipeline Stage Distribution + Lead Acquisition Sources */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PipelineStageChart stages={summary.stages} />
        </div>
        <div className="lg:col-span-5">
          <LeadSourceDonutChart sources={summary.leadSources} />
        </div>
      </div>

      {/* 4. Forecasting & Rep Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <MonthlyForecastChart monthlyForecast={summary.monthlyForecast} />
        </div>
        <div className="lg:col-span-5">
          <SalesRepLeaderboard salesReps={summary.salesReps} />
        </div>
      </div>

      {/* 5. Operations: Priority Deals Closing Soon + Recent Inbound Leads */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TopDealsWidget deals={summary.topClosingDeals} />
        <RecentLeadsWidget leads={summary.recentLeads} />
      </div>
    </div>
  );
}
