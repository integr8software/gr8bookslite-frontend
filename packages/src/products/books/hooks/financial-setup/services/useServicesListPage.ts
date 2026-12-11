"use client";

import { useMemo, useState } from "react";
import { normalizeLowercaseText } from "@gr8books/frontend/shared/utils/string.util";
import { useServicesStore } from "@gr8books/frontend/products/books/hooks/financial-setup/services/useServices";
import type {
  Services,
  ServicesStatusFilter,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";

export function useServicesListPage() {
  const {
    addServices,
    isLoading,
    isMutating,
    isRefreshing,
    lastSyncedAt,
    permissions,
    refreshServices,
    services,
    statistics,
    updateServiceStatus,
  } = useServicesStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ServicesStatusFilter>("");
  const [pendingStatusService, setPendingStatusService] = useState<Services | null>(null);
  const filteredServices = useMemo(() => {
    const normalizedQuery = normalizeLowercaseText(query);

    return services.filter((service) => {
      if (statusFilter && service.status !== statusFilter) return false;
      if (!normalizedQuery) return true;

      return [service.serviceName, service.description, service.revenueAccountCode, service.revenueAccountTitle, service.status]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [query, services, statusFilter]);

  function confirmServiceStatusChange() {
    if (!pendingStatusService) return;

    return updateServiceStatus({
      ...pendingStatusService,
      status: pendingStatusService.status === "Active" ? "Inactive" : "Active",
    })
      .then(() => setPendingStatusService(null))
      .catch(() => undefined);
  }

  return {
    addServices,
    confirmServiceStatusChange,
    filteredServices,
    isLoading,
    isMutating,
    isRefreshing,
    lastSyncedAt,
    pendingStatusService,
    permissions,
    query,
    refreshServices,
    services,
    setPendingStatusService,
    setQuery,
    setStatusFilter: setStatusFilter as (value: ServicesStatusFilter) => void,
    statistics,
    statusFilter,
  };
}
