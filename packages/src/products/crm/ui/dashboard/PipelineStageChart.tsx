"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import type { CrmDashboardStageDistribution } from "../../types/dashboard/CrmDashboardTypes";

interface PipelineStageChartProps {
  stages: CrmDashboardStageDistribution[];
}

const StageColorMap: Record<string, string> = {
  sky: "#0284c7",
  teal: "#0d9488",
  blue: "#2563eb",
  purple: "#9333ea",
  amber: "#d97706",
  emerald: "#10b981",
  rose: "#f43f5e",
};

export function PipelineStageChart({ stages }: PipelineStageChartProps) {
  const chartData = stages.map((s) => ({
    name: s.name,
    amount: s.totalAmount,
    count: s.count,
    color: StageColorMap[s.color] || "#0284c7",
  }));

  const formatShortNumber = (val: number) => {
    if (val >= 1000000) return `₱${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `₱${(val / 1000).toFixed(0)}K`;
    return `₱${val}`;
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3">
        <div>
          <h3 className="text-sm font-bold text-darknavy">Pipeline Value by Stage</h3>
          <p className="text-xs text-darknavy/50">
            Total active revenue distribution across pipeline stages
          </p>
        </div>
        <span className="rounded-lg bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700">
          Stage Funnel
        </span>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "#e2e8f0" }}
              interval={0}
              angle={-20}
              textAnchor="end"
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatShortNumber}
            />
            <Tooltip
              cursor={{ fill: "rgba(2, 132, 199, 0.05)" }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as { name: string; amount: number; count: number; color: string };
                  return (
                    <div className="rounded-xl border border-darknavy/10 bg-white p-3 shadow-lg text-xs">
                      <p className="font-bold text-darknavy">{data.name}</p>
                      <p className="mt-1 text-sm font-extrabold text-skyblue">
                        {formatCurrency(data.amount)}
                      </p>
                      <p className="text-darknavy/60">
                        {data.count} {data.count === 1 ? "opportunity" : "opportunities"}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
