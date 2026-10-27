import {
  calculateSalesInvoiceTotals,
  salesInvoiceLineHasData,
  salesInvoiceLineIsComplete,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { SalesInvoiceAccountEntry, SalesInvoiceLineItem } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import type {
  ModuleDataEntryClearAction,
  ModuleDataEntryColumn,
  ModuleDataEntryColumnOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";

export function createSalesInvoiceColumnOptions<TRow>(
  columns: ModuleDataEntryColumn<TRow>[],
  hideableColumnIds: string[] = [],
): ModuleDataEntryColumnOption[] {
  return columns.map((column) => ({
    id: column.id,
    isHideable: hideableColumnIds.includes(column.id),
    isVisible: true,
    label: column.header,
    width: column.width,
    widthMode: column.widthMode,
  }));
}

export function calculateSalesInvoiceItemEntrySummary(rows: SalesInvoiceLineItem[]) {
  const totals = calculateSalesInvoiceTotals(rows);

  return {
    summaryCells: {
      grossAmount: formatSalesInvoiceEntryAmount(totals.grossAmount),
      lineTotal: formatSalesInvoiceEntryAmount(totals.lineTotal),
      netOfVatAmount: formatSalesInvoiceEntryAmount(totals.netOfVatAmount),
      discount: formatSalesInvoiceEntryAmount(totals.discount),
      vatAmount: formatSalesInvoiceEntryAmount(totals.vatAmount),
    },
  };
}

export function calculateSalesInvoiceAccountEntryTotals(rows: SalesInvoiceAccountEntry[]) {
  return rows.reduce(
    (totals, row) => ({
      credit: totals.credit + parseMoneyNumberInput(row.credit),
      debit: totals.debit + parseMoneyNumberInput(row.debit),
    }),
    { credit: 0, debit: 0 },
  );
}

export function formatSalesInvoiceEntryAmount(value: number) {
  if (value === 0) return "";

  return new Intl.NumberFormat("en-PH", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}

export function shouldClearSalesInvoiceLineItem(entry: SalesInvoiceLineItem, action: Exclude<ModuleDataEntryClearAction, "all">) {
  if (action === "with-data") {
    return salesInvoiceLineHasData(entry);
  }

  if (action === "incomplete") {
    return salesInvoiceLineHasData(entry) && !salesInvoiceLineIsComplete(entry);
  }

  return !salesInvoiceLineHasData(entry);
}

export function shouldClearSalesInvoiceAccountEntry(entry: SalesInvoiceAccountEntry, action: Exclude<ModuleDataEntryClearAction, "all">) {
  const hasData =
    entry.accountCode.trim() !== "" || entry.accountTitle.trim() !== "" || entry.debit.trim() !== "" || entry.credit.trim() !== "";
  const isComplete =
    entry.accountCode.trim() !== "" ||
    entry.accountTitle.trim() !== "" ||
    parseMoneyNumberInput(entry.debit) > 0 ||
    parseMoneyNumberInput(entry.credit) > 0;

  if (action === "with-data") {
    return hasData;
  }

  if (action === "incomplete") {
    return hasData && !isComplete;
  }

  return !hasData;
}
