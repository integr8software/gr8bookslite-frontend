"use client";

import { useCallback, useDeferredValue, useMemo, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
  createBlankGoodsIssueLineEntry,
  createGoodsIssueFormValues,
  createGoodsIssueFormValuesFromRecord,
  createGoodsIssueRecordFromForm,
  GoodsIssueMaterialRequestCopyRecords,
  getInitialGoodsIssues,
  writeStoredGoodsIssues,
} from "@gr8books/frontend/products/books/data/inventory/goods-issue/GoodsIssueData";
import { GoodsIssueStatusFilters } from "@gr8books/frontend/products/books/constants/inventory/goods-issue/GoodsIssueConstants";
import type {
  GoodsIssueActionMode,
  GoodsIssueFormValues,
  GoodsIssueAccountingEntry,
  GoodsIssueLineEntry,
  GoodsIssueRecord,
  GoodsIssueStatus,
} from "@gr8books/frontend/products/books/types/inventory/goods-issue/GoodsIssueTypes";
import { validateGoodsIssueForm } from "@gr8books/frontend/products/books/validations/inventory/goods-issue/GoodsIssueValidation";
import { useDeliveryReceiptStore } from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceipt";
import { useSalesOrderStore } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrder";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

type GoodsIssueStoreState = {
  isLoading: boolean;
  issues: GoodsIssueRecord[];
  lastSyncedAt: number;
  updateIssueStatus: (issue: GoodsIssueRecord, status: GoodsIssueStatus) => void;
};

export function useGoodsIssueStore<TSelected = GoodsIssueStoreState>(selector?: (state: GoodsIssueStoreState) => TSelected) {
  const [issues, setIssues] = useState(getInitialGoodsIssues);
  const [lastSyncedAt] = useState(() => Date.now());
  const updateIssueStatus = useCallback((issue: GoodsIssueRecord, status: GoodsIssueStatus) => {
    setIssues((currentIssues) =>
      persistGoodsIssues(
        currentIssues.map((currentIssue) =>
          currentIssue.id === issue.id
            ? {
                ...currentIssue,
                formValues: currentIssue.formValues ? { ...currentIssue.formValues, status } : currentIssue.formValues,
                status,
              }
            : currentIssue,
        ),
      ),
    );
    toast.success(`Goods issue marked as ${status}.`);
  }, []);
  const state = useMemo<GoodsIssueStoreState>(
    () => ({ isLoading: false, issues, lastSyncedAt, updateIssueStatus }),
    [issues, lastSyncedAt, updateIssueStatus],
  );

  return selector ? selector(state) : (state as TSelected);
}

