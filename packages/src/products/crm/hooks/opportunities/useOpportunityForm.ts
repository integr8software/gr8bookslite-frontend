"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  OpportunityDefaultFormValues,
} from "@gr8books/frontend/products/crm/constants/opportunities/OpportunityConstants";
import {
  CrmOpportunityQueryKeys,
  createOpportunity,
  updateOpportunity,
} from "@gr8books/frontend/products/crm/services/opportunities/OpportunityApi";
import {
  CrmPipelineStageQueryKeys,
  fetchPipelineStages,
} from "@gr8books/frontend/products/crm/services/pipeline/PipelineStageApi";
import { CrmDashboardQueryKeys } from "@gr8books/frontend/products/crm/services/dashboard/CrmDashboardApi";
import { InitialMockPipelineStages } from "@gr8books/frontend/products/crm/data/pipeline/PipelineStageData";
import type { Opportunity, OpportunityStage } from "@gr8books/frontend/products/crm/types/opportunities/OpportunityTypes";
import type { PipelineStage } from "@gr8books/frontend/products/crm/types/pipeline/PipelineStageTypes";
import {
  validateOpportunityForm,
  type OpportunityFieldErrors,
  type OpportunityFormValues,
} from "@gr8books/frontend/products/crm/validations/opportunities/OpportunityValidation";

export function useOpportunityForm({
  opportunity,
  onSuccess,
}: {
  opportunity?: Opportunity | null;
  onSuccess?: () => void;
}) {
  const queryClient = useQueryClient();
  const isEditing = Boolean(opportunity?.id);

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

  const [values, setValues] = useState<OpportunityFormValues>(OpportunityDefaultFormValues);
  const [errors, setErrors] = useState<OpportunityFieldErrors>({});

  useEffect(() => {
    if (opportunity) {
      setValues({
        title: opportunity.title,
        description: opportunity.description || "",
        accountName: opportunity.accountName,
        contactPerson: opportunity.contactPerson || "",
        contactEmail: opportunity.contactEmail || "",
        contactPhone: opportunity.contactPhone || "",
        stage: opportunity.stage,
        stageId: opportunity.stageId || undefined,
        customStageName: opportunity.customStageName || undefined,
        productName: opportunity.productName || undefined,
        type: opportunity.type,
        amount: opportunity.amount,
        probability: opportunity.probability,
        expectedCloseDate: opportunity.expectedCloseDate
          ? opportunity.expectedCloseDate.slice(0, 10)
          : "",
        assignedToName: opportunity.assignedToName || "",
        notes: opportunity.notes || "",
        winLossReason: opportunity.winLossReason || "",
        competitionNotes: opportunity.competitionNotes || "",
      });
    } else {
      const firstStage = stages[0];
      setValues({
        ...OpportunityDefaultFormValues,
        stageId: firstStage?.id,
        customStageName: firstStage?.name,
        probability: firstStage?.defaultProbability ?? 20,
      });
    }
    setErrors({});
  }, [opportunity, stages]);

  const updateField = <K extends keyof OpportunityFormValues>(
    field: K,
    val: OpportunityFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: val }));

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const selectStage = (stageId: string) => {
    const target = stages.find((s) => s.id === stageId);
    if (!target) return;

    const mappedEnum: OpportunityStage = target.isWon
      ? "CLOSED_WON"
      : target.isLost
        ? "CLOSED_LOST"
        : "DISCOVERY";

    setValues((prev) => ({
      ...prev,
      stageId: target.id,
      customStageName: target.name,
      stage: mappedEnum,
      probability: target.defaultProbability,
    }));
  };

  const mutation = useMutation({
    mutationFn: async (payload: OpportunityFormValues) => {
      const formatted = {
        ...payload,
        stageId: payload.stageId,
        customStageName: payload.customStageName,
        productName: payload.productName,
        amount: Number(payload.amount) || 0,
        probability: Number(payload.probability) || 0,
        expectedCloseDate: payload.expectedCloseDate
          ? new Date(payload.expectedCloseDate).toISOString()
          : undefined,
      };

      if (opportunity) {
        return updateOpportunity(opportunity.id, formatted);
      }
      return createOpportunity(formatted);
    },
    onSuccess: (savedOpp) => {
      toast.success(
        opportunity
          ? `Deal '${savedOpp.opportunityNo}' updated!`
          : `Deal '${savedOpp.opportunityNo}' created!`,
      );
      void queryClient.invalidateQueries({ queryKey: CrmOpportunityQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: CrmDashboardQueryKeys.summary() });
      onSuccess?.();
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Failed to save opportunity";
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateOpportunityForm(values);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    mutation.mutate(values);
  };

  return {
    values,
    errors,
    stages,
    selectStage,
    updateField,
    handleSubmit,
    isSubmitting: mutation.isPending,
    isEditing,
  };
}
