"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type ColumnDef,
  type PaginationState,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  AccountLevelLabels,
  AccountStatuses,
  ChartOfAccountsDefaultColumnOrder,
  ChartOfAccountsDefaultColumnVisibility,
  ChartOfAccountsDefaultSorting,
  ChartOfAccountsAllFilterValue,
  ChartOfAccountsPageSize,
  ChartOfAccountsTableColumns,
  ChartOfAccountsTablePreferencesModuleKey,
  ChartOfAccountsTablePreferencesStorageKey,
  ChartOfAccountsNavs,
} from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import {
  flattenAccounts,
  isSpecificAccount,
  moveOrReorderAccount,
} from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsData";
import {
  FetchChartAccountsTree,
  SaveChartAccount,
  UpdateChartAccountStatus,
  DeleteChartAccount,
} from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsApi";
import { ChartOfAccountsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsQueryKeys";
import { ServicesQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/services/ServicesQueryKeys";
import { PartiesQueryKeys } from "@gr8books/frontend/products/books/services/parties/PartiesQueryKeys";
import { TaxDefinitionQueryKeys } from "@gr8books/frontend/shared/services/tax/TaxDefinitionApi";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { HasAuthProfileModulePermission } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { ChartOfAccountsModuleCode, ChartOfAccountsRealtimeScope } from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import type {
  AccountStatus,
  AccountType,
  ChartAccountStructureFilter,
  ChartAccount,
  ChartAccountFormValues,
  ChartOfAccountsDropPlacement,
  ChartOfAccountsNav,
  ChartOfAccountsTableColumnKey,
  FilterValue,
  FlattenedChartAccount,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import toast from "react-hot-toast";
import { RealtimeEvents } from "@gr8books/frontend/platform/constants/realtime/RealtimeConstants";
import { useRealtimeInvalidate } from "@gr8books/frontend/platform/hooks/realtime/useRealtimeInvalidate";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useChartOfAccounts() {
  const queryClient = useQueryClient();
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const companyId = authProfileQuery.data?.activeCompanyId ?? null;
  const accountsQuery = useQuery({
    queryKey: ChartOfAccountsQueryKeys.tree(companyId),
    queryFn: FetchChartAccountsTree,
    enabled: Boolean(companyId),
    retry: false,
  });
  useRealtimeInvalidate(RealtimeEvents.dataChanged, ChartOfAccountsQueryKeys.scope(), ChartOfAccountsRealtimeScope);
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: ChartOfAccountsDefaultColumnOrder,
    defaultColumnVisibility: ChartOfAccountsDefaultColumnVisibility,
    defaultSorting: ChartOfAccountsDefaultSorting,
    moduleKey: ChartOfAccountsTablePreferencesModuleKey,
    storageKey: ChartOfAccountsTablePreferencesStorageKey,
  });
  const [accounts, setAccounts] = useState<ChartAccount[]>([]);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [activeTab, setActiveTab] = useState<ChartOfAccountsNav>(ChartOfAccountsNavs[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [accountTypeFilter, setAccountTypeFilter] = useState<FilterValue<AccountType>>(ChartOfAccountsAllFilterValue);
  const [statusFilter, setStatusFilter] = useState<FilterValue<AccountStatus>>(AccountStatuses.Active);
  const [structureFilter, setStructureFilter] = useState<ChartAccountStructureFilter>(ChartOfAccountsAllFilterValue);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: ChartOfAccountsPageSize,
  });
  const [drawerAccount, setDrawerAccount] = useState<ChartAccount | null>(null);
  const [drawerParentAccount, setDrawerParentAccount] = useState<ChartAccount | null>(null);
  const [drawerMode, setDrawerMode] = useState<"add" | "edit" | "view">("add");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [savedAccountId, setSavedAccountId] = useState<string | null>(null);
  const [saveResetToken, setSaveResetToken] = useState(0);

  useEffect(() => {
    if (!companyId) {
      setAccounts([]);
      setExpandedIds(new Set());
      return;
    }

    if (!accountsQuery.data) {
      setAccounts([]);
      setExpandedIds(new Set());
      return;
    }

    setAccounts(accountsQuery.data);
    setExpandedIds(getExpandableAccountIds(accountsQuery.data));
  }, [accountsQuery.data, companyId]);

  const saveAccountMutation = useMutation({
    mutationFn: (values: ChartAccountFormValues) => SaveChartAccount(values, drawerAccount),
    onSuccess: async (account) => {
      await queryClient.invalidateQueries({
        queryKey: ChartOfAccountsQueryKeys.scope(),
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ServicesQueryKeys.accountOptions(companyId) }),
        queryClient.invalidateQueries({ queryKey: PartiesQueryKeys.accountingOptions() }),
        queryClient.invalidateQueries({ queryKey: TaxDefinitionQueryKeys.lookup(companyId) }),
      ]);
      setExpandedIds(
        (current) =>
          new Set([...current, ...getAccountAncestorIds(accounts, account.parentId), ...(account.parentId ? [account.parentId] : [])]),
      );
      setSavedAccountId(account.id);
      if (!drawerAccount) {
        setSaveResetToken((current) => current + 1);
      }
      closeDrawer();
      toast.success(
        drawerAccount
          ? "Chart account updated."
          : `Chart account created. Saved with Account Code - Account Title: ${account.accountNumber} - ${account.accountTitle}.`,
      );
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not save chart account."));
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ accountId, status }: { accountId: string; status: AccountStatus }) => UpdateChartAccountStatus(accountId, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ChartOfAccountsQueryKeys.scope(),
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ServicesQueryKeys.accountOptions(companyId) }),
        queryClient.invalidateQueries({ queryKey: PartiesQueryKeys.accountingOptions() }),
        queryClient.invalidateQueries({ queryKey: TaxDefinitionQueryKeys.lookup(companyId) }),
      ]);
      toast.success("Chart account status updated.");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update chart account status."));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (accountId: string) => DeleteChartAccount(accountId),
    onSuccess: async (message) => {
      await queryClient.invalidateQueries({ queryKey: ChartOfAccountsQueryKeys.tree(companyId) });
      toast.success(message);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete chart account."));
    },
  });

  const flatAccounts = useMemo(() => flattenAccounts(accounts), [accounts]);
  const parentIdByAccountId = useMemo(() => new Map(flatAccounts.map(({ account }) => [account.id, account.parentId])), [flatAccounts]);
  const searchableTextByAccountId = useMemo(
    () => new Map(flatAccounts.map(({ account }) => [account.id, `${account.accountTitle} ${account.accountNumber}`.toLowerCase()])),
    [flatAccounts],
  );
  const normalizedSearchQuery = useMemo(() => deferredSearchQuery.trim().toLowerCase(), [deferredSearchQuery]);

  const visibleAccounts = useMemo(() => {
    const expanded = flatAccounts.filter(({ account }) => {
      if (structureFilter === "Without Submodules") {
        return true;
      }

      let parentId = account.parentId;

      while (parentId) {
        if (!expandedIds.has(parentId)) {
          return false;
        }

        parentId = parentIdByAccountId.get(parentId) ?? null;
      }

      return true;
    });

    return expanded.filter(({ account }) => {
      const matchesQuery = !normalizedSearchQuery || (searchableTextByAccountId.get(account.id)?.includes(normalizedSearchQuery) ?? false);
      const matchesType = accountTypeFilter === ChartOfAccountsAllFilterValue || account.accountType === accountTypeFilter;
      const matchesStatus = statusFilter === ChartOfAccountsAllFilterValue || account.status === statusFilter;
      const hasSubmodules = Boolean(account.children?.length);
      const matchesStructure =
        structureFilter === ChartOfAccountsAllFilterValue ||
        (structureFilter === "With Submodules" && hasSubmodules) ||
        (structureFilter === "Without Submodules" && !hasSubmodules);
      const matchesTab = activeTab === "All Accounts" || account.statementGroup === activeTab;

      return matchesQuery && matchesType && matchesStatus && matchesStructure && matchesTab;
    });
  }, [
    activeTab,
    accountTypeFilter,
    expandedIds,
    flatAccounts,
    normalizedSearchQuery,
    parentIdByAccountId,
    searchableTextByAccountId,
    statusFilter,
    structureFilter,
  ]);

  const columns = useMemo<ColumnDef<FlattenedChartAccount>[]>(
    () =>
      ChartOfAccountsTableColumns.filter((column) => column.key !== "parentPath").map((column) => {
        const meta = {
          className: `${column.className ?? ""} !whitespace-normal [&_.truncate]:!whitespace-normal`,
        };

        if (!column.key) {
          return {
            id: "actions",
            header: column.label,
            enableSorting: false,
            size: column.size,
            minSize: column.minSize,
            meta: { ...meta, label: column.label, preserveWidth: true },
          };
        }

        return { ...createAccountColumn(column.key, column.label, meta, column.size, column.sortable ?? true), minSize: column.minSize };
      }),
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table exposes table helper functions that React Compiler cannot memoize safely.
  const table = useReactTable({
    data: visibleAccounts,
    columns,
    autoResetPageIndex: false,
    initialState: {
      columnOrder: ChartOfAccountsDefaultColumnOrder,
      columnVisibility: ChartOfAccountsDefaultColumnVisibility,
      sorting: ChartOfAccountsDefaultSorting,
    },
    state: {
      columnOrder,
      columnVisibility,
      pagination,
      sorting,
    },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  useEffect(() => {
    if (!savedAccountId) {
      return;
    }

    const rowIndex = table.getPrePaginationRowModel().rows.findIndex((row) => row.original.account.id === savedAccountId);

    if (rowIndex < 0) {
      return;
    }

    const pageSize = table.getState().pagination.pageSize;
    table.setPageIndex(Math.floor(rowIndex / pageSize));

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const row = document.querySelector(`[data-chart-account-id="${savedAccountId}"]`);

        row?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        setSavedAccountId(null);
      });
    });
  }, [savedAccountId, table, visibleAccounts]);

  const toggleExpanded = useCallback((accountId: string) => {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(accountId)) {
        next.delete(accountId);
      } else {
        next.add(accountId);
      }
      return next;
    });
  }, []);

  const changeActiveTab = useCallback(
    (nextTab: ChartOfAccountsNav) => {
      setActiveTab(nextTab);
      table.setPageIndex(0);
    },
    [table],
  );

  const changeSearchQuery = useCallback(
    (nextQuery: string) => {
      setSearchQuery(nextQuery);
      table.setPageIndex(0);
    },
    [table],
  );

  const changeAccountTypeFilter = useCallback(
    (nextFilter: FilterValue<AccountType>) => {
      setAccountTypeFilter(nextFilter);
      table.setPageIndex(0);
    },
    [table],
  );

  const changeStatusFilter = useCallback(
    (nextFilter: FilterValue<AccountStatus>) => {
      setStatusFilter(nextFilter);
      table.setPageIndex(0);
    },
    [table],
  );

  const changeStructureFilter = useCallback(
    (nextFilter: ChartAccountStructureFilter) => {
      setStructureFilter(nextFilter);
      table.setPageIndex(0);
    },
    [table],
  );

  const resetFilters = useCallback(() => {
    setActiveTab(ChartOfAccountsNavs[0]);
    setSearchQuery("");
    setAccountTypeFilter(ChartOfAccountsAllFilterValue);
    setStatusFilter(AccountStatuses.Active);
    setStructureFilter(ChartOfAccountsAllFilterValue);
    table.setPageIndex(0);
  }, [table]);

  const openAddDrawer = useCallback((parentAccount: ChartAccount | null = null) => {
    setDrawerAccount(null);
    setDrawerParentAccount(parentAccount);
    setDrawerMode("add");
    setIsDrawerOpen(true);
  }, []);

  const openEditDrawer = useCallback((account: ChartAccount) => {
    setDrawerAccount(account);
    setDrawerParentAccount(null);
    setDrawerMode("edit");
    setIsDrawerOpen(true);
  }, []);

  const openViewDrawer = useCallback((account: ChartAccount) => {
    setDrawerAccount(account);
    setDrawerParentAccount(null);
    setDrawerMode("view");
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const saveAccount = useCallback(
    (values: ChartAccountFormValues) => {
      const releaseLock = acquireModuleActionLock(
        `financial-setup:chart-of-accounts:submit:${drawerMode}:${drawerAccount?.id ?? values.accountNumber ?? "new"}`,
      );
      if (!releaseLock) return;

      saveAccountMutation.mutate(values, {
        onError: () => {
          releaseLock();
        },
      });
    },
    [drawerAccount?.id, drawerMode, saveAccountMutation],
  );

  const updateAccountStatus = useCallback(
    (account: ChartAccount) => {
      const releaseLock = acquireModuleActionLock(`financial-setup:chart-of-accounts:status:${account.id}`);
      if (!releaseLock) return;

      updateStatusMutation.mutate(
        {
          accountId: account.id,
          status: account.status === AccountStatuses.Active ? AccountStatuses.Inactive : AccountStatuses.Active,
        },
        {
          onError: () => {
            releaseLock();
          },
        },
      );
    },
    [updateStatusMutation],
  );

  const reorderAccount = useCallback(
    (accountId: string, overAccountId: string, placement: ChartOfAccountsDropPlacement) => {
      const activeAccount = flatAccounts.find(({ account }) => account.id === accountId)?.account;
      const overAccount = flatAccounts.find(({ account }) => account.id === overAccountId)?.account;

      setAccounts((current) => moveOrReorderAccount(current, accountId, overAccountId, placement));
      setSorting([]);

      if (activeAccount && overAccount && !isSpecificAccount(overAccount) && placement === "inside") {
        setExpandedIds((current) => new Set([...current, overAccount.id]));
      }
    },
    [flatAccounts, setSorting],
  );

  const canCreate = HasAuthProfileModulePermission(authProfileQuery.data, ChartOfAccountsModuleCode, "create");
  const canExport = HasAuthProfileModulePermission(authProfileQuery.data, ChartOfAccountsModuleCode, "export");
  const canUpdate = HasAuthProfileModulePermission(authProfileQuery.data, ChartOfAccountsModuleCode, "update");
  const permissions = useMemo(
    () => ({
      canCreate,
      canExport,
      canUpdate,
      canView: true,
    }),
    [canCreate, canExport, canUpdate],
  );

  return {
    accountTypeFilter,
    accounts,
    activeTab,
    drawerAccount,
    drawerMode,
    drawerParentAccount,
    expandedIds,
    flatAccounts,
    isDrawerOpen,
    isLoading: accountsQuery.isLoading,
    isRefreshing: accountsQuery.isFetching && !accountsQuery.isLoading,
    lastSyncedAt: accountsQuery.dataUpdatedAt,
    isMutating: saveAccountMutation.isPending || updateStatusMutation.isPending || deleteMutation.isPending,
    permissions,
    searchQuery,
    saveResetToken,
    statusFilter,
    structureFilter,
    table,
    visibleAccounts,
    closeDrawer,
    openAddDrawer,
    openEditDrawer,
    openViewDrawer,
    refreshAccounts: () => {
      void accountsQuery.refetch();
    },
    reorderAccount,
    saveAccount,
    resetFilters,
    setAccountTypeFilter: changeAccountTypeFilter,
    setActiveTab: changeActiveTab,
    setSearchQuery: changeSearchQuery,
    setStatusFilter: changeStatusFilter,
    setStructureFilter: changeStructureFilter,
    toggleExpanded,
    updateAccountStatus,
    deleteAccount: deleteMutation.mutate,
  };
}

function createAccountColumn(
  id: ChartOfAccountsTableColumnKey,
  header: string,
  meta: {
    className: string;
  },
  size: number,
  enableSorting = true,
): ColumnDef<FlattenedChartAccount> {
  return {
    id,
    header,
    accessorFn: (row) =>
      id === "parentPath" ? row.parentPath : id === "accountLevel" ? AccountLevelLabels[row.account.accountLevel] : row.account[id],
    enableSorting,
    size,
    sortingFn: "alphanumeric",
    meta: { ...meta, label: header },
  };
}

function getExpandableAccountIds(accounts: ChartAccount[]) {
  return new Set(
    flattenAccounts(accounts)
      .filter(({ account }) => Boolean(account.children?.length))
      .map(({ account }) => account.id),
  );
}

function getAccountAncestorIds(accounts: ChartAccount[], parentAccountId: string | null) {
  if (!parentAccountId) {
    return [];
  }

  const parentByAccountId = new Map<string, string | null>();

  flattenAccounts(accounts).forEach(({ account }) => {
    parentByAccountId.set(account.id, account.parentId);
  });

  const ancestorIds: string[] = [];
  let currentAccountId: string | null = parentAccountId;

  while (currentAccountId) {
    ancestorIds.push(currentAccountId);
    currentAccountId = parentByAccountId.get(currentAccountId) ?? null;
  }

  return ancestorIds;
}
