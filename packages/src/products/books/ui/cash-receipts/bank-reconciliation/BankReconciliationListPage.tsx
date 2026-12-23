"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from "@tanstack/react-table";
import { Eye, Files, Landmark, ListChecks, Search, Upload } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { BankReconciliationPersistenceApi, type SavedReconciliationSummary } from "@gr8books/frontend/products/books/services/cash-receipts/bank-reconciliation/BankReconciliationPersistenceApi";
import { BankReconciliationHref } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationConstants";
import { DateRangePicker, type DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableColumnVisibilityButton, ModuleTableResetButton, ModuleTableSearch, ModuleTableToolbar } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { BankReconciliationQueryKeys } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationQueryKeys";

export function BankReconciliationListPage() {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const branchUnitId = Number(activeBranchId);
  const query = useQuery({
    queryKey: BankReconciliationQueryKeys.savedStatements(activeCompanyId, branchUnitId),
    queryFn: () => BankReconciliationPersistenceApi.list(branchUnitId),
    enabled: activeCompanyId !== null && activeBranchId !== null && Number.isFinite(branchUnitId),
  });
  const [search, setSearch] = useState("");
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [sorting, setSorting] = useState<SortingState>([{ id: "endingDate", desc: true }]);

  const filtered = useMemo(() => (query.data ?? []).filter((record) => {
    const term = search.trim().toLowerCase();
    return (!dateRange.from || record.endingDate >= dateRange.from)
      && (!dateRange.to || record.endingDate <= dateRange.to)
      && (!term || [record.statementFileName, record.bankName, record.accountNumber, record.endingDate].some((value) => value.toLowerCase().includes(term)));
  }), [query.data, search, dateRange]);
  const columns = useMemo<ColumnDef<SavedReconciliationSummary>[]>(() => [
    { accessorKey: "statementFileName", header: "Statement File" },
    { accessorKey: "bankName", header: "Bank" },
    { accessorKey: "accountNumber", header: "Account Number" },
    { accessorKey: "endingDate", header: "Ending Date" },
    { accessorKey: "lineCount", header: "Statement Lines" },
    { accessorKey: "createdAt", header: "Imported At" },
    { id: "actions", header: "Actions", enableSorting: false },
  ], []);
  const table = useReactTable({ data: filtered, columns, state: { sorting }, onSortingChange: setSorting, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(), initialState: { pagination: { pageIndex: 0, pageSize: 10 } } });
  const totalLines = (query.data ?? []).reduce((sum, record) => sum + record.lineCount, 0);
  const bankCount = new Set((query.data ?? []).map((record) => record.bankAccountId)).size;
  const lastImported = (query.data ?? []).reduce((latest, record) => record.createdAt > latest ? record.createdAt : latest, "");

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Bank Reconciliation"
        description="Review saved bank statements and their live reconciliation matches."
        eyebrow={<><Landmark className="h-3.5 w-3.5" aria-hidden="true" />Cash receipt</>}
        actionsClassName="w-full justify-start sm:ml-auto sm:w-auto sm:justify-end sm:self-start"
        actions={<Link href={`${BankReconciliationHref}/add`} className={moduleHeaderActionClassNames.primary}><Upload className="h-4 w-4" aria-hidden="true" />Import Bank Statement</Link>}
      />

      <ModuleStatisticCards compact className="!gap-3" isLoading={activeBranchId !== null && query.isPending} items={[
        { label: "Saved Statements", value: query.data?.length ?? 0, helper: "Imported for this branch", icon: Files, tone: "violet" },
        { label: "Statement Lines", value: totalLines, helper: "Rows stored in saved SOAs", icon: ListChecks, tone: "blue" },
        { label: "Bank Accounts", value: bankCount, helper: lastImported ? `Latest import ${new Date(lastImported).toLocaleDateString()}` : "Accounts with saved statements", icon: Landmark, tone: "cyan" },
      ]} />

      {query.isError ? <div role="alert" className="rounded-lg border border-coralpink/30 bg-white p-4 text-sm text-darknavy">Could not load saved bank statements. <button type="button" className="font-semibold text-skyblue underline" onClick={() => void query.refetch()}>Try again</button></div> : null}

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          density="compact"
          variant="embedded"
          table={table}
          tableTitle="Saved bank statements"
          minWidthClassName="min-w-[72rem]"
          paginationStorageKey="bank-reconciliation-saved-statements"
          isLoading={activeBranchId !== null && query.isPending}
          isSyncing={query.isFetching}
          lastSyncedAt={query.dataUpdatedAt ? new Date(query.dataUpdatedAt) : undefined}
          emptyTitle={activeBranchId === null ? "Select a Branch" : query.isError ? "Statements Unavailable" : query.data?.length && filtered.length === 0 ? "No Matching Statements" : "No Saved Bank Statements"}
          emptyDescription={activeBranchId === null ? "Select a branch to view its saved statements." : query.isError ? "Retry loading the saved statements." : query.data?.length && filtered.length === 0 ? "No saved statements match the current search or date range. Clear the filters to see all statements." : "Import a bank statement to create the first reconciliation record."}
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          toolbar={<ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!p-3 sm:!gap-2 xl:!grid-cols-[minmax(0,1fr)_auto]"><div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(16rem,1fr)_minmax(14rem,0.7fr)_auto]"><ModuleTableSearch label="Search saved statements" placeholder="Search file, bank, account..." value={search} onChange={setSearch} /><DateRangePicker label="Statement Ending Date" value={dateRange} onChange={setDateRange} /><div className="grid grid-cols-2 gap-2"><ModuleTableColumnVisibilityButton table={table} /><ModuleTableResetButton className="px-2" isRefreshing={query.isFetching} onClick={() => { setSearch(""); setDateRange({ from: "", to: "" }); setSorting([{ id: "endingDate", desc: true }]); void query.refetch(); }}><span className="sr-only">Refresh</span></ModuleTableResetButton></div></div></ModuleTableToolbar>}
          renderRow={(row) => <tr key={row.id} className="module-table-row border-b border-darknavy/8 last:border-b-0">{row.getVisibleCells().map((cell) => <td key={cell.id}>{cell.column.id === "statementFileName" ? <span className="font-semibold text-darknavy">{row.original.statementFileName}</span> : cell.column.id === "bankName" ? row.original.bankName : cell.column.id === "accountNumber" ? row.original.accountNumber : cell.column.id === "endingDate" ? row.original.endingDate : cell.column.id === "lineCount" ? <span className="font-medium tabular-nums">{row.original.lineCount}</span> : cell.column.id === "createdAt" ? new Date(row.original.createdAt).toLocaleString() : cell.column.id === "actions" ? <Link href={`${BankReconciliationHref}/view/${row.original.id}`} aria-label={`View ${row.original.statementFileName}`} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-darknavy/15 px-2.5 text-xs font-semibold text-darknavy transition hover:border-skyblue/50 hover:text-skyblue"><Eye className="h-3.5 w-3.5" aria-hidden="true" />View</Link> : null}</td>)}</tr>}
        />
      </div>
    </section>
  );
}
