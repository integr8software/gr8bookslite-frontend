"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import type { CrmDashboardMonthlyForecast } from "../../types/dashboard/CrmDashboardTypes";

interface MonthlyForecastChartProps {
  monthlyForecast: CrmDashboardMonthlyForecast[];
}

export function MonthlyForecastChart({ monthlyForecast }: MonthlyForecastChartProps) {
  const chartData = monthlyForecast.map((m) => ({
    name: m.monthLabel,
    gross: m.grossAmount,
    weighted: m.weightedAmount,
    deals: m.count,
  }));

  const formatShortNumber = (val: number) => {
    if (val >= 1000000) return `₱${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `₱${(val / 1000).toFixed(0)}K`;
    return `₱${val}`;
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between pb-2">
        <div>
          <h3 className="text-sm font-bold text-darknavy">Revenue Closing Forecast</h3>
          <p className="text-xs text-darknavy/50">
            Projected cash inflows based on expected opportunity close dates
          </p>
        </div>
        <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
          Timeline Trend
        </span>
      </div>

      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
            <defs>
              <linearGradient id="grossGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="weightedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0284c7" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#0284c7" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: "#e2e8f0" }}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={formatShortNumber}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as {
                    name: string;
                    gross: number;
                    weighted: number;
                    deals: number;
                  };
                  return (
                    <div className="rounded-xl border border-darknavy/10 bg-white p-3 shadow-lg text-xs space-y-1">
                      <p className="font-bold text-darknavy">{data.name}</p>
                      <p className="text-darknavy/70">
                        {data.deals} {data.deals === 1 ? "deal closing" : "deals closing"}
                      </p>
                      <div className="border-t border-darknavy/10 pt-1 mt-1">
                        <p className="text-sky-600 font-semibold">
                          Gross: {formatCurrency(data.gross)}
                        </p>
                        <p className="text-emerald-600 font-bold">
                          Weighted: {formatCurrency(data.weighted)}
                        </p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: "11px", paddingBottom: "10px" }}
            />
            <Area
              type="monotone"
              dataKey="gross"
              name="Gross Pipeline"
              stroke="#38bdf8"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#grossGradient)"
            />
            <Area
              type="monotone"
              dataKey="weighted"
              name="Weighted Forecast"
              stroke="#0284c7"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#weightedGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
