"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { Opportunity } from "../../types/opportunities/OpportunityTypes";
import type { PipelineFilters, PipelineStage, PipelineViewMode } from "../../types/pipeline/PipelineStageTypes";
import {
  CrmOpportunityQueryKeys,
  createOpportunity,
  deleteOpportunity,
  fetchOpportunities,
  updateOpportunity,
} from "../../services/opportunities/OpportunityApi";
import {
  CrmPipelineStageQueryKeys,
  createPipelineStage,
  deletePipelineStage,
  fetchPipelineStages,
  reorderPipelineStages,
  updatePipelineStage,
} from "../../services/pipeline/PipelineStageApi";
import {
  mapPipelineStageToEnum,
  resolveOpportunityStage,
} from "../../constants/pipeline/PipelineConstants";
import {
  InitialMockPipelineOpportunities,
  InitialMockPipelineStages,
} from "../../data/pipeline/PipelineStageData";

export function usePipelinePage() {
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<PipelineViewMode>("board");
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState("ALL");
  const [salesOwner, setSalesOwner] = useState("ALL");
  const [productFilter, setProductFilter] = useState("ALL");
  const [leadSourceFilter, setLeadSourceFilter] = useState("ALL");

  // Modal & Drawer States
  const [isManageStagesOpen, setIsManageStagesOpen] = useState(false);
  const [isOpportunityModalOpen, setIsOpportunityModalOpen] = useState(false);
  const [selectedStageForNewOpp, setSelectedStageForNewOpp] = useState<PipelineStage | null>(null);
  const [editingOpportunity, setEditingOpportunity] = useState<Opportunity | null>(null);
  const [activeDrawerOpportunity, setActiveDrawerOpportunity] = useState<Opportunity | null>(null);

  // Local optimistic state for drag-and-drop
  const [optimisticOpps, setOptimisticOpps] = useState<Opportunity[] | null>(null);

  // Fetch Stages
  const { data: stagesData, isLoading: isLoadingStages } = useQuery({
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

  // Fetch Opportunities
  const { data: oppsData, isLoading: isLoadingOpps } = useQuery({
    queryKey: CrmOpportunityQueryKeys.lists(),
    queryFn: () => fetchOpportunities({ limit: 100 }),
    retry: 1,
  });

  const rawOpportunities: Opportunity[] = useMemo(() => {
    if (oppsData?.items && oppsData.items.length > 0) {
      return oppsData.items;
    }
    return InitialMockPipelineOpportunities;
  }, [oppsData]);

  // Combined source with optimistic overrides
  const opportunities = optimisticOpps ?? rawOpportunities;

  // Filtered Opportunities
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((opp) => {
      // Search text
      const term = search.toLowerCase().trim();
      const matchesSearch =
        !term ||
        opp.title.toLowerCase().includes(term) ||
        opp.accountName.toLowerCase().includes(term) ||
        opp.opportunityNo.toLowerCase().includes(term) ||
        (opp.assignedToName?.toLowerCase().includes(term) ?? false) ||
        (opp.productName?.toLowerCase().includes(term) ?? false);

      // Sales Owner
      const matchesOwner = salesOwner === "ALL" || opp.assignedToName === salesOwner;

      // Product
      const matchesProduct = productFilter === "ALL" || opp.productName === productFilter;

      // Lead Source
      const matchesSource = leadSourceFilter === "ALL" || opp.leadSource === leadSourceFilter;

      // Date Range (simple demo filter)
      let matchesDate = true;
      if (dateRange === "THIS_MONTH" && opp.expectedCloseDate) {
        const close = new Date(opp.expectedCloseDate);
        const now = new Date();
        matchesDate = close.getMonth() === now.getMonth() && close.getFullYear() === now.getFullYear();
      }

      return matchesSearch && matchesOwner && matchesProduct && matchesSource && matchesDate;
    });
  }, [opportunities, search, salesOwner, productFilter, leadSourceFilter, dateRange]);

  // Summary Metrics (Computed across active pipeline)
  const summary = useMemo(() => {
    let openCount = 0;
    let totalPipelineValue = 0;
    let weightedPipelineValue = 0;

    for (const opp of filteredOpportunities) {
      const resolved = resolveOpportunityStage(opp, stages);
      const isWon = opp.stage === "CLOSED_WON" || Boolean(resolved?.isWon);
      const isLost = opp.stage === "CLOSED_LOST" || Boolean(resolved?.isLost);

      if (!isWon && !isLost) {
        openCount++;
        totalPipelineValue += opp.amount;
        weightedPipelineValue += (opp.amount * (opp.probability ?? 10)) / 100;
      }
    }

    return {
      openOpportunities: openCount,
      pipelineValue: totalPipelineValue,
      weightedPipeline: Math.round(weightedPipelineValue),
    };
  }, [filteredOpportunities]);

  // Unique Dropdown Options
  const uniqueSalesOwners = useMemo(() => {
    const set = new Set<string>();
    opportunities.forEach((o) => {
      if (o.assignedToName) set.add(o.assignedToName);
    });
    return Array.from(set);
  }, [opportunities]);

  const uniqueProducts = useMemo(() => {
    const set = new Set<string>();
    opportunities.forEach((o) => {
      if (o.productName) set.add(o.productName);
    });
    return Array.from(set);
  }, [opportunities]);

  const uniqueLeadSources = useMemo(() => {
    const set = new Set<string>();
    opportunities.forEach((o) => {
      if (o.leadSource) set.add(o.leadSource);
    });
    return Array.from(set);
  }, [opportunities]);

  // Mutation: Move Opportunity to Stage
  const moveOpportunityMutation = useMutation({
    mutationFn: async ({
      opportunityId,
      targetStage,
    }: {
      opportunityId: string;
      targetStage: PipelineStage;
    }) => {
      const stageEnum = mapPipelineStageToEnum(targetStage);
      return updateOpportunity(opportunityId, {
        stageId: targetStage.id,
        customStageName: targetStage.name,
        probability: targetStage.defaultProbability,
        stage: stageEnum,
      });
    },
    onMutate: async ({ opportunityId, targetStage }) => {
      // Optimistic update
      const current = [...opportunities];
      const targetStageEnum = mapPipelineStageToEnum(targetStage);
      const updated = current.map((opp) => {
        if (opp.id === opportunityId) {
          return {
            ...opp,
            stageId: targetStage.id,
            customStageName: targetStage.name,
            probability: targetStage.defaultProbability,
            stageEnteredAt: new Date().toISOString(),
            stage: targetStageEnum,
          };
        }
        return opp;
      });
      setOptimisticOpps(updated);
      return { previous: current };
    },
    onSuccess: (data) => {
      toast.success(`Moved to ${data.customStageName || data.stage}`);
      void queryClient.invalidateQueries({ queryKey: CrmOpportunityQueryKeys.all });
      setOptimisticOpps(null);
    },
    onError: (err, _vars, context) => {
      if (context?.previous) {
        setOptimisticOpps(context.previous);
      }
      toast.error(err instanceof Error ? err.message : "Failed to move deal");
    },
  });

  const handleDragEnd = (opportunityId: string, targetStageCodeOrId: string) => {
    const targetStage = stages.find(
      (s) => s.id === targetStageCodeOrId || s.code === targetStageCodeOrId || s.name === targetStageCodeOrId,
    );
    if (!targetStage) return;

    moveOpportunityMutation.mutate({
      opportunityId,
      targetStage,
    });
  };

  const handleOpenCreateModal = (stage?: PipelineStage) => {
    setSelectedStageForNewOpp(stage ?? null);
    setEditingOpportunity(null);
    setIsOpportunityModalOpen(true);
  };

  const handleOpenEditModal = (opp: Opportunity) => {
    setEditingOpportunity(opp);
    setIsOpportunityModalOpen(true);
  };

  const handleCloseOpportunityModal = () => {
    setIsOpportunityModalOpen(false);
    setSelectedStageForNewOpp(null);
    setEditingOpportunity(null);
  };

  const handleDeleteOpportunity = async (oppId: string) => {
    try {
      await deleteOpportunity(oppId);
      toast.success("Opportunity archived.");
      void queryClient.invalidateQueries({ queryKey: CrmOpportunityQueryKeys.lists() });
      if (activeDrawerOpportunity?.id === oppId) {
        setActiveDrawerOpportunity(null);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete opportunity");
    }
  };

  return {
    viewMode,
    setViewMode,
    search,
    setSearch,
    dateRange,
    setDateRange,
    salesOwner,
    setSalesOwner,
    productFilter,
    setProductFilter,
    leadSourceFilter,
    setLeadSourceFilter,
    uniqueSalesOwners,
    uniqueProducts,
    uniqueLeadSources,
    stages,
    opportunities: filteredOpportunities,
    summary,
    isLoading: isLoadingStages || isLoadingOpps,
    handleDragEnd,
    isManageStagesOpen,
    setIsManageStagesOpen,
    isOpportunityModalOpen,
    selectedStageForNewOpp,
    editingOpportunity,
    activeDrawerOpportunity,
    setActiveDrawerOpportunity,
    handleOpenCreateModal,
    handleOpenEditModal,
    handleCloseOpportunityModal,
    handleDeleteOpportunity,
  };
}
