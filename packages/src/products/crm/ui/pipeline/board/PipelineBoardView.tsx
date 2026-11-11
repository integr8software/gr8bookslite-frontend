"use client";

import { Plus, SlidersHorizontal } from "lucide-react";
import type { Opportunity } from "../../../types/opportunities/OpportunityTypes";
import type { PipelineStage } from "../../../types/pipeline/PipelineStageTypes";
import { resolveOpportunityStage } from "../../../constants/pipeline/PipelineConstants";
import { PipelineColumn } from "./PipelineColumn";

interface PipelineBoardViewProps {
  stages: PipelineStage[];
  opportunities: Opportunity[];
  onOpenDetails: (opp: Opportunity) => void;
  onOpenEdit: (opp: Opportunity) => void;
  onDeleteOpportunity: (id: string) => void;
  onQuickAdd: (stage: PipelineStage) => void;
  onDropOpportunity: (opportunityId: string, stageId: string) => void;
  onOpenManageStages: () => void;
}

export function PipelineBoardView({
  stages,
  opportunities,
  onOpenDetails,
  onOpenEdit,
  onDeleteOpportunity,
  onQuickAdd,
  onDropOpportunity,
  onOpenManageStages,
}: PipelineBoardViewProps) {
  return (
    <div className="flex h-full w-full items-start gap-4 overflow-x-auto pb-6 pt-1">
      {stages.map((stage) => {
        // Find opportunities belonging strictly and uniquely to this stage
        const stageOpps = opportunities.filter((opp) => {
          const resolved = resolveOpportunityStage(opp, stages);
          return resolved?.id === stage.id;
        });

        return (
          <PipelineColumn
            key={stage.id}
            stage={stage}
            opportunities={stageOpps}
            onOpenDetails={onOpenDetails}
            onOpenEdit={onOpenEdit}
            onDeleteOpportunity={onDeleteOpportunity}
            onQuickAdd={onQuickAdd}
            onDropOpportunity={onDropOpportunity}
          />
        );
      })}

      {/* Add Stage Action Column */}
      <div className="flex min-w-64 max-w-64 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-darknavy/20 p-8 text-center transition hover:border-skyblue/60 hover:bg-sky-50/20">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-darknavy/5 text-darknavy/60 mb-3">
          <SlidersHorizontal className="h-6 w-6" />
        </div>
        <h4 className="text-sm font-semibold text-darknavy">Configure Stages</h4>
        <p className="mt-1 text-xs text-darknavy/50 max-w-44">
          Add new progress categories or reorder existing stages
        </p>
        <button
          type="button"
          onClick={onOpenManageStages}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-skyblue/10 px-3.5 py-2 text-xs font-semibold text-skyblue hover:bg-skyblue hover:text-white transition"
        >
          <Plus className="h-4 w-4" />
          Manage Stages
        </button>
      </div>
    </div>
  );
}
