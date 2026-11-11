"use client";

import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

interface PipelineSummaryCardsProps {
  openOpportunities: number;
  pipelineValue: number;
  weightedPipeline: number;
  isLoading?: boolean;
}

export function PipelineSummaryCards({
  openOpportunities,
  pipelineValue,
  weightedPipeline,
  isLoading,
}: PipelineSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {/* Open Opportunities */}
      <div className="rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs transition hover:shadow-sm">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-darknavy/50">
          Open Opportunities
        </p>
        <p className="mt-2 text-3xl font-extrabold tracking-tight text-darknavy">
          {isLoading ? "—" : openOpportunities}
        </p>
      </div>

      {/* Pipeline Value */}
      <div className="rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs transition hover:shadow-sm">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-darknavy/50">
          Pipeline Value
        </p>
        <p className="mt-2 text-3xl font-extrabold tracking-tight text-darknavy">
          {isLoading ? "—" : formatCurrency(pipelineValue)}
        </p>
      </div>

      {/* Weighted Pipeline */}
      <div className="rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs transition hover:shadow-sm">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-darknavy/50">
          Weighted Pipeline
        </p>
        <p className="mt-2 text-3xl font-extrabold tracking-tight text-darknavy">
          {isLoading ? "—" : formatCurrency(weightedPipeline)}
        </p>
      </div>
    </div>
  );
}
