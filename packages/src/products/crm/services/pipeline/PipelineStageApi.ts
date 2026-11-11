import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type {
  CreatePipelineStagePayload,
  PipelineStage,
  UpdatePipelineStagePayload,
} from "../../types/pipeline/PipelineStageTypes";

export const CrmPipelineStageQueryKeys = {
  all: ["crm", "pipeline-stages"] as const,
  lists: () => [...CrmPipelineStageQueryKeys.all, "list"] as const,
};

export async function fetchPipelineStages(): Promise<PipelineStage[]> {
  const response = await ApiClient.get<{ items: PipelineStage[] }>("/crm/pipeline-stages");
  return response.data.items;
}

export async function createPipelineStage(payload: CreatePipelineStagePayload): Promise<PipelineStage> {
  const response = await ApiClient.post<{ item: PipelineStage }>("/crm/pipeline-stages", payload);
  return response.data.item;
}

export async function updatePipelineStage(
  id: string,
  payload: UpdatePipelineStagePayload,
): Promise<PipelineStage> {
  const response = await ApiClient.patch<{ item: PipelineStage }>(`/crm/pipeline-stages/${id}`, payload);
  return response.data.item;
}

export async function deletePipelineStage(id: string): Promise<{ success: boolean }> {
  const response = await ApiClient.delete<{ success: boolean }>(`/crm/pipeline-stages/${id}`);
  return response.data;
}

export async function reorderPipelineStages(stageIds: string[]): Promise<{ success: boolean }> {
  const response = await ApiClient.put<{ success: boolean }>("/crm/pipeline-stages/reorder", { stageIds });
  return response.data;
}
