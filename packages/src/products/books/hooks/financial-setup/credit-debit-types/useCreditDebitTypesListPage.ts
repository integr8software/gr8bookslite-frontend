"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type PaginationState, type SortingState, type VisibilityState } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { GetAuthProfileCompanyId } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { fetchCreditDebitTypes, saveCreditDebitTypes, changeCreditDebitTypesStatus } from "@gr8books/frontend/products/books/services/financial-setup/credit-debit-types/CreditDebitTypesApi";
import { CreditDebitTypesTableColumns } from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import type { CreditDebitTypesDrawerState, CreditDebitTypesFormValues, CreditDebitTypesRecord } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useCreditDebitTypesListPage() {
  const accessToken = useAppStore((state) => state.accessToken);
  const profile = useAuthProfileQuery({ accessToken });
  const companyId = GetAuthProfileCompanyId(profile.data);
  const queryClient = useQueryClient();
  const queryKey = ["credit-debit-types", companyId, profile.data?.user.id];
  const result = useQuery({ queryKey, queryFn: fetchCreditDebitTypes, enabled: Boolean(companyId), retry: false });
  const [query, setQuery] = useState("");
  const [memoKind, setMemoKind] = useState("");
  const [status, setStatus] = useState("");
  const [drawer, setDrawer] = useState<CreditDebitTypesDrawerState>(null);
  const [pendingStatus, setPendingStatus] = useState<CreditDebitTypesRecord | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const records = useMemo(() => result.data?.records ?? [], [result.data]);
  const permissions = result.data?.permissions ?? { canView: false, canCreate: false, canUpdate: false, canExport: false, canImport: false };
  const filteredRecords = useMemo(() => records.filter((record) => (!memoKind || record.memoKind === memoKind) && (!status || record.status === status) && [record.name, record.memoKind, record.description, record.defaultCoaCode, record.defaultCoaTitle].some(value => value.toLowerCase().includes(query.trim().toLowerCase()))), [records, memoKind, status, query]);
  const saveMutation = useMutation({
    mutationFn: ({ values, id }: { values: CreditDebitTypesFormValues; id?: string }) => saveCreditDebitTypes(values, id),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey }); setDrawer(null); toast.success("Memo type saved successfully."); },
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not save memo type.")),
  });
  const [isImportOpen, setIsImportOpen] = useState(false);
  /** Saves one import batch through the normal create request, then reloads the list once. */
  const importCreditDebitTypes = async (batch: CreditDebitTypesFormValues[]) => {
    try {
      for (const values of batch) await saveCreditDebitTypes(values);
    } finally {
      await queryClient.invalidateQueries({ queryKey });
    }
  };
  const statusMutation = useMutation({
    mutationFn: changeCreditDebitTypesStatus,
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey }); setPendingStatus(null); toast.success("Memo type status updated."); },
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not update status.")),
  });
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns its state handlers.
  const table = useReactTable({ data: filteredRecords, columns: CreditDebitTypesTableColumns, state: { pagination, sorting, columnVisibility }, onPaginationChange: setPagination, onSortingChange: setSorting, onColumnVisibilityChange: setColumnVisibility, getCoreRowModel: getCoreRowModel(), getPaginationRowModel: getPaginationRowModel(), getSortedRowModel: getSortedRowModel(), getRowId: record => record.id });
  return { records, filteredRecords, permissions, table, query, setQuery, memoKind, setMemoKind, status, setStatus, drawer, setDrawer, isImportOpen, setIsImportOpen, importCreditDebitTypes, pendingStatus, setPendingStatus, saveMutation, statusMutation, isLoading: result.isLoading || profile.isLoading, isRefreshing: result.isFetching && !result.isLoading, error: result.error, refresh: () => void result.refetch(), lastSyncedAt: result.dataUpdatedAt,
    statistics: { total: records.length, credit: records.filter(r => r.memoKind === "Credit").length, debit: records.filter(r => r.memoKind === "Debit").length, active: records.filter(r => r.status === "Active").length } };
}
