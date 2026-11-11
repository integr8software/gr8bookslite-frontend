"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { CheckCircle2, DollarSign, Users, XCircle } from "lucide-react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { InitialMockLeads } from "../../data/leads/LeadData";
import { CrmLeadQueryKeys, fetchLeads } from "../../services/leads/LeadApi";
import type { Lead, LeadFilters, LeadSource, LeadStatus } from "../../types/leads/LeadTypes";

export function useLeadListPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "ALL">("ALL");
  const [sourceFilter, setSourceFilter] = useState<LeadSource | "ALL">("ALL");
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [convertingLead, setConvertingLead] = useState<Lead | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);

  const filters: LeadFilters = useMemo(
    () => ({
      page,
      limit,
      search: search.trim() || undefined,
      status: statusFilter,
      source: sourceFilter,
    }),
    [page, limit, search, statusFilter, sourceFilter],
  );

  const { data, isLoading, isError } = useQuery({
    queryKey: CrmLeadQueryKeys.list(filters),
    queryFn: () => fetchLeads(filters),
    retry: 1,
    staleTime: 30000,
  });

  // Gracefully fallback to mock data if API is not yet running
  const leads: Lead[] = useMemo(() => {
    if (data?.items && data.items.length >= 0) {
      return data.items;
    }
    if (isError || !data) {
      return InitialMockLeads.filter((lead) => {
        const queryTerm = search.toLowerCase();
        const matchesSearch =
          !queryTerm ||
          lead.companyName.toLowerCase().includes(queryTerm) ||
          lead.contactPerson.toLowerCase().includes(queryTerm) ||
          (lead.assignedToName?.toLowerCase().includes(queryTerm) ?? false);
        const matchesStatus = statusFilter === "ALL" || lead.status === statusFilter;
        const matchesSource = sourceFilter === "ALL" || lead.source === sourceFilter;
        return matchesSearch && matchesStatus && matchesSource;
      });
    }
    return [];
  }, [data, isError, search, statusFilter, sourceFilter]);

  const totalPages = data?.meta?.totalPages ?? 1;

  const summary = useMemo(() => {
    if (data?.summary) {
      return data.summary;
    }
    const totalLeads = InitialMockLeads.length;
    const newLeads = InitialMockLeads.filter((l) => l.status === "NEW").length;
    const qualifiedLeads = InitialMockLeads.filter((l) => l.status === "QUALIFIED").length;
    const unqualifiedLeads = InitialMockLeads.filter((l) => l.status === "UNQUALIFIED").length;
    const totalEstimatedPipelineValue = InitialMockLeads.reduce(
      (sum, l) => sum + (l.estimatedValue ?? 0),
      0,
    );
    return {
      totalLeads,
      newLeads,
      qualifiedLeads,
      unqualifiedLeads,
      totalEstimatedPipelineValue,
    };
  }, [data?.summary]);

  const statisticCards: ModuleStatisticCardItem[] = useMemo(
    () => [
      {
        label: "Total Inquiries",
        value: String(summary.totalLeads),
        helper: "Registered leads across channels",
        tone: "blue",
        icon: Users,
      },
      {
        label: "Qualified Leads",
        value: String(summary.qualifiedLeads),
        helper: "Ready for sales opportunities",
        tone: "emerald",
        icon: CheckCircle2,
      },
      {
        label: "Estimated Pipeline",
        value: formatCurrency(summary.totalEstimatedPipelineValue),
        helper: "Potential deal value",
        tone: "slate",
        icon: DollarSign,
      },
      {
        label: "Unqualified",
        value: String(summary.unqualifiedLeads),
        helper: "Incompatible inquiries",
        tone: "red",
        icon: XCircle,
      },
    ],
    [summary],
  );

  const toggleLead = (id: string) => {
    setSelectedLeadIds((current) =>
      current.includes(id) ? current.filter((leadId) => leadId !== id) : [...current, id],
    );
  };

  const toggleAll = () => {
    if (selectedLeadIds.length === leads.length) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(leads.map((l) => l.id));
    }
  };

  const openCreateModal = () => {
    setEditingLead(null);
    setIsFormModalOpen(true);
  };

  const openEditModal = (lead: Lead) => {
    setEditingLead(lead);
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingLead(null);
  };

  const openConvertModal = (lead: Lead) => {
    setConvertingLead(lead);
    setIsConvertModalOpen(true);
  };

  const closeConvertModal = () => {
    setIsConvertModalOpen(false);
    setConvertingLead(null);
  };

  const refreshList = () => {
    void queryClient.invalidateQueries({ queryKey: CrmLeadQueryKeys.lists() });
  };

  return {
    leads,
    isLoading,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    sourceFilter,
    setSourceFilter,
    page,
    setPage,
    totalPages,
    statisticCards,
    selectedLeadIds,
    toggleLead,
    toggleAll,
    editingLead,
    convertingLead,
    isFormModalOpen,
    isConvertModalOpen,
    openCreateModal,
    openEditModal,
    closeFormModal,
    openConvertModal,
    closeConvertModal,
    refreshList,
  };
}
