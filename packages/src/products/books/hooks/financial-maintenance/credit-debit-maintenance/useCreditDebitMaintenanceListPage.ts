"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type PaginationState, type SortingState, type VisibilityState } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { GetAuthProfileCompanyId } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { fetchCreditDebitMaintenance, saveCreditDebitMaintenance, changeCreditDebitMaintenanceStatus } from "@gr8books/frontend/products/books/services/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceApi";
import { CreditDebitMaintenanceQueryKeys, CreditDebitMaintenanceTableColumns } from "@gr8books/frontend/products/books/constants/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceConstants";
import type { CreditDebitMaintenanceDrawerState, CreditDebitMaintenanceFormValues, CreditDebitMaintenanceRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceTypes";

export function useCreditDebitMaintenanceListPage() {
  const accessToken = useAppStore((state) => state.accessToken);
  const profile = useAuthProfileQuery({ accessToken });
  const companyId = GetAuthProfileCompanyId(profile.data);
  const queryClient = useQueryClient();
  const queryKey = ["credit-debit-maintenance", companyId, profile.data?.user.id];
  const result = useQuery({ queryKey, queryFn: fetchCreditDebitMaintenance, enabled: Boolean(companyId), retry: false });
  const [query, setQuery] = useState("");
  const [memoKind, setMemoKind] = useState("");
  const [status, setStatus] = useState("");
  const [drawer, setDrawer] = useState<CreditDebitMaintenanceDrawerState>(null);
  const [pendingStatus, setPendingStatus] = useState<CreditDebitMaintenanceRecord | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const records = useMemo(() => result.data?.records ?? [], [result.data]);
  const permissions = result.data?.permissions ?? { canView: false, canCreate: false, canUpdate: false, canExport: false };
  const filteredRecords = useMemo(() => records.filter((record) => (!memoKind || record.memoKind === memoKind) && (!status || record.status === status) && [record.memoType, record.memoKind, record.purpose, record.defaultAccount].some(value => value.toLowerCase().includes(query.trim().toLowerCase()))), [records, memoKind, status, query]);
  const saveMutation = useMutation({
    mutationFn: ({ values, id }: { values: CreditDebitMaintenanceFormValues; id?: string }) => saveCreditDebitMaintenance(values, id),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: CreditDebitMaintenanceQueryKeys.all }); setDrawer(null); toast.success("Memo type saved successfully."); },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not save memo type."),
  });
  const statusMutation = useMutation({
    mutationFn: changeCreditDebitMaintenanceStatus,
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: CreditDebitMaintenanceQueryKeys.all }); setPendingStatus(null); toast.success("Memo type status updated."); },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not update status."),
  });
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns its state handlers.
  const table = useReactTable({ data: filteredRecords, columns: CreditDebitMaintenanceTableColumns, state: { pagination, sorting, columnVisibility }, onPaginationChange: setPagination, onSortingChange: setSorting, onColumnVisibilityChange: setColumnVisibility, getCoreRowModel: getCoreRowModel(), getPaginationRowModel: getPaginationRowModel(), getSortedRowModel: getSortedRowModel(), getRowId: record => record.id });
  return { records, filteredRecords, permissions, table, query, setQuery, memoKind, setMemoKind, status, setStatus, drawer, setDrawer, pendingStatus, setPendingStatus, saveMutation, statusMutation, isLoading: result.isLoading || profile.isLoading, isRefreshing: result.isFetching && !result.isLoading, error: result.error, refresh: () => void result.refetch(), lastSyncedAt: result.dataUpdatedAt,
    statistics: { total: records.length, credit: records.filter(r => r.memoKind === "Credit").length, debit: records.filter(r => r.memoKind === "Debit").length, active: records.filter(r => r.status === "Active").length } };
}
