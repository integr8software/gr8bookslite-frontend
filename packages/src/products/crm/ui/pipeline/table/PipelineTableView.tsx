"use client";

import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import type { Opportunity } from "../../../types/opportunities/OpportunityTypes";
import type { PipelineStage } from "../../../types/pipeline/PipelineStageTypes";
import {
  StageColorStyles,
  resolveOpportunityStage,
} from "../../../constants/pipeline/PipelineConstants";

interface PipelineTableViewProps {
  opportunities: Opportunity[];
  stages: PipelineStage[];
  onOpenDetails: (opp: Opportunity) => void;
  onOpenEdit: (opp: Opportunity) => void;
  onDeleteOpportunity: (id: string) => void;
}

export function PipelineTableView({
  opportunities,
  stages,
  onOpenDetails,
  onOpenEdit,
  onDeleteOpportunity,
}: PipelineTableViewProps) {
  const findMatchingStage = (opp: Opportunity) => {
    return resolveOpportunityStage(opp, stages) || stages[0];
  };

  const getStageColorStyle = (opp: Opportunity) => {
    const stage = findMatchingStage(opp);
    const colorKey = stage?.color || "sky";
    return StageColorStyles[colorKey] ?? StageColorStyles.sky;
  };

  const getStageDisplayName = (opp: Opportunity) => {
    if (opp.customStageName) return opp.customStageName;
    const stage = findMatchingStage(opp);
    return stage?.name || opp.stage;
  };

  if (opportunities.length === 0) {
    return (
      <div className="flex min-h-72 w-full flex-col items-center justify-center rounded-2xl border border-darknavy/10 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold text-darknavy">No opportunities found</p>
        <p className="mt-1 text-xs text-darknavy/50">
          Try adjusting your search query, filters, or create a new opportunity.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-darknavy/10 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-darknavy/10 bg-offwhite/60 text-darknavy/60 font-semibold uppercase tracking-wider">
            <tr>
              <th className="px-5 py-3.5">Opportunity #</th>
              <th className="px-5 py-3.5">Deal & Account</th>
              <th className="px-5 py-3.5">Stage</th>
              <th className="px-5 py-3.5 text-right">Amount</th>
              <th className="px-5 py-3.5">Probability</th>
              <th className="px-5 py-3.5">Expected Close</th>
              <th className="px-5 py-3.5">Product</th>
              <th className="px-5 py-3.5">Sales Owner</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-darknavy/5 text-darknavy">
            {opportunities.map((opp) => {
              const colorStyle = getStageColorStyle(opp);
              const stageName = getStageDisplayName(opp);
              const formattedDate = opp.expectedCloseDate
                ? new Date(opp.expectedCloseDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "—";

              return (
                <tr
                  key={opp.id}
                  className="hover:bg-offwhite/40 transition-colors cursor-pointer group"
                  onClick={() => onOpenDetails(opp)}
                >
                  <td className="px-5 py-4 font-mono font-bold text-skyblue">
                    {opp.opportunityNo}
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-darknavy group-hover:text-skyblue transition-colors">
                      {opp.title}
                    </div>
                    <div className="text-[11px] text-darknavy/50">{opp.accountName}</div>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${colorStyle.badge}`}
                    >
                      {stageName}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right font-bold text-darknavy">
                    {formatCurrency(opp.amount)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-darknavy/10">
                        <div
                          className={`h-full ${colorStyle.bar}`}
                          style={{ width: `${Math.min(opp.probability ?? 10, 100)}%` }}
                        />
                      </div>
                      <span className="font-semibold text-darknavy/70">
                        {opp.probability ?? 10}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-darknavy/70">{formattedDate}</td>
                  <td className="px-5 py-4">
                    {opp.productName ? (
                      <span className="inline-block rounded-md bg-darknavy/5 px-2 py-0.5 text-[11px] font-medium text-darknavy/70">
                        {opp.productName}
                      </span>
                    ) : (
                      <span className="text-darknavy/30">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-darknavy/70">
                    {opp.assignedToName || "Unassigned"}
                  </td>
                  <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenDetails(opp)}
                        className="rounded-lg p-1.5 text-darknavy/50 hover:bg-darknavy/10 hover:text-darknavy transition"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenEdit(opp)}
                        className="rounded-lg p-1.5 text-darknavy/50 hover:bg-darknavy/10 hover:text-darknavy transition"
                        title="Edit deal"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteOpportunity(opp.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 transition"
                        title="Archive deal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
