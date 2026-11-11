"use client";

import { useMemo, useState } from "react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { AlertCircle, Calendar, Clock, MoreVertical, Tag, User } from "lucide-react";
import type { Opportunity } from "../../../types/opportunities/OpportunityTypes";

interface OpportunityCardProps {
  opportunity: Opportunity;
  onOpenDetails: (opp: Opportunity) => void;
  onOpenEdit: (opp: Opportunity) => void;
  onDelete: (id: string) => void;
}

export function OpportunityCard({
  opportunity,
  onOpenDetails,
  onOpenEdit,
  onDelete,
}: OpportunityCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Compute days in stage
  const daysInStage = useMemo(() => {
    const entered = opportunity.stageEnteredAt ? new Date(opportunity.stageEnteredAt) : new Date(opportunity.createdAt);
    const diffMs = Date.now() - entered.getTime();
    return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  }, [opportunity.stageEnteredAt, opportunity.createdAt]);

  // Compute overdue close date
  const isOverdue = useMemo(() => {
    if (!opportunity.expectedCloseDate) return false;
    const isClosed = opportunity.stage === "CLOSED_WON" || opportunity.stage === "CLOSED_LOST";
    if (isClosed) return false;
    return new Date(opportunity.expectedCloseDate).getTime() < Date.now();
  }, [opportunity.expectedCloseDate, opportunity.stage]);

  // Formatted date
  const formattedCloseDate = useMemo(() => {
    if (!opportunity.expectedCloseDate) return null;
    return new Date(opportunity.expectedCloseDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, [opportunity.expectedCloseDate]);

  return (
    <div
      onClick={() => onOpenDetails(opportunity)}
      className="group relative cursor-pointer rounded-2xl border border-darknavy/10 bg-white p-4 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-skyblue/50 hover:shadow-md"
    >
      {/* Top Header: Title & OPP Badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="truncate text-sm font-bold text-darknavy group-hover:text-skyblue transition">
            {opportunity.title}
          </h4>
          <p className="mt-0.5 truncate text-xs text-darknavy/60">
            {opportunity.accountName}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <span className="shrink-0 rounded-md bg-darknavy/5 px-2 py-0.5 text-[10px] font-semibold text-darknavy/70">
            {opportunity.opportunityNo}
          </span>

          {/* Quick Menu */}
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-md p-1 text-darknavy/40 hover:bg-darknavy/5 hover:text-darknavy"
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full z-20 mt-1 w-32 rounded-xl border border-darknavy/10 bg-white py-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenEdit(opportunity);
                  }}
                  className="block w-full px-3 py-1.5 text-left text-xs text-darknavy hover:bg-darknavy/5"
                >
                  Edit Deal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(opportunity.id);
                  }}
                  className="block w-full px-3 py-1.5 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Amount & Probability */}
      <div className="mt-3.5 flex items-baseline justify-between">
        <span className="text-base font-extrabold text-darknavy">
          {formatCurrency(opportunity.amount)}
        </span>
        <span className="text-xs font-bold text-darknavy/70">
          {opportunity.probability}%
        </span>
      </div>

      {/* Probability Progress Bar */}
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-darknavy/10">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            opportunity.probability >= 70
              ? "bg-emerald-500"
              : opportunity.probability >= 40
                ? "bg-blue-600"
                : "bg-amber-500"
          }`}
          style={{ width: `${Math.min(100, Math.max(5, opportunity.probability))}%` }}
        />
      </div>

      {/* Product Tag */}
      {opportunity.productName && (
        <div className="mt-3 flex items-center gap-1.5">
          <Tag className="h-3 w-3 text-darknavy/40 shrink-0" />
          <span className="truncate text-[11px] font-medium text-darknavy/70">
            {opportunity.productName}
          </span>
        </div>
      )}

      {/* Footer: Sales Owner, Date, & Days in Stage */}
      <div className="mt-3.5 flex items-center justify-between border-t border-darknavy/5 pt-2.5 text-[11px] text-darknavy/60">
        <div className="flex items-center gap-1 truncate max-w-[50%]">
          <User className="h-3 w-3 shrink-0 text-darknavy/40" />
          <span className="truncate">{opportunity.assignedToName || "Unassigned"}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Days in stage pill */}
          <span
            className="inline-flex items-center gap-0.5 text-[10px] text-darknavy/45"
            title={`${daysInStage} days in this stage`}
          >
            <Clock className="h-2.5 w-2.5" />
            <span>{daysInStage}d</span>
          </span>

          {/* Close Date */}
          {formattedCloseDate && (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                isOverdue ? "text-rose-600 font-semibold" : "text-darknavy/65"
              }`}
              title={isOverdue ? "Close date is overdue!" : "Expected Close Date"}
            >
              {isOverdue && <AlertCircle className="h-3 w-3 text-rose-500 shrink-0" />}
              <span>{formattedCloseDate}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
