import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type {
  Lead,
  LeadFilters,
  LeadFormValues,
  LeadListResponse,
} from "../../types/leads/LeadTypes";
import type { Opportunity } from "../../types/opportunities/OpportunityTypes";

export type ConvertLeadPayload = {
  opportunityTitle?: string;
  stage?: "DISCOVERY" | "QUALIFICATION" | "PROPOSAL" | "NEGOTIATION" | "CLOSED_WON" | "CLOSED_LOST";
  stageId?: string;
  customStageName?: string;
  productName?: string;
  type?: "NEW_BUSINESS" | "EXISTING_BUSINESS" | "UPSELL" | "RENEWAL";
  amount?: number;
  probability?: number;
  expectedCloseDate?: string;
  qualificationNotes?: string;
};

export type ConvertLeadResult = {
  lead: Lead;
  opportunity: Opportunity;
};

export const CrmLeadQueryKeys = {
  all: ["crm", "leads"] as const,
  lists: () => [...CrmLeadQueryKeys.all, "list"] as const,
  list: (filters: LeadFilters) => [...CrmLeadQueryKeys.lists(), filters] as const,
  details: () => [...CrmLeadQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...CrmLeadQueryKeys.details(), id] as const,
};

export async function fetchLeads(filters: LeadFilters = {}): Promise<LeadListResponse> {
  const params = new URLSearchParams();

  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  if (filters.search) params.set("search", filters.search);
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  if (filters.source && filters.source !== "ALL") params.set("source", filters.source);
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);

  const response = await ApiClient.get<LeadListResponse>(`/crm/leads?${params.toString()}`);
  return response.data;
}

export async function fetchLeadById(id: string): Promise<Lead> {
  const response = await ApiClient.get<{ lead: Lead }>(`/crm/leads/${id}`);
  return response.data.lead;
}

export async function createLead(payload: LeadFormValues): Promise<Lead> {
  const response = await ApiClient.post<{ lead: Lead }>("/crm/leads", payload);
  return response.data.lead;
}

export type BulkCreateLeadsResult = {
  success: boolean;
  count: number;
  items: Lead[];
};

export async function bulkCreateLeads(leads: LeadFormValues[]): Promise<BulkCreateLeadsResult> {
  const response = await ApiClient.post<BulkCreateLeadsResult>("/crm/leads/bulk", { leads });
  return response.data;
}

export async function updateLead(id: string, payload: Partial<LeadFormValues>): Promise<Lead> {
  const response = await ApiClient.patch<{ lead: Lead }>(`/crm/leads/${id}`, payload);
  return response.data.lead;
}

export async function convertLeadToOpportunity(
  id: string,
  payload: ConvertLeadPayload,
): Promise<ConvertLeadResult> {
  const response = await ApiClient.post<ConvertLeadResult>(`/crm/leads/${id}/convert`, payload);
  return response.data;
}

export async function archiveLead(id: string): Promise<void> {
  await ApiClient.delete(`/crm/leads/${id}`);
}
