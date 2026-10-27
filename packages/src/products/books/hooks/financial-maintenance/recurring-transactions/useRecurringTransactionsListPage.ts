"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  RecurringTransactionsAddHref,
  RecurringTransactionsEditHref,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import { getInitialStatistics } from "@gr8books/frontend/products/books/data/financial-maintenance/recurring-transactions/RecurringTransactionsData";
import {
  deleteRecurringTemplate,
  loadRecurringTemplates,
  saveRecurringTemplates,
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
  dateRangeStart: "Sep 01, 2025",
  dateRangeEnd: "Sep 30, 2025",
  searchQuery: "",
};

export function useRecurringTransactionsListPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<RecurringTransactionsTab>("templates");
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

  const refreshTemplates = useCallback(() => {
    const loaded = loadRecurringTemplates();
    setTemplates(loaded);
  }, []);

  // Filter logic
  const filteredTemplates = useMemo(() => {
    return templates.filter((item) => {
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

      return true;
    });
  }, [templates, filters]);

  // Selected template for the preview cards
  const selectedTemplate = useMemo(() => {
    return (
      templates.find((item) => item.id === selectedTemplateId) ||
      filteredTemplates[0] ||
      templates[0] ||
      null
    );
  }, [templates, filteredTemplates, selectedTemplateId]);

  // Statistics
  const statistics = useMemo(() => {
    return getInitialStatistics(templates);
  }, [templates]);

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
    if (selectedIds.size === filteredTemplates.length) {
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
    setActiveTab,
    templates,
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
    rowsPerPage,
    setRowsPerPage,
    currentPage,
    setCurrentPage,
    statistics,
    handleAddNew,
    handleEdit,
    handleToggleStatus,
    handleDuplicate,
    handleDelete,
    refreshTemplates,
  };
}
