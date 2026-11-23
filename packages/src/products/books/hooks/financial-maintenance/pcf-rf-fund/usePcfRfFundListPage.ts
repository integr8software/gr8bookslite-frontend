"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  PcfRfFundDefaultColumnOrder,
  PcfRfFundDefaultColumnVisibility,
  PcfRfFundDefaultSorting,
  PcfRfFundTableColumns,
  PcfRfFundTablePreferencesModuleKey,
  PcfRfFundTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/pcf-rf-fund/PcfRfFundConstants";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import { fetchPcfRfFunds, PcfRfFundQueryKeys, setPcfRfFundActive } from "@gr8books/frontend/products/books/services/financial-maintenance/pcf-rf-fund/PcfRfFundApi";
import type { PcfRfFund, PcfRfFundDrawerMode } from "@gr8books/frontend/products/books/types/financial-maintenance/pcf-rf-fund/PcfRfFundTypes";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";

export function usePcfRfFundListPage() {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const [query, setQuery] = useState("");
  const [fundType, setFundType] = useState("");
  const [status, setStatus] = useState("");
  const [drawer, setDrawer] = useState<{ mode: PcfRfFundDrawerMode; record?: PcfRfFund } | null>(null);
  const [pendingStatusFund, setPendingStatusFund] = useState<PcfRfFund | null>(null);

  const fundsQuery = useQuery({
    queryKey: PcfRfFundQueryKeys.list(activeCompanyId),
    queryFn: fetchPcfRfFunds,
    enabled: activeCompanyId !== null,
  });
  const funds = useMemo(() => fundsQuery.data?.records ?? [], [fundsQuery.data]);
  const filteredFunds = useMemo(() => {
    const search = query.trim().toLowerCase();
    return funds.filter(
      (fund) =>
        `${fund.fundCode} ${fund.fundName} ${fund.custodianName} ${fund.location}`.toLowerCase().includes(search) &&
        (!fundType || fund.fundType === fundType) &&
        (!status || (status === "ACTIVE") === fund.isActive),
    );
  }, [fundType, funds, query, status]);

  const preferences = useTablePreferences({
    defaultColumnOrder: PcfRfFundDefaultColumnOrder,
    defaultColumnSizing: {},
    defaultColumnVisibility: PcfRfFundDefaultColumnVisibility,
    defaultSorting: PcfRfFundDefaultSorting,
    moduleKey: PcfRfFundTablePreferencesModuleKey,
    storageKey: PcfRfFundTablePreferencesStorageKey,
  });
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredFunds,
    columns: PcfRfFundTableColumns,
    defaultColumn: { minSize: 80, maxSize: 1200 },
    enableColumnResizing: true,
    columnResizeMode: "onChange",
    initialState: {
      columnOrder: PcfRfFundDefaultColumnOrder,
      columnVisibility: PcfRfFundDefaultColumnVisibility,
      sorting: PcfRfFundDefaultSorting,
    },
    state: {
      columnOrder: preferences.columnOrder,
      columnSizing: preferences.columnSizing,
      columnVisibility: preferences.columnVisibility,
      sorting: preferences.sorting,
    },
    onColumnOrderChange: preferences.setColumnOrder,
    onColumnSizingChange: preferences.setColumnSizing,
    onColumnVisibilityChange: preferences.setColumnVisibility,
    onSortingChange: preferences.setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const refreshAfterChange = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: PcfRfFundQueryKeys.all }),
      // The count sheet's Fund dropdown lists active funds.
      queryClient.invalidateQueries({ queryKey: ["pcf-rf-funds", "options"] }),
      queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all }),
    ]);

  const statusMutation = useMutation({
    mutationFn: (fund: PcfRfFund) => setPcfRfFundActive(fund.id, !fund.isActive),
    onSuccess: async (updated) => {
      setPendingStatusFund(null);
      await refreshAfterChange();
      toast.success(`${updated.fundCode} ${updated.isActive ? "activated" : "deactivated"}.`);
    },
    onError: (cause) => toast.error(cause instanceof Error ? cause.message : "Could not update the fund status."),
  });

  return {
    table,
    funds,
    isLoading: fundsQuery.isLoading,
    isRefreshing: fundsQuery.isFetching && !fundsQuery.isLoading,
    lastSyncedAt: fundsQuery.dataUpdatedAt || null,
    error: fundsQuery.error ? (fundsQuery.error instanceof Error ? fundsQuery.error.message : "Could not load PCF/RF funds.") : null,
    canCreate: fundsQuery.data?.canCreate ?? false,
    canUpdate: fundsQuery.data?.canUpdate ?? false,
    query,
    setQuery,
    fundType,
    setFundType,
    status,
    setStatus,
    refresh: () => void fundsQuery.refetch(),
    drawer,
    openDrawer: (mode: PcfRfFundDrawerMode, record?: PcfRfFund) => setDrawer({ mode, record }),
    closeDrawer: () => setDrawer(null),
    onSaved: async () => {
      setDrawer(null);
      await refreshAfterChange();
    },
    pendingStatusFund,
    requestStatusChange: setPendingStatusFund,
    cancelStatusChange: () => setPendingStatusFund(null),
    confirmStatusChange: async () => {
      if (pendingStatusFund) await statusMutation.mutateAsync(pendingStatusFund).catch(() => undefined);
    },
    isStatusPending: statusMutation.isPending,
  };
}
