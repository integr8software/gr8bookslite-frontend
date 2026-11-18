"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  RecurringTransactionsAddHref,
  RecurringTransactionsEditHref,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import { generateUpcomingSchedules } from "@gr8books/frontend/products/books/data/financial-maintenance/recurring-transactions/RecurringTransactionsData";
import {
  deleteRecurringTemplate,
  loadRecurringTemplates,
  toggleRecurringTemplateStatus,
  upsertRecurringTemplate,
} from "@gr8books/frontend/products/books/services/financial-maintenance/recurring-transactions/RecurringTransactionsService";
import type {
  RecurringTransactionTemplate,
  RecurringTransactionsFilterValues,
  RecurringTransactionsTab,
} from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

const initialFilterValues: RecurringTransactionsFilterValues = {
  transactionType: "All Types",
  frequency: "All Frequencies",
  status: "All Statuses",
  generationMode: "All Modes",
  dateRangeStart: "",
  dateRangeEnd: "",
  searchQuery: "",
};

export function useRecurringTransactionsListPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<RecurringTransactionsTab>("dashboard");
  const [templates, setTemplates] = useState<RecurringTransactionTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("rt-1001");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<RecurringTransactionsFilterValues>(initialFilterValues);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Load templates on mount
  useEffect(() => {
    const loaded = loadRecurringTemplates();
    setTemplates(loaded);
    if (loaded.length > 0 && !loaded.some((t) => t.id === selectedTemplateId)) {
      setSelectedTemplateId(loaded[0].id);
    }
  }, []);

  useEffect(() => {
    const syncTab = () => {
      const tab = new URLSearchParams(window.location.search).get("tab");
      if (tab === "dashboard" || tab === "templates" || tab === "generated" || tab === "history") setActiveTab(tab);
    };
    syncTab();
    window.addEventListener("popstate", syncTab);
    return () => window.removeEventListener("popstate", syncTab);
  }, []);

  const handleTabChange = useCallback((tab: RecurringTransactionsTab) => {
    setActiveTab(tab);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.pushState(null, "", url);
  }, []);

  const scheduledTemplates = useMemo(() => templates.map((template) => {
    const upcoming = generateUpcomingSchedules(
      template.amount, template.startDate, template.frequency, template.dayOfMonth,
      template.repeatEvery, template.noEndDate ? undefined : template.endDate, template.skipWeekendsHolidays,
    );
    return { ...template, nextRunDate: upcoming[0]?.transactionDate ?? "No upcoming run", upcomingSchedules: upcoming };
  }), [templates]);

  const refreshTemplates = useCallback(() => {
    const loaded = loadRecurringTemplates();
    setTemplates(loaded);
  }, []);

  // Filter logic
  const filteredTemplates = useMemo(() => {
    return scheduledTemplates.filter((item) => {
      // Search query
      if (filters.searchQuery.trim()) {
        const q = filters.searchQuery.toLowerCase();
        const matchesName = item.templateName.toLowerCase().includes(q);
        const matchesParty = item.party.toLowerCase().includes(q);
        const matchesRef = item.referenceDescription.toLowerCase().includes(q);
        const matchesType = item.transactionType.toLowerCase().includes(q);
        if (!matchesName && !matchesParty && !matchesRef && !matchesType) {
          return false;
        }
      }

      // Transaction Type
      if (filters.transactionType !== "All Types" && item.transactionType !== filters.transactionType) {
        return false;
      }

      // Frequency
      if (filters.frequency !== "All Frequencies" && item.frequency !== filters.frequency) {
        return false;
      }

      // Status
      if (filters.status !== "All Statuses" && item.status !== filters.status) {
        return false;
      }

      if (filters.generationMode !== "All Modes" && item.generationMode !== filters.generationMode) return false;
      const nextDate = item.upcomingSchedules[0]?.transactionDate;
      if ((filters.dateRangeStart || filters.dateRangeEnd) && !nextDate) return false;
      if (nextDate) {
        const parsed = new Date(nextDate);
        const day = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
        if (filters.dateRangeStart && day < filters.dateRangeStart) return false;
        if (filters.dateRangeEnd && day > filters.dateRangeEnd) return false;
      }

      return true;
    });
  }, [scheduledTemplates, filters]);

  // Selected template for the preview cards
  const selectedTemplate = useMemo(() => {
    return (
      filteredTemplates.find((item) => item.id === selectedTemplateId) ||
      filteredTemplates[0] ||
      null
    );
  }, [filteredTemplates, selectedTemplateId]);

  // Checkbox selection
  const handleToggleSelectRow = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleToggleSelectAll = useCallback(() => {
    if (filteredTemplates.length > 0 && filteredTemplates.every((template) => selectedIds.has(template.id))) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTemplates.map((t) => t.id)));
    }
  }, [filteredTemplates, selectedIds]);

  // Filters change
  const setFilterField = useCallback((field: keyof RecurringTransactionsFilterValues, value: string) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(initialFilterValues);
    setCurrentPage(1);
  }, []);

  const handleExport = useCallback(() => {
    const columns = ["Template", "Type", "Party", "Frequency", "Next Run", "Generation Mode", "Amount", "Currency", "Status"];
    const escape = (value: string | number) => {
      const raw = String(value);
      const safe = /^[\s]*[=+\-@]/.test(raw) ? `'${raw}` : raw;
      return `"${safe.replaceAll('"', '""')}"`;
    };
    const csv = [columns, ...filteredTemplates.map((item) => [item.templateName, item.transactionType, item.party, item.frequency, item.nextRunDate, item.generationMode, item.amount, item.currency, item.status])]
      .map((row) => row.map(escape).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "recurring-templates.csv";
    link.click();
    URL.revokeObjectURL(url);
  }, [filteredTemplates]);

  // Actions
  const handleAddNew = useCallback(() => {
    router.push(RecurringTransactionsAddHref);
  }, [router]);

  const handleEdit = useCallback(
    (id: string) => {
      router.push(RecurringTransactionsEditHref(id));
    },
    [router],
  );

  const handleToggleStatus = useCallback(
    (id: string) => {
      const updated = toggleRecurringTemplateStatus(id);
      setTemplates(updated);
      toast.success("Template status updated");
    },
    [],
  );

  const handleDuplicate = useCallback(
    (id: string) => {
      const source = templates.find((t) => t.id === id);
      if (!source) return;
      const duplicated: RecurringTransactionTemplate = {
        ...source,
        id: `rt-${Date.now()}`,
        templateName: `${source.templateName} (Copy)`,
        status: "Draft",
        isActive: false,
        createdAt: new Date().toISOString(),
      };
      upsertRecurringTemplate(duplicated);
      refreshTemplates();
      setSelectedTemplateId(duplicated.id);
      toast.success(`Duplicated template "${source.templateName}"`);
    },
    [templates, refreshTemplates],
  );

  const handleDelete = useCallback(
    (id: string) => {
      const updated = deleteRecurringTemplate(id);
      setTemplates(updated);
      toast.success("Recurring template deleted");
      if (selectedTemplateId === id && updated.length > 0) {
        setSelectedTemplateId(updated[0].id);
      }
    },
    [selectedTemplateId],
  );

  return {
    activeTab,
    setActiveTab: handleTabChange,
    templates,
    scheduledTemplates,
    filteredTemplates,
    selectedTemplate,
    selectedTemplateId,
    setSelectedTemplateId,
    selectedIds,
    handleToggleSelectRow,
    handleToggleSelectAll,
    filters,
    setFilterField,
    handleResetFilters,
    handleExport,
    rowsPerPage,
    setRowsPerPage,
    currentPage,
    setCurrentPage,
    handleAddNew,
    handleEdit,
    handleToggleStatus,
    handleDuplicate,
    handleDelete,
    refreshTemplates,
  };
}
