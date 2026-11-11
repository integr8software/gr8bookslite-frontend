"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CrmDashboardQueryKeys,
  fetchCrmDashboardSummary,
} from "../../services/dashboard/CrmDashboardApi";
import { InitialMockCrmDashboardSummary } from "../../data/dashboard/CrmDashboardData";
import type { CrmDashboardSummary } from "../../types/dashboard/CrmDashboardTypes";

export type CrmTimeHorizon = "THIS_MONTH" | "THIS_QUARTER" | "THIS_YEAR" | "ALL";

export function useCrmDashboard() {
  const [timeHorizon, setTimeHorizon] = useState<CrmTimeHorizon>("ALL");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: CrmDashboardQueryKeys.summary(),
    queryFn: fetchCrmDashboardSummary,
    retry: 1,
    staleTime: 60000,
  });

  const summary: CrmDashboardSummary = useMemo(() => {
    // If backend returns populated data
    if (data && data.kpis && (data.kpis.openOpportunitiesCount > 0 || data.kpis.totalLeadsCount > 0)) {
      return data;
    }
    // Fallback to high-fidelity mock data if database is fresh/empty or offline
    return InitialMockCrmDashboardSummary;
  }, [data]);

  return {
    summary,
    isLoading,
    isError,
    timeHorizon,
    setTimeHorizon,
    refetch,
  };
}
