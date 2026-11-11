"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowRight, Sparkles, X } from "lucide-react";
import {
  CrmLeadQueryKeys,
  convertLeadToOpportunity,
  type ConvertLeadPayload,
} from "../../../services/leads/LeadApi";
import { CrmOpportunityQueryKeys } from "../../../services/opportunities/OpportunityApi";
import {
  CrmPipelineStageQueryKeys,
  fetchPipelineStages,
} from "../../../services/pipeline/PipelineStageApi";
import { CrmDashboardQueryKeys } from "../../../services/dashboard/CrmDashboardApi";
import { OpportunityTypeLabels } from "../../../constants/opportunities/OpportunityConstants";
import { InitialMockPipelineStages } from "../../../data/pipeline/PipelineStageData";
import type { Lead } from "../../../types/leads/LeadTypes";
import type { OpportunityStage, OpportunityType } from "../../../types/opportunities/OpportunityTypes";
import type { PipelineStage } from "../../../types/pipeline/PipelineStageTypes";

export function ConvertLeadModal({
  isOpen,
  onClose,
  lead,
}: {
  isOpen: boolean;
  onClose: () => void;
  lead?: Lead | null;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Fetch Pipeline Stages
  const { data: stagesData } = useQuery({
    queryKey: CrmPipelineStageQueryKeys.lists(),
    queryFn: fetchPipelineStages,
    retry: 1,
  });

  const stages: PipelineStage[] = useMemo(() => {
    if (stagesData && stagesData.length > 0) {
      return [...stagesData].sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return InitialMockPipelineStages;
  }, [stagesData]);

  const [title, setTitle] = useState("");
  const [selectedStageId, setSelectedStageId] = useState<string>("");
  const [selectedStageName, setSelectedStageName] = useState<string>("");
  const [type, setType] = useState<OpportunityType>("NEW_BUSINESS");
  const [amount, setAmount] = useState<number>(0);
  const [probability, setProbability] = useState<number>(20);
  const [expectedCloseDate, setExpectedCloseDate] = useState("");
  const [qualificationNotes, setQualificationNotes] = useState("");

  useEffect(() => {
    if (lead) {
      setTitle(`${lead.companyName} - Deal`);
      setAmount(lead.estimatedValue ?? 0);
      setType("NEW_BUSINESS");
      setExpectedCloseDate("");
      setQualificationNotes(lead.qualificationNotes || "");

      const firstStage = stages[0];
      if (firstStage) {
        setSelectedStageId(firstStage.id);
        setSelectedStageName(firstStage.name);
        setProbability(firstStage.defaultProbability);
      }
    }
  }, [lead, stages]);

  const handleStageChange = (newStageId: string) => {
    setSelectedStageId(newStageId);
    const target = stages.find((s) => s.id === newStageId);
    if (target) {
      setSelectedStageName(target.name);
      setProbability(target.defaultProbability);
    }
  };

  const convertMutation = useMutation({
    mutationFn: async (payload: ConvertLeadPayload) => {
      if (!lead) throw new Error("Lead is required");
      return convertLeadToOpportunity(lead.id, payload);
    },
    onSuccess: (result) => {
      toast.success(
        `Lead '${result.lead.leadNo}' converted to deal '${result.opportunity.opportunityNo}'!`,
      );
      void queryClient.invalidateQueries({ queryKey: CrmLeadQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: CrmOpportunityQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: CrmDashboardQueryKeys.summary() });
      onClose();
      router.push("/crm/pipeline");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to convert lead";
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Deal title is required.");
      return;
    }

    const currentStage = stages.find((s) => s.id === selectedStageId);
    const stageEnum: OpportunityStage = currentStage?.isWon
      ? "CLOSED_WON"
      : currentStage?.isLost
        ? "CLOSED_LOST"
        : "QUALIFICATION";

    convertMutation.mutate({
      opportunityTitle: title.trim(),
      stageId: selectedStageId || undefined,
      customStageName: selectedStageName || undefined,
      stage: stageEnum,
      type,
      amount,
      probability,
      expectedCloseDate: expectedCloseDate ? new Date(expectedCloseDate).toISOString() : undefined,
      qualificationNotes: qualificationNotes.trim() || undefined,
    });
  };

  if (!isOpen || !lead) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-darknavy/50 p-4">
      <div className="relative w-full max-w-xl rounded-xl bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-darknavy/10 px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-citron/20 p-2 text-darknavy">
              <Sparkles className="size-5 text-skyblue" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-darknavy">Convert Qualified Lead</h2>
              <p className="text-xs text-darknavy/60">
                Transform prospect <span className="font-semibold text-darknavy">{lead.companyName}</span> into a sales opportunity.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-darknavy/50 hover:bg-darknavy/5 hover:text-darknavy"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Summary Box */}
          <div className="rounded-lg border border-skyblue/20 bg-sky-50/50 p-3 text-xs text-darknavy/80">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-darknavy/50">Lead Number:</span>
                <p className="font-semibold">{lead.leadNo}</p>
              </div>
              <div>
                <span className="text-darknavy/50">Contact Person:</span>
                <p className="font-semibold">{lead.contactPerson}</p>
              </div>
              <div>
                <span className="text-darknavy/50">Lead Source:</span>
                <p className="font-semibold">{lead.source}</p>
              </div>
              <div>
                <span className="text-darknavy/50">Assigned To:</span>
                <p className="font-semibold">{lead.assignedToName || "Unassigned"}</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-darknavy">
              Opportunity Deal Title <span className="text-coral">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-darknavy">Deal Amount (PHP)</label>
              <input
                type="number"
                step="any"
                min="0"
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">Win Probability (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={probability}
                onChange={(e) => setProbability(parseInt(e.target.value, 10) || 0)}
                className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">Starting Pipeline Stage</label>
              <select
                value={selectedStageId}
                onChange={(e) => handleStageChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-darknavy/20 bg-white px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none cursor-pointer"
              >
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.defaultProbability}%)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-darknavy">Deal Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as OpportunityType)}
                className="mt-1 w-full rounded-lg border border-darknavy/20 bg-white px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none cursor-pointer"
              >
                {Object.keys(OpportunityTypeLabels).map((val) => (
                  <option key={val} value={val}>
                    {OpportunityTypeLabels[val as OpportunityType]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-darknavy">Expected Close Date</label>
            <input
              type="date"
              value={expectedCloseDate}
              onChange={(e) => setExpectedCloseDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-darknavy">Qualification Notes</label>
            <textarea
              rows={3}
              value={qualificationNotes}
              onChange={(e) => setQualificationNotes(e.target.value)}
              placeholder="Summary of prospect needs, key decision makers, timeline, and commercial fit."
              className="mt-1 w-full rounded-lg border border-darknavy/20 px-3 py-2 text-sm text-darknavy focus:border-darknavy focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={convertMutation.isPending}
              className="rounded-lg border border-darknavy/20 px-4 py-2 text-sm font-semibold text-darknavy hover:bg-darknavy/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={convertMutation.isPending}
              className="flex items-center gap-2 rounded-lg bg-darknavy px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-darknavy/90 disabled:opacity-50"
            >
              <ArrowRight className="size-4" />
              {convertMutation.isPending ? "Converting..." : "Convert to Deal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
