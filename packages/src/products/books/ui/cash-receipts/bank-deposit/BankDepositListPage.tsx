"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from "@tanstack/react-table";
import { Ban, Clock3, FileText, Landmark, Plus, Search, CheckCircle2, Hourglass, CircleX } from "lucide-react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { BankDepositHref } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-deposit/BankDepositConstants";
import { BankDepositApi } from "@gr8books/frontend/products/books/services/cash-receipts/bank-deposit/BankDepositApi";
import type { BankDepositRecord } from "@gr8books/frontend/products/books/types/cash-receipts/bank-deposit/BankDepositTypes";
import type { BankDepositStatus } from "@gr8books/frontend/products/books/types/cash-receipts/bank-deposit/BankDepositTypes";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker, type DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { EmptyAmountRange, type AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTableActions, ModuleTableActionLink } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableColumnVisibilityButton, ModuleTableFilterSelect, ModuleTableResetButton, ModuleTableSearch, ModuleTableToolbar } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const money = (amount: number, currency: string) => `${currency} ${amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function BankDepositListPage() {
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const [records, setRecords] = useState<BankDepositRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<BankDepositStatus | "all">("all");
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState<AmountRangeValue>(EmptyAmountRange);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  useEffect(() => {
    if (!activeBranchId) { setLoading(false); return; }
    let live = true;
    setLoading(true);
    BankDepositApi.list(Number(activeBranchId)).then((rows) => { if (live) { setRecords(rows); setLastSyncedAt(new Date()); setError(""); } })
      .catch((cause) => { if (live) setError(getApiErrorMessage(cause, "Could not load bank deposits.")); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [activeBranchId, refreshKey]);

  const filtered = useMemo(() => records.filter((record) => {
    const term = search.trim().toLowerCase();
    return (status === "all" || record.status === status)
      && (!dateRange.from || record.depositDate >= dateRange.from)
      && (!dateRange.to || record.depositDate <= dateRange.to)
      && (!amountRange.from || record.totalAmount >= Number(amountRange.from))
      && (!amountRange.to || record.totalAmount <= Number(amountRange.to))
      && (!term || [record.depositNo, record.bankName, record.bankAccountNo, record.bankAccountCode, record.depositSlipNo ?? ""].some((value) => value.toLowerCase().includes(term)));
  }), [records, search, status, dateRange, amountRange]);
  const columns = useMemo<ColumnDef<BankDepositRecord>[]>(() => [
    { accessorKey: "depositNo", header: "Deposit No." },
    { accessorKey: "depositDate", header: "Deposit Date" },
    { id: "bank", header: "Bank / Account", accessorFn: (row) => `${row.bankName} ${row.bankAccountNo}` },
    { accessorKey: "depositSlipNo", header: "Deposit Slip No." },
    { id: "receiptCount", header: "Receipts", accessorFn: (row) => row.items.length },
    { accessorKey: "totalAmount", header: "Total Amount" },
    { accessorKey: "status", header: "Status" },
    { id: "actions", header: "Actions" },
  ], []);
  const table = useReactTable({ data: filtered, columns, state: { sorting }, onSortingChange: setSorting, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(), initialState: { pagination: { pageIndex: 0, pageSize: 10 } } });

  return <section className="grid gap-3">
    <ModuleHeader variant="panel" titleAs="h1" title="Bank Deposit" description="Group posted cash receipts and record their deposit to a company bank account."
      eyebrow={<><Landmark className="h-3.5 w-3.5" aria-hidden="true" /> Cash receipt</>}
      actions={<Link href={`${BankDepositHref}/add`} className={moduleHeaderActionClassNames.primary}><Plus className="h-4 w-4" /> Create Bank Deposit</Link>} />
    <ModuleStatisticCards compact isLoading={loading} items={[
      { label: "Total Deposits", value: records.length, summary: "All time", icon: FileText, tone: "violet", isActive: status === "all", onClick: () => setStatus("all") },
      { label: "Draft", value: records.filter((row) => row.status === "DRAFT").length, icon: Clock3, tone: "blue", isActive: status === "DRAFT", onClick: () => setStatus("DRAFT") },
      { label: "For Approval", value: records.filter((row) => row.status === "FOR_APPROVAL").length, icon: Hourglass, tone: "amber", isActive: status === "FOR_APPROVAL", onClick: () => setStatus("FOR_APPROVAL") },
      { label: "Disapproved", value: records.filter((row) => row.status === "DISAPPROVED").length, icon: CircleX, tone: "red", isActive: status === "DISAPPROVED", onClick: () => setStatus("DISAPPROVED") },
      { label: "Posted", value: records.filter((row) => row.status === "POSTED").length, icon: CheckCircle2, tone: "emerald", isActive: status === "POSTED", onClick: () => setStatus("POSTED") },
      { label: "Cancelled", value: records.filter((row) => row.status === "CANCELLED").length, icon: Ban, tone: "slate", isActive: status === "CANCELLED", onClick: () => setStatus("CANCELLED") },
    ]} />
    {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
    <ModuleTable density="compact" isLoading={loading} table={table} tableTitle="Bank deposits" minWidthClassName="min-w-[72rem]" paginationStorageKey="bank-deposits" emptyIcon={<Search className="h-5 w-5" />} emptyTitle="No bank deposits found" emptyDescription="Try another deposit number, bank, date range, amount, or status." lastSyncedAt={lastSyncedAt ?? undefined} pageSizeOptions={[5, 10, 15, 20, 25, 50]}
      toolbar={<ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
          <ModuleTableSearch label="Search bank deposits" value={search} onChange={setSearch} placeholder="Search by deposit no., bank, account, or slip no." />
          <DateRangePicker label="Deposit Date Range" value={dateRange} onChange={setDateRange} />
          <AmountRangePicker label="Total Amount" value={amountRange} onChange={setAmountRange} />
          <ModuleTableFilterSelect label="Status" value={status} options={[{ label: "All statuses", value: "all" }, { label: "Draft", value: "DRAFT" }, { label: "For Approval", value: "FOR_APPROVAL" }, { label: "Disapproved", value: "DISAPPROVED" }, { label: "Posted", value: "POSTED" }, { label: "Cancelled", value: "CANCELLED" }]} onChange={(value) => setStatus(value as BankDepositStatus | "all")} />
        </div>
        <div className="grid grid-cols-2 gap-2 xl:w-[7rem]"><ModuleTableColumnVisibilityButton table={table} /><ModuleTableResetButton className="px-2" isRefreshing={loading} onClick={() => { setSearch(""); setStatus("all"); setDateRange({ from: "", to: "" }); setAmountRange(EmptyAmountRange); setSorting([]); setRefreshKey((key) => key + 1); }} /></div>
      </ModuleTableToolbar>}
      renderRow={(row) => <tr key={row.id} className="module-table-row border-b border-darknavy/8 last:border-b-0">
        {row.getVisibleCells().map((cell) => <td key={cell.id}>
          {cell.column.id === "depositNo" ? <Link className="font-semibold text-skyblue" href={`${BankDepositHref}/view/${row.original.id}`}>{row.original.depositNo}</Link>
            : cell.column.id === "bank" ? `${row.original.bankName} · ${row.original.bankAccountNo}`
            : cell.column.id === "receiptCount" ? row.original.items.length
            : cell.column.id === "totalAmount" ? <span className="font-semibold">{money(row.original.totalAmount, row.original.currencyCode)}</span>
            : cell.column.id === "status" ? <ModuleStatusBadge status={row.original.status === "POSTED" ? "Posted" : row.original.status === "FOR_APPROVAL" ? "For Approval" : row.original.status === "DISAPPROVED" ? "Disapproved" : row.original.status === "CANCELLED" ? "Cancelled" : "Draft"} />
            : cell.column.id === "actions" ? <ModuleTableActions className="justify-center"><ModuleTableActionLink href={`${BankDepositHref}/view/${row.original.id}`} label={`View bank deposit ${row.original.depositNo}`} title="View" variant="view" /></ModuleTableActions>
            : String(row.original[cell.column.id as keyof BankDepositRecord] ?? "")}
        </td>)}
      </tr>} />
  </section>;
}
