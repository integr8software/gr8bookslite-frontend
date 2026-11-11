"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  CrmOpportunityQueryKeys,
  deleteOpportunity,
  fetchOpportunities,
  updateOpportunity,
} from "@gr8books/frontend/products/crm/services/opportunities/OpportunityApi";
import {
  CrmPipelineStageQueryKeys,
  fetchPipelineStages,
} from "@gr8books/frontend/products/crm/services/pipeline/PipelineStageApi";
import { InitialMockOpportunities } from "@gr8books/frontend/products/crm/data/opportunities/OpportunityData";
import type {
  Opportunity,
  OpportunityQueryParams,
  OpportunityStage,
  OpportunityType,
} from "@gr8books/frontend/products/crm/types/opportunities/OpportunityTypes";
import type { PipelineStage } from "@gr8books/frontend/products/crm/types/pipeline/PipelineStageTypes";

export function useOpportunityListPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [selectedStage, setSelectedStage] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<OpportunityType | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const limit = 20;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null);

  const { data: pipelineStagesData } = useQuery({
    queryKey: CrmPipelineStageQueryKeys.lists(),
    queryFn: fetchPipelineStages,
    staleTime: 5 * 60 * 1000,
  });
  const stages: PipelineStage[] = pipelineStagesData || [];

  const queryFilters: OpportunityQueryParams = useMemo(() => {
    const isAll = selectedStage === "ALL";
    const isKnownEnum = [
      "DISCOVERY",
      "QUALIFICATION",
      "PROPOSAL",
      "NEGOTIATION",
      "CLOSED_WON",
      "CLOSED_LOST",
    ].includes(selectedStage);

    return {
      page,
      limit,
      search: search.trim() || undefined,
      stage: isKnownEnum ? (selectedStage as OpportunityStage) : undefined,
      stageId: !isAll && !isKnownEnum ? selectedStage : undefined,
      type: selectedType === "ALL" ? undefined : selectedType,
    };
  }, [page, limit, search, selectedStage, selectedType]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: CrmOpportunityQueryKeys.list(queryFilters),
    queryFn: () => fetchOpportunities(queryFilters),
    retry: 1,
  });

  const { items, summary, totalPages, totalCount } = useMemo(() => {
    if (data && data.items) {
      return {
        items: data.items,
        summary: data.summary,
        totalPages: data.meta.totalPages,
        totalCount: data.meta.total,
      };
    }

    let filtered = [...InitialMockOpportunities];
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (o) =>
          o.title.toLowerCase().includes(q) ||
          o.accountName.toLowerCase().includes(q) ||
          o.opportunityNo.toLowerCase().includes(q) ||
          (o.contactPerson && o.contactPerson.toLowerCase().includes(q)),
      );
    }
    if (selectedStage !== "ALL") {
      filtered = filtered.filter((o) => o.stage === selectedStage);
    }
    if (selectedType !== "ALL") {
      filtered = filtered.filter((o) => o.type === selectedType);
    }

    let discovery = 0;
    let qualification = 0;
    let proposal = 0;
    let negotiation = 0;
    let closedWon = 0;
    let closedLost = 0;
    let pipelineTotalAmount = 0;
    let weightedForecastAmount = 0;

    for (const opp of InitialMockOpportunities) {
      const amt = opp.amount;
      const prob = opp.probability / 100;

      if (opp.stage === "DISCOVERY") discovery++;
      else if (opp.stage === "QUALIFICATION") qualification++;
      else if (opp.stage === "PROPOSAL") proposal++;
      else if (opp.stage === "NEGOTIATION") negotiation++;
      else if (opp.stage === "CLOSED_WON") closedWon++;
      else if (opp.stage === "CLOSED_LOST") closedLost++;

      if (opp.stage !== "CLOSED_LOST") {
        pipelineTotalAmount += amt;
        weightedForecastAmount += amt * prob;
      }
    }

    return {
      items: filtered,
      summary: {
        discovery,
        qualification,
        proposal,
        negotiation,
        closedWon,
        closedLost,
        pipelineTotalAmount,
        weightedForecastAmount,
      },
      totalPages: 1,
      totalCount: filtered.length,
    };
  }, [data, search, selectedStage, selectedType]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteOpportunity(id),
    onSuccess: () => {
      toast.success("Opportunity archived successfully.");
      void queryClient.invalidateQueries({ queryKey: CrmOpportunityQueryKeys.lists() });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Failed to delete opportunity");
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage, probability }: { id: string; stage: OpportunityStage; probability?: number }) =>
      updateOpportunity(id, { stage, probability }),
    onSuccess: () => {
      toast.success("Stage updated successfully.");
      void queryClient.invalidateQueries({ queryKey: CrmOpportunityQueryKeys.lists() });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Failed to update stage");
    },
  });

  const handleOpenCreateModal = () => {
    setEditingOpportunity(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (opp: Opportunity) => {
    setEditingOpportunity(opp);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingOpportunity(null);
  };

  return {
    search,
    setSearch,
    selectedStage,
    setSelectedStage,
    selectedType,
    setSelectedType,
    stages,
    page,
    setPage,
    totalPages,
    totalCount,
    items,
    summary,
    isLoading,
    isError,
    refetch,
    isModalOpen,
    editingOpportunity,
    handleOpenCreateModal,
    handleOpenEditModal,
    handleCloseModal,
    deleteOpportunity: deleteMutation.mutate,
    updateStage: updateStageMutation.mutate,
    isDeleting: deleteMutation.isPending,
  };
}
