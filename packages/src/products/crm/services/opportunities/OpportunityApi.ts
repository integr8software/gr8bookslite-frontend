import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type {
  CreateOpportunityPayload,
  Opportunity,
  OpportunityListResponse,
  OpportunityQueryParams,
  UpdateOpportunityPayload,
} from "@gr8books/frontend/products/crm/types/opportunities/OpportunityTypes";

export const CrmOpportunityQueryKeys = {
  all: ["crm", "opportunities"] as const,
  lists: () => [...CrmOpportunityQueryKeys.all, "list"] as const,
  list: (filters: OpportunityQueryParams) => [...CrmOpportunityQueryKeys.lists(), filters] as const,
  details: () => [...CrmOpportunityQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...CrmOpportunityQueryKeys.details(), id] as const,
};

export async function fetchOpportunities(
  params: OpportunityQueryParams = {},
): Promise<OpportunityListResponse> {
  const query = new URLSearchParams();

  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.stage) query.set("stage", params.stage);
  if (params.stageId) query.set("stageId", params.stageId);
  if (params.type) query.set("type", params.type);
  if (params.assignedToUserId) query.set("assignedToUserId", String(params.assignedToUserId));

  const response = await ApiClient.get<OpportunityListResponse>(
    `/crm/opportunities?${query.toString()}`,
  );
  return response.data;
}

export async function fetchOpportunityById(id: string): Promise<Opportunity> {
  const response = await ApiClient.get<{ item: Opportunity }>(`/crm/opportunities/${id}`);
  return response.data.item;
}

export async function createOpportunity(payload: CreateOpportunityPayload): Promise<Opportunity> {
  const response = await ApiClient.post<{ item: Opportunity }>("/crm/opportunities", payload);
  return response.data.item;
}

export async function updateOpportunity(
  id: string,
  payload: UpdateOpportunityPayload,
): Promise<Opportunity> {
  const response = await ApiClient.patch<{ item: Opportunity }>(
    `/crm/opportunities/${id}`,
    payload,
  );
  return response.data.item;
}

export async function deleteOpportunity(id: string): Promise<void> {
  await ApiClient.delete(`/crm/opportunities/${id}`);
}
