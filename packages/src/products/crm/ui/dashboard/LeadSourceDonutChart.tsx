"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import type { CrmDashboardLeadSource } from "../../types/dashboard/CrmDashboardTypes";

interface LeadSourceDonutChartProps {
  sources: CrmDashboardLeadSource[];
}

const SourceColors = [
  "#0284c7", // Sky blue
  "#0d9488", // Teal
  "#8b5cf6", // Purple
  "#f59e0b", // Amber
  "#10b981", // Emerald
  "#ec4899", // Pink
  "#64748b", // Slate
];

export function LeadSourceDonutChart({ sources }: LeadSourceDonutChartProps) {
  const chartData = sources.map((s, idx) => ({
    name: s.label,
    value: s.count,
    amount: s.totalEstimatedValue,
    percentage: s.percentage,
    color: SourceColors[idx % SourceColors.length],
  }));

  const totalCount = sources.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between pb-2">
        <div>
          <h3 className="text-sm font-bold text-darknavy">Lead Acquisition Channels</h3>
          <p className="text-xs text-darknavy/50">Inbound inquiries grouped by source channel</p>
        </div>
        <span className="rounded-lg bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-700">
          Source Share
        </span>
      </div>

      <div className="grid grid-cols-1 items-center gap-4 pt-1 sm:grid-cols-2">
        {/* Donut Chart */}
        <div className="relative h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as {
                      name: string;
                      value: number;
                      amount: number;
                      percentage: number;
                    };
                    return (
                      <div className="rounded-xl border border-darknavy/10 bg-white p-3 shadow-lg text-xs">
                        <p className="font-bold text-darknavy">{data.name}</p>
                        <p className="mt-0.5 text-xs text-darknavy/70">
                          <strong>{data.value}</strong> leads ({data.percentage}%)
                        </p>
                        <p className="mt-1 font-semibold text-skyblue">
                          {formatCurrency(data.amount)} est. value
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Pie
                data={chartData}
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          {/* Centered Total */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-black text-darknavy">{totalCount}</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-darknavy/50">
              Total Leads
            </span>
          </div>
        </div>

        {/* Legend List */}
        <div className="flex flex-col gap-2.5">
          {chartData.map((item) => (
            <div key={item.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-medium text-darknavy">{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-darknavy">{item.value}</span>
                <span className="text-[11px] text-darknavy/50">({item.percentage}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
