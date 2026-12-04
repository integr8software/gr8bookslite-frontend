"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type PaginationState, type SortingState } from "@tanstack/react-table";
import { LoaderCircle, RefreshCw, Search } from "lucide-react";
import toast from "react-hot-toast";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import type { AppCopyFromColumnLabels, AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import {
  TransactionCopyFromFilters,
  type TransactionCopyFromFiltersValue,
} from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromFilters";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const CopyFromPageSizeOptions = [5, 10, 15, 20, 25, 50];

export function TransactionCopyFromDialog({
  columnLabels,
  density = "default",
  activePartyDisplayName,
  activeSource,
  disabledIds = new Set(),
  disabledReasons = new Map(),
  filters,
  filteredRecords,
  isOpen,
  isApplying,
  isLoading = false,
  lockedPartyName,
  pagination,
  selectionMode,
  showClearSelection,
  selectedIds,
  displayMode,
  targetLabel,
  onApply,
  onRefresh,
  onClearSelection,
  onClose,
  onFiltersChange,
  onPaginationChange,
  onToggleBatch,
  onToggleRecord,
}: {
  columnLabels?: AppCopyFromColumnLabels;
  density?: "default" | "compact";
  activePartyDisplayName?: string;
  activeSource: string;
  disabledIds?: Set<string>;
  disabledReasons?: Map<string, string>;
  filters: TransactionCopyFromFiltersValue;
  filteredRecords: AppCopyFromRecord[];
  isOpen: boolean;
  isApplying: boolean;
  isLoading?: boolean;
  lockedPartyName?: string;
  pagination: PaginationState;
  selectionMode: "multiple" | "single";
  showClearSelection?: boolean;
  selectedIds: string[];
  displayMode: "default" | "petty-cash-voucher" | "cash-advance-disbursement";
  targetLabel: string;
  onApply: () => void;
  onRefresh?: () => Promise<unknown> | void;
  onClearSelection?: () => void;
  onClose: () => void;
  onFiltersChange: (value: TransactionCopyFromFiltersValue) => void;
  onPaginationChange: (value: PaginationState | ((current: PaginationState) => PaginationState)) => void;
  onToggleBatch?: (recordIds: string[], shouldSelect: boolean) => void;
  onToggleRecord: (recordId: string) => void;
}) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(() => new Date());
  const amountLabel = columnLabels?.amount ?? (displayMode === "petty-cash-voucher" ? "Gross Amount" : "Amount");
  const isCashAdvanceDisbursement = displayMode === "cash-advance-disbursement";
  // The fund-voucher mode serves both PCR (Petty Cash Voucher) and RFR (Revolving Fund) copies.
  const fundVoucherShort = activeSource === "Revolving Fund" ? "RF" : "PCV";
  const fundVoucherName = activeSource === "Revolving Fund" ? "Revolving Fund Vouchers" : "Petty Cash Vouchers";
  const columns = useMemo<ColumnDef<AppCopyFromRecord>[]>(
    () => [
      {
        id: "selection",
        enableSorting: false,
        size: 56,
        minSize: 56,
        maxSize: 56,
        meta: {
          className:
            "sticky left-0 z-30 !w-14 bg-slate-50 !px-0 text-center first:!pl-0 last:!pr-0 shadow-[6px_0_12px_rgba(33,39,56,0.08)]",
        },
        header: ({ table }) => {
          if (selectionMode === "single") {
            return <span className="text-xs font-semibold text-darknavy/65">Choose</span>;
          }

          const visibleRecordIds = table.getRowModel().rows.map((row) => row.original.id);
          const selectableRecordIds = visibleRecordIds.filter((recordId) => !disabledIds.has(recordId));
          const hasSelectableRows = selectableRecordIds.length > 0;
          const isAllSelectableSelected = hasSelectableRows && selectableRecordIds.every((recordId) => selectedIds.includes(recordId));
          const isPartiallySelected = selectableRecordIds.some((recordId) => selectedIds.includes(recordId)) && !isAllSelectableSelected;

          return (
            <input
              type="checkbox"
              checked={isAllSelectableSelected}
              ref={(input) => {
                if (input) {
                  input.indeterminate = isPartiallySelected;
                }
              }}
              disabled={!hasSelectableRows}
              onChange={() => {
                if (!hasSelectableRows) {
                  return;
                }

                if (onToggleBatch) {
                  onToggleBatch(selectableRecordIds, !isAllSelectableSelected);
                  return;
                }

                if (isAllSelectableSelected) {
                  selectableRecordIds.forEach((recordId) => {
                    if (selectedIds.includes(recordId)) {
                      onToggleRecord(recordId);
                    }
                  });
                  return;
                }

                selectableRecordIds.forEach((recordId) => {
                  if (!selectedIds.includes(recordId)) {
                    onToggleRecord(recordId);
                  }
                });
              }}
              className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/35 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Select visible copy from rows"
            />
          );
        },
      },
      {
        accessorKey: "sourceNo",
        enableSorting: isCashAdvanceDisbursement,
        header: columnLabels?.sourceNo ?? (displayMode === "petty-cash-voucher" ? `${fundVoucherShort} No.` : "Transaction No"),
        size: 150,
      },
      {
        accessorKey: "documentDate",
        enableSorting: isCashAdvanceDisbursement,
        header: columnLabels?.documentDate ?? (displayMode === "petty-cash-voucher" ? `${fundVoucherShort} Date` : "Transaction Date"),
        size: 190,
      },
      {
        accessorKey: "partyName",
        enableSorting: isCashAdvanceDisbursement,
        header: "Party Name",
        size: 190,
      },
      {
        accessorKey: "amount",
        enableSorting: isCashAdvanceDisbursement,
        sortingFn: (rowA, rowB) => parseMoneyNumberInput(rowA.original.amount) - parseMoneyNumberInput(rowB.original.amount),
        header: amountLabel,
        size: 160,
        meta: { className: "text-right tabular-nums [&>div]:justify-end" },
      },
      ...(isCashAdvanceDisbursement ? [{
        accessorKey: "unliquidatedBalance",
        header: "Unliquidated Balance",
        size: 170,
        sortingFn: (rowA, rowB) => parseMoneyNumberInput(rowA.original.unliquidatedBalance) - parseMoneyNumberInput(rowB.original.unliquidatedBalance),
        meta: { className: "text-right tabular-nums [&>div]:justify-end" },
      }, {
        accessorKey: "status",
        header: "Status",
        size: 140,
      }] satisfies ColumnDef<AppCopyFromRecord>[] : [{
        accessorKey: "remarks",
        enableSorting: false,
        header: "Remarks",
        size: 240,
        meta: { className: "text-right [&>div]:justify-end" },
      }] satisfies ColumnDef<AppCopyFromRecord>[]),
    ],
    [amountLabel, columnLabels, disabledIds, displayMode, fundVoucherShort, isCashAdvanceDisbursement, onToggleBatch, onToggleRecord, selectedIds, selectionMode],
  );
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table is the shared table engine for module dialogs.
  const table = useReactTable({
    columns,
    data: filteredRecords,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onPaginationChange,
    onSortingChange: setSorting,
    state: { pagination, sorting },
  });

  async function refreshRecords() {
    if (isRefreshing || !onRefresh) return;
    setIsRefreshing(true);
    try {
      const result = await onRefresh();
      const results = Array.isArray(result) ? result : [result];
      if (results.some((entry) => entry && typeof entry === "object" && "isError" in entry && entry.isError === true)) {
        throw new Error("Source refresh failed");
      }
      setLastRefreshedAt(new Date());
      onPaginationChange((current) => ({ ...current, pageIndex: 0 }));
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not refresh the source records. Please try again."));
    } finally {
      setIsRefreshing(false);
    }
  }

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <ModuleResizableDialog
      actions={<AppCopyFromDialogActions lastRefreshedAt={lastRefreshedAt} />}
      bodyClassName="flex min-h-0 flex-col p-0"
      closeLabel="Close copy from dialog"
        description={
          displayMode === "petty-cash-voucher"
            ? `Select eligible ${fundVoucherName.toLowerCase()} to include in this replenishment.`
            :
        selectionMode === "single"
          ? `Select one source transaction to copy into this ${targetLabel}.`
          : `Select one or more source transactions to copy into this ${targetLabel}.`
      }
      footer={<AppCopyFromFooter displayMode={displayMode} fundVoucherShort={fundVoucherShort} isApplying={isApplying} selectedCount={selectedIds.length} onApply={onApply} />}
      footerClassName="px-4 py-2.5"
      isOpen={isOpen}
      normalClassName="h-[calc(100dvh-2rem)] max-h-[42rem] max-w-[84rem]"
      title={displayMode === "petty-cash-voucher" ? `Select ${fundVoucherName}` : `Copy From ${activeSource}`}
      titleId="copy-from-dialog-title"
      onClose={onClose}
    >
      {activePartyDisplayName ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 bg-sky-50/80 px-5 py-2.5 text-xs text-darknavy">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-skyblue" />
            <span>
              Transactions restricted to: <strong className="font-semibold text-darknavy">{activePartyDisplayName}</strong>
            </span>
            <span className="text-darknavy/50">
              (Transactions from other parties cannot be selected)
            </span>
          </div>
          {!lockedPartyName && onClearSelection && selectedIds.length > 0 ? (
            <button
              type="button"
              onClick={onClearSelection}
              className="text-xs font-semibold text-skyblue hover:underline"
            >
              Clear selection to choose another party
            </button>
          ) : null}
        </div>
      ) : showClearSelection && onClearSelection && selectedIds.length > 0 ? (
        <div className="flex justify-end border-b border-sky-100 bg-sky-50/80 px-5 py-2.5">
          <button
            type="button"
            onClick={onClearSelection}
            className="text-xs font-semibold text-skyblue hover:underline"
          >
            Clear selection
          </button>
        </div>
      ) : null}
      <ModuleTable
        density={density}
        enableColumnReorder={false}
        emptyDescription={
          isLoading
            ? "Fetching available transactions."
            : displayMode === "petty-cash-voucher"
              // Only released cash can be replenished (decision 2026-11-28): say so, or an unreleased voucher looks lost.
              ? "Only approved vouchers whose cash is released are listed. Release Cash on the voucher first."
              : "Try a different source number, party, amount, date, or remarks."
        }
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle={isLoading ? "Loading transactions..." : "No transactions found"}
        maxHeightClassName="min-h-0 flex-1"
        minWidthClassName={isCashAdvanceDisbursement ? "min-w-[72rem]" : "min-w-[62rem]"}
        pageSizeOptions={CopyFromPageSizeOptions}
        paginationDensity="compact"
        paginationLabel={isCashAdvanceDisbursement ? "cash advances" : "transactions"}
        paginationStorageKey={`copy-from:${activeSource}:default-10`}
        renderRow={({ id, original }) => {
          const isSelected = selectedIds.includes(original.id);
          const isDisabled = disabledIds.has(original.id);
          const disabledReason = disabledReasons.get(original.id);

          return (
            <tr
              key={id}
              onClick={(event) => {
                if (isDisabled) {
                  return;
                }

                const target = event.target;
                if (target instanceof HTMLElement && target.closest("input, button, a, select, textarea, label")) {
                  return;
                }

                onToggleRecord(original.id);
              }}
              className={joinClasses(
                "module-table-row border-b border-darknavy/8 last:border-b-0",
                isDisabled ? "cursor-not-allowed bg-slate-50/60 opacity-45" : "cursor-pointer",
                isSelected && "bg-skyblue/10",
              )}
              title={isDisabled && disabledReason ? disabledReason : undefined}
            >
              <td
                className={joinClasses(
                  "sticky left-0 z-20 !w-14 !p-0 text-center shadow-[6px_0_12px_rgba(33,39,56,0.08)]",
                  isSelected ? "bg-skyblue/10" : "bg-white",
                  isDisabled && "!bg-slate-50",
                )}
              >
                <input
                  type={selectionMode === "single" ? "radio" : "checkbox"}
                  name={selectionMode === "single" ? `copy-from-${activeSource}-selection` : undefined}
                  checked={isSelected}
                  disabled={isDisabled}
                  onChange={() => onToggleRecord(original.id)}
                  className={joinClasses(
                    "h-4 w-4 border-darknavy/20 text-skyblue focus:ring-skyblue/35",
                    selectionMode === "single" ? "rounded-full" : "rounded",
                    isDisabled && "cursor-not-allowed opacity-50",
                  )}
                  aria-label={`Select ${original.sourceNo}`}
                />
              </td>
              <td className="font-semibold text-darknavy">
                <div className="flex items-center gap-2">
                  <span>{original.sourceNo}</span>
                  {isDisabled && disabledReason ? (
                    <span className="inline-flex items-center rounded border border-darknavy/10 bg-darknavy/5 px-1.5 py-0.5 text-[10px] font-medium text-darknavy/60">
                      {disabledReason}
                    </span>
                  ) : null}
                </div>
              </td>
              <td>{formatCopyFromDate(original.documentDate)}</td>
              <td>{formatCopyFromText(original.partyName)}</td>
              <td className="text-right font-semibold tabular-nums text-darknavy">
                {formatCopyFromTableAmount(displayMode === "petty-cash-voucher" ? original.grossAmount : original.amount, original.currency)}
              </td>
              {isCashAdvanceDisbursement ? (
                <>
                  <td className="text-right font-semibold tabular-nums text-darknavy">
                    {formatCopyFromTableAmount(original.unliquidatedBalance, original.currency)}
                  </td>
                  <td>{formatCopyFromText(original.status)}</td>
                </>
              ) : (
                <td className="max-w-md text-darknavy/65">
                  <span className="line-clamp-2">{formatCopyFromText(original.remarks)}</span>
                </td>
              )}
            </tr>
          );
        }}
        rootClassName="flex min-h-0 flex-1 flex-col rounded-none border-0 shadow-none"
        scrollContainerClassName="min-h-0 flex-1 overflow-auto"
        table={table}
        toolbar={<TransactionCopyFromFilters amountLabel={`${amountLabel} Range`} isRefreshing={isRefreshing} value={filters} onChange={onFiltersChange} onRefresh={onRefresh ? refreshRecords : undefined} />}
        variant="embedded"
      />
    </ModuleResizableDialog>,
    document.body,
  );
}

