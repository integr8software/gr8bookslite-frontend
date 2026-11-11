"use client";

import { useMemo, useState } from "react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { Plus } from "lucide-react";
import type { Opportunity } from "../../../types/opportunities/OpportunityTypes";
import type { PipelineStage } from "../../../types/pipeline/PipelineStageTypes";
import { StageColorStyles } from "../../../constants/pipeline/PipelineConstants";
import { OpportunityCard } from "./OpportunityCard";

interface PipelineColumnProps {
  stage: PipelineStage;
  opportunities: Opportunity[];
  onOpenDetails: (opp: Opportunity) => void;
  onOpenEdit: (opp: Opportunity) => void;
  onDeleteOpportunity: (id: string) => void;
  onQuickAdd: (stage: PipelineStage) => void;
  onDropOpportunity: (opportunityId: string, stageId: string) => void;
}

export function PipelineColumn({
  stage,
  opportunities,
  onOpenDetails,
  onOpenEdit,
  onDeleteOpportunity,
  onQuickAdd,
  onDropOpportunity,
}: PipelineColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  // Compute total value in this column
  const totalAmount = useMemo(() => {
    return opportunities.reduce((sum, opp) => sum + (opp.amount ?? 0), 0);
  }, [opportunities]);

  // Color styles
  const colorStyle = StageColorStyles[stage.color || "sky"] ?? StageColorStyles.sky;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const opportunityId = e.dataTransfer.getData("text/plain");
    if (opportunityId) {
      onDropOpportunity(opportunityId, stage.id);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex h-full min-w-72 max-w-72 shrink-0 flex-col rounded-2xl border transition-colors ${
        isDragOver
          ? "border-skyblue bg-sky-50/40 ring-2 ring-skyblue/30"
          : "border-darknavy/10 bg-offwhite/40"
      }`}
    >
      {/* Column Header */}
      <div className="border-b border-darknavy/10 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-bold text-darknavy">
              {stage.name}
            </h3>
            <p className="mt-0.5 text-xs text-darknavy/50">
              {opportunities.length} {opportunities.length === 1 ? "opportunity" : "opportunities"}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Stage Total Value Pill */}
            <span
              className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-bold ${colorStyle.badge}`}
            >
              {formatCurrency(totalAmount)}
            </span>

            {/* Quick Add Button */}
            <button
              type="button"
              onClick={() => onQuickAdd(stage)}
              className="rounded-lg p-1 text-darknavy/40 hover:bg-darknavy/10 hover:text-darknavy transition"
              title={`Add deal to ${stage.name}`}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Cards Scroll Container */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3 max-h-[calc(100vh-21rem)]">
        {opportunities.map((opp) => (
          <div
            key={opp.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", opp.id);
            }}
          >
            <OpportunityCard
              opportunity={opp}
              onOpenDetails={onOpenDetails}
              onOpenEdit={onOpenEdit}
              onDelete={onDeleteOpportunity}
            />
          </div>
        ))}

        {opportunities.length === 0 && (
          <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-darknavy/15 p-4 text-center">
            <p className="text-xs text-darknavy/40">No deals in this stage</p>
            <button
              type="button"
              onClick={() => onQuickAdd(stage)}
              className="mt-2 text-xs font-semibold text-skyblue hover:underline"
            >
              + Add a deal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
