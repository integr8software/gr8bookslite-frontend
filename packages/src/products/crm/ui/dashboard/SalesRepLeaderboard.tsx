"use client";

import { Award, Trophy, User } from "lucide-react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import type { CrmDashboardSalesRep } from "../../types/dashboard/CrmDashboardTypes";

interface SalesRepLeaderboardProps {
  salesReps: CrmDashboardSalesRep[];
}

export function SalesRepLeaderboard({ salesReps }: SalesRepLeaderboardProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getRankBadge = (idx: number) => {
    if (idx === 0) {
      return (
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-amber-700 text-[10px] font-black">
          1
        </span>
      );
    }
    if (idx === 1) {
      return (
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-slate-700 text-[10px] font-black">
          2
        </span>
      );
    }
    if (idx === 2) {
      return (
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-50 text-amber-800 text-[10px] font-black">
          3
        </span>
      );
    }
    return (
      <span className="flex h-5 w-5 items-center justify-center text-darknavy/40 text-[10px] font-semibold">
        {idx + 1}
      </span>
    );
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-darknavy/10 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-amber-50 p-1.5 text-amber-600">
            <Trophy className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-darknavy">Sales Rep Leaderboard</h3>
            <p className="text-xs text-darknavy/50">Pipeline value & closed won performance</p>
          </div>
        </div>
        <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
          Rankings
        </span>
      </div>

      <div className="divide-y divide-darknavy/5 overflow-hidden rounded-xl border border-darknavy/10">
        {salesReps.length === 0 ? (
          <div className="p-6 text-center text-xs text-darknavy/50">
            No sales representatives assigned.
          </div>
        ) : (
          salesReps.map((rep, idx) => (
            <div
              key={rep.name}
              className="flex items-center justify-between p-3 transition hover:bg-offwhite/50"
            >
              <div className="flex items-center gap-2.5">
                {getRankBadge(idx)}
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-skyblue/10 text-xs font-bold text-skyblue">
                  {getInitials(rep.name)}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-darknavy">{rep.name}</h4>
                  <p className="text-[11px] text-darknavy/50">
                    {rep.activeDealsCount} {rep.activeDealsCount === 1 ? "active deal" : "active deals"} • {rep.wonDealsCount} won
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-extrabold text-darknavy">
                  {formatCurrency(rep.totalPipeline)}
                </p>
                <p className="text-[11px] font-medium text-emerald-600">
                  {formatCurrency(rep.wonValue)} won
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
