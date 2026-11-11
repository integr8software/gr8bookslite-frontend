import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { CrmDashboardSummary } from "../../types/dashboard/CrmDashboardTypes";

export const CrmDashboardQueryKeys = {
  all: ["crm", "dashboard"] as const,
  summary: () => [...CrmDashboardQueryKeys.all, "summary"] as const,
};

export async function fetchCrmDashboardSummary(): Promise<CrmDashboardSummary> {
  const response = await ApiClient.get<CrmDashboardSummary>("/crm/dashboard/summary");
  return response.data;
}
