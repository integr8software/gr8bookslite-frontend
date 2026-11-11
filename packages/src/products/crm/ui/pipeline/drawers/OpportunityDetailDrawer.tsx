"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  Pencil,
  Sparkles,
  Trash2,
  User,
  X,
  XCircle,
} from "lucide-react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import type { Opportunity } from "../../../types/opportunities/OpportunityTypes";
import type { PipelineStage } from "../../../types/pipeline/PipelineStageTypes";
import {
  StageColorStyles,
  resolveOpportunityStage,
} from "../../../constants/pipeline/PipelineConstants";

interface OpportunityDetailDrawerProps {
  opportunity: Opportunity | null;
  stages: PipelineStage[];
  onClose: () => void;
  onOpenEdit: (opp: Opportunity) => void;
  onDelete: (id: string) => void;
  onMoveStage: (opportunityId: string, stageId: string) => void;
}

export function OpportunityDetailDrawer({
  opportunity,
  stages,
  onClose,
  onOpenEdit,
  onDelete,
  onMoveStage,
}: OpportunityDetailDrawerProps) {
  if (!opportunity) return null;

  // Active stage
  const currentStage = resolveOpportunityStage(opportunity, stages);
  const colorStyle = StageColorStyles[currentStage?.color || "sky"] ?? StageColorStyles.sky;

  // Days in stage calculation
  const daysInStage = useMemo(() => {
    const entered = opportunity.stageEnteredAt || opportunity.createdAt;
    if (!entered) return 0;
    const diff = Date.now() - new Date(entered).getTime();
    return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
  }, [opportunity]);

  // Overdue check
  const isOverdue = useMemo(() => {
    if (!opportunity.expectedCloseDate) return false;
    const isClosed =
      opportunity.stage === "CLOSED_WON" ||
      opportunity.stage === "CLOSED_LOST" ||
      currentStage?.isWon ||
      currentStage?.isLost;
    if (isClosed) return false;
    return new Date(opportunity.expectedCloseDate).getTime() < Date.now();
  }, [opportunity, currentStage]);

  const weightedValue = Math.round(
    (opportunity.amount * (opportunity.probability ?? 10)) / 100,
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-darknavy/40 backdrop-blur-sm transition-opacity">
      {/* Backdrop click to close */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Slide-over panel */}
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-darknavy/10 p-6 bg-offwhite/40">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-skyblue">
                {opportunity.opportunityNo}
              </span>
              <span
                className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${colorStyle.badge}`}
              >
                {currentStage?.name || opportunity.customStageName || opportunity.stage}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-darknavy">{opportunity.title}</h2>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-darknavy/60">
              <Building2 className="h-3.5 w-3.5 text-darknavy/40" />
              <span>{opportunity.accountName}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-darknavy/50 hover:bg-darknavy/10 hover:text-darknavy transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Overdue alert if applicable */}
          {isOverdue && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-xs text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>
                Expected close date was{" "}
                <strong>
                  {new Date(opportunity.expectedCloseDate!).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </strong>
                . Consider following up with the prospect or updating the timeline.
              </span>
            </div>
          )}

          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-darknavy/10 bg-offwhite/50 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-darknavy/50">
                Deal Value
              </span>
              <p className="mt-1 text-lg font-bold text-darknavy">
                {formatCurrency(opportunity.amount)}
              </p>
              <span className="text-[11px] text-darknavy/50">Gross pipeline</span>
            </div>

            <div className="rounded-xl border border-darknavy/10 bg-offwhite/50 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-darknavy/50">
                Weighted Value
              </span>
              <p className="mt-1 text-lg font-bold text-skyblue">
                {formatCurrency(weightedValue)}
              </p>
              <span className="text-[11px] text-darknavy/50">
                {opportunity.probability ?? 10}% probability
              </span>
            </div>
          </div>

          {/* Probability Progress Bar */}
          <div className="rounded-xl border border-darknavy/10 p-4">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-darknavy">Win Probability</span>
              <span className="font-bold text-darknavy">{opportunity.probability ?? 10}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-darknavy/10">
              <div
                className={`h-full ${colorStyle.bar} transition-all duration-300`}
                style={{ width: `${Math.min(opportunity.probability ?? 10, 100)}%` }}
              />
            </div>
          </div>

          {/* Stage Progression Stepper */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-darknavy/60">
              Pipeline Stage Progression
            </h4>
            <div className="grid grid-cols-1 gap-1.5">
              {stages.map((stage) => {
                const isCurrent =
                  stage.id === currentStage?.id ||
                  stage.name.toLowerCase() === (currentStage?.name || "").toLowerCase();

                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => onMoveStage(opportunity.id, stage.id)}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs transition border ${
                      isCurrent
                        ? "border-skyblue bg-sky-50/60 font-bold text-skyblue"
                        : "border-darknavy/10 bg-white hover:bg-offwhite text-darknavy"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-2.5 w-2.5 rounded-full ${
                          isCurrent ? "bg-skyblue" : "bg-darknavy/20"
                        }`}
                      />
                      <span>{stage.name}</span>
                    </div>
                    <span className="text-[11px] text-darknavy/40">
                      {stage.defaultProbability}% default
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Deal Attributes */}
          <div className="space-y-3 rounded-xl border border-darknavy/10 p-4 text-xs">
            <h4 className="font-bold uppercase tracking-wider text-darknavy/60">
              Opportunity Attributes
            </h4>

            <div className="flex items-center justify-between py-1 border-b border-darknavy/5">
              <span className="flex items-center gap-1.5 text-darknavy/60">
                <Layers className="h-3.5 w-3.5 text-darknavy/40" />
                Product / Solution
              </span>
              <span className="font-semibold text-darknavy">
                {opportunity.productName || "General Solution"}
              </span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-darknavy/5">
              <span className="flex items-center gap-1.5 text-darknavy/60">
                <User className="h-3.5 w-3.5 text-darknavy/40" />
                Sales Owner
              </span>
              <span className="font-semibold text-darknavy">
                {opportunity.assignedToName || "Unassigned"}
              </span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-darknavy/5">
              <span className="flex items-center gap-1.5 text-darknavy/60">
                <Calendar className="h-3.5 w-3.5 text-darknavy/40" />
                Expected Close Date
              </span>
              <span className="font-semibold text-darknavy">
                {opportunity.expectedCloseDate
                  ? new Date(opportunity.expectedCloseDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "Not set"}
              </span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-darknavy/5">
              <span className="flex items-center gap-1.5 text-darknavy/60">
                <Clock className="h-3.5 w-3.5 text-darknavy/40" />
                Time in Current Stage
              </span>
              <span className="font-semibold text-darknavy">
                {daysInStage} {daysInStage === 1 ? "day" : "days"}
              </span>
            </div>

            {opportunity.leadSource && (
              <div className="flex items-center justify-between py-1 border-b border-darknavy/5">
                <span className="text-darknavy/60">Lead Source</span>
                <span className="font-semibold text-darknavy">{opportunity.leadSource}</span>
              </div>
            )}

            {opportunity.nextStep && (
              <div className="pt-2">
                <span className="font-medium text-darknavy/60">Next Step:</span>
                <p className="mt-1 font-semibold text-darknavy">{opportunity.nextStep}</p>
              </div>
            )}

            {opportunity.description && (
              <div className="pt-2">
                <span className="font-medium text-darknavy/60">Description & Notes:</span>
                <p className="mt-1 whitespace-pre-wrap text-darknavy/80">
                  {opportunity.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-darknavy/10 p-4 bg-offwhite/50">
          <button
            type="button"
            onClick={() => {
              if (confirm(`Archive opportunity "${opportunity.title}"?`)) {
                onDelete(opportunity.id);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
          >
            <Trash2 className="h-4 w-4" />
            Archive
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenEdit(opportunity)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-darknavy px-4 py-2 text-xs font-semibold text-white hover:bg-darknavy/90 transition shadow-sm"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Deal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