export function useGoodsIssueActionForm(mode: GoodsIssueActionMode, recordId?: string, onSaved?: (record: GoodsIssueRecord) => void) {
  const initialRecord = mode === "add" ? null : (getInitialGoodsIssues().find((issue) => issue.id === recordId) ?? null);
  const [loadedRecord, setLoadedRecord] = useState<GoodsIssueRecord | null>(initialRecord);
  const [values, setValues] = useState<GoodsIssueFormValues>(() =>
    initialRecord ? createGoodsIssueFormValuesFromRecord(initialRecord) : createGoodsIssueFormValues(),
  );
  const deliveryReceipts = useDeliveryReceiptStore((state) => state.receipts);
  const salesOrders = useSalesOrderStore((state) => state.orders);
  // DR/SO numbers a Goods Issue may not reference: sales deliveries are recorded on the DR.
  const salesDocumentNumbers = useMemo(
    () => [...deliveryReceipts.map((receipt) => receipt.transactionNo), ...salesOrders.map((order) => order.transNo)],
    [deliveryReceipts, salesOrders],
  );

  function updateField<Key extends keyof GoodsIssueFormValues>(key: Key, value: GoodsIssueFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function updateLineEntries(lineEntries: GoodsIssueLineEntry[]) {
    setValues((current) => ({ ...current, lineEntries }));
  }

  function updateAccountingEntries(accountingEntries: GoodsIssueAccountingEntry[]) {
    setValues((current) => ({ ...current, accountingEntries }));
  }

  function copyFromMaterialRequests(recordIds: string[]) {
    const selectedRequests = GoodsIssueMaterialRequestCopyRecords.filter((record) => recordIds.includes(record.id));

    if (selectedRequests.length === 0) {
      toast.error("Select at least one material request to copy.");
      return;
    }

    const firstRequest = selectedRequests[0];

    if (!firstRequest) {
      toast.error("Select at least one material request to copy.");
      return;
    }

    setValues((current) => ({
      ...current,
      documentDate: firstRequest.documentDate || current.documentDate,
      icNo: firstRequest.source === "Inventory Count" ? firstRequest.sourceNo : current.icNo,
      joNo: firstRequest.source === "Job Order" ? firstRequest.sourceNo : current.joNo,
      mrNo: firstRequest.source === "Material Request" ? firstRequest.sourceNo : current.mrNo,
      rrNo: firstRequest.source === "Receiving Report" ? firstRequest.sourceNo : current.rrNo,
      sourceWarehouse: firstRequest.warehouse || current.sourceWarehouse,
      transactionType:
        firstRequest.source === "Inventory Count"
          ? "Variance"
          : firstRequest.source === "Material Request"
            ? "Material Request Issue"
            : current.transactionType,
      vceCode: firstRequest.partyCode,
      vceName: firstRequest.partyName,
      lineEntries: selectedRequests.map((request) =>
        createBlankGoodsIssueLineEntry({
          itemName: request.remarks,
          itemCategory: request.itemCategory,
          itemCode: request.itemCode,
          issueQuantity: request.requestedQuantity,
          remainingQuantity: "0.00",
          referenceNo: request.sourceNo,
          uom: request.uom,
        }),
      ),
    }));
    toast.success("Material request copied to goods issue.");
  }

  function submitIssue() {
    const validation = validateGoodsIssueForm(values, salesDocumentNumbers);

    if (!validation.isValid) {
      toast.error(validation.message ?? "Review the goods issue details.");
      return;
    }

    const nextRecord = createGoodsIssueRecordFromForm(values, mode === "edit" ? (loadedRecord ?? undefined) : undefined);
    const nextIssues = upsertGoodsIssueRecord(nextRecord);

    writeStoredGoodsIssues(nextIssues);
    setLoadedRecord(nextRecord);
    toast.success(mode === "edit" ? "Goods issue updated." : "Goods issue saved.");
    onSaved?.(nextRecord);
  }

  return {
    copyFromMaterialRequests,
    isRecordMissing: mode !== "add" && !initialRecord,
    submitIssue,
    updateField,
    updateAccountingEntries,
    updateLineEntries,
    values,
  };
}

export function useGoodsIssueTable(issues: GoodsIssueRecord[]) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  const [query, setQueryState] = useState("");
  const [dateRange, setDateRangeState] = useState<DateRangeValue>({
    from: "",
    to: "",
  });
  const [amountRange, setAmountRangeState] = useState<AmountRangeValue>({
    from: "",
    to: "",
  });
  const [sorting, setSorting] = useState<SortingState>([{ id: "documentDate", desc: true }]);
  const [statusFilter, setStatusFilterState] = useState<(typeof GoodsIssueStatusFilters)[number]>("all");
  const deferredQuery = useDeferredValue(query);
  const filteredRows = useMemo(
    () =>
      issues.filter((issue) => {
        const searchable = [issue.transactionNo, issue.transactionType, issue.referenceNo, issue.vceName].join(" ").toLowerCase();

        return (
          searchable.includes(deferredQuery.toLowerCase()) &&
          (statusFilter === "all" || issue.status === statusFilter) &&
          isDateInRange(issue.documentDate, dateRange) &&
          isAmountInRange(issue.totalAmount, amountRange)
        );
      }),
    [amountRange, dateRange, deferredQuery, issues, statusFilter],
  );
  const columns = useMemo<ColumnDef<GoodsIssueRecord>[]>(
    () => [
      {
        id: "transactionNo",
        accessorKey: "transactionNo",
        header: "GI No.",
        sortingFn: "alphanumeric",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "documentDate",
        accessorKey: "documentDate",
        header: "Document Date",
        sortingFn: "datetime",
        meta: { className: "w-[10rem]" },
      },
      {
        id: "transactionType",
        accessorKey: "transactionType",
        header: "Goods Issue Type",
        sortingFn: "alphanumeric",
        meta: { className: "w-[16rem]" },
      },
      {
        id: "vceName",
        accessorKey: "vceName",
        header: "Party Name",
        sortingFn: "alphanumeric",
        meta: { className: "w-[16rem]" },
      },
      {
        id: "referenceNo",
        accessorKey: "referenceNo",
        header: "Reference No.",
        sortingFn: "alphanumeric",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "totalAmount",
        accessorKey: "totalAmount",
        header: "Amount",
        sortingFn: "basic",
        meta: { className: "w-[11rem]" },
      },
      {
        id: "status",
        accessorKey: "status",
        header: "Status",
        sortingFn: "alphanumeric",
        meta: { className: "w-[10rem]" },
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        meta: { className: "w-[9rem] text-center" },
      },
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    data: filteredRows,
    columns,
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  function setQuery(value: string) {
    setQueryState(value);
    table.setPageIndex(0);
  }

  function setDateRange(value: DateRangeValue) {
    setDateRangeState(value);
    table.setPageIndex(0);
  }

  function setAmountRange(value: AmountRangeValue) {
    setAmountRangeState(value);
    table.setPageIndex(0);
  }

  function setStatusFilter(value: (typeof GoodsIssueStatusFilters)[number]) {
    setStatusFilterState(value);
    table.setPageIndex(0);
  }

  function resetFilters() {
    setQueryState("");
    setDateRangeState({ from: "", to: "" });
    setAmountRangeState({ from: "", to: "" });
    setStatusFilterState("all");
    table.setPageIndex(0);
  }

  return {
    amountRange,
    dateRange,
    query,
    resetFilters,
    setAmountRange,
    setDateRange,
    setQuery,
    setStatusFilter,
    statusFilter,
    table,
  };
}

function persistGoodsIssues(issues: GoodsIssueRecord[]) {
  writeStoredGoodsIssues(issues);

  return issues;
}

function upsertGoodsIssueRecord(record: GoodsIssueRecord) {
  const currentIssues = getInitialGoodsIssues();
  const existingIndex = currentIssues.findIndex((issue) => issue.id === record.id);

  if (existingIndex === -1) {
    return persistGoodsIssues([record, ...currentIssues]);
  }

  return persistGoodsIssues(currentIssues.map((issue) => (issue.id === record.id ? record : issue)));
}

function isAmountInRange(value: number, range: AmountRangeValue) {
  const fromAmount = range.from.trim() ? parseMoneyNumberInput(range.from) : 0;
  const toAmount = range.to.trim() ? parseMoneyNumberInput(range.to) : Number.MAX_SAFE_INTEGER;

  return value >= fromAmount && value <= toAmount;
}

function isDateInRange(value: string, range: DateRangeValue) {
  if (!range.from && !range.to) {
    return true;
  }

  const dateTime = new Date(value).setHours(0, 0, 0, 0);
  const fromTime = range.from ? new Date(range.from).setHours(0, 0, 0, 0) : null;
  const toTime = range.to ? new Date(range.to).setHours(0, 0, 0, 0) : null;

  return !((fromTime !== null && dateTime < fromTime) || (toTime !== null && dateTime > toTime));
}