function AppCopyFromDialogActions({ lastRefreshedAt }: { lastRefreshedAt: Date }) {
  return (
    <div className="flex items-center gap-2">
      <div className="inline-flex h-8 items-center gap-2 rounded-md border border-darknavy/10 bg-white px-2.5 text-xs font-semibold text-darknavy/58 shadow-sm shadow-darknavy/5">
        <RefreshCw className="h-3.5 w-3.5 text-citron" aria-hidden="true" />
        Live
        <span className="font-medium text-darknavy/42">{formatCopyFromLiveTime(lastRefreshedAt)}</span>
      </div>
    </div>
  );
}

function AppCopyFromFooter({
  displayMode,
  fundVoucherShort,
  isApplying,
  selectedCount,
  onApply,
}: {
  displayMode: "default" | "petty-cash-voucher" | "cash-advance-disbursement";
  fundVoucherShort: string;
  isApplying: boolean;
  selectedCount: number;
  onApply: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="text-sm font-semibold text-darknavy/65">
        {selectedCount} {displayMode === "petty-cash-voucher" ? `${fundVoucherShort}s` : "records"} selected
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          disabled={selectedCount === 0 || isApplying}
          aria-busy={isApplying}
          onClick={onApply}
          className="theme-accent-contrast-text inline-flex h-9 items-center justify-center gap-2 rounded-md bg-skyblue px-4 text-sm font-semibold transition hover:bg-skyblue/85 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isApplying ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {isApplying ? "Copying..." : "Apply"}
        </button>
      </div>
    </div>
  );
}


function parseCopyFromAmount(value: number | string | undefined) {
  return parseMoneyNumberInput(value);
}

function formatCopyFromAmount(value: number | string | undefined) {
  return new Intl.NumberFormat("en-PH", {
    currency: "PHP",
    style: "currency",
  }).format(parseCopyFromAmount(value));
}

function formatCopyFromLiveTime(value: Date) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(value);
}

function formatCopyFromDate(value: string | undefined) {
  return formatCopyFromText(value);
}

function formatCopyFromText(value: string | undefined) {
  return value?.trim() ?? "";
}

function formatCopyFromTableAmount(value: number | string | undefined, currency?: string) {
  if (value === undefined || (typeof value === "string" && value.trim() === "")) {
    return "";
  }

  return currency ? `${currency} ${formatAmount(parseCopyFromAmount(value))}` : formatCopyFromAmount(value);
}
