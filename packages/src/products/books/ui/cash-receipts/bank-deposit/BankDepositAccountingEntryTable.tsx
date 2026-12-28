import { useMemo } from "react";
import {
  BankDepositAccountingColumnIds,
  BankDepositAccountingColumnLabels,
  BankDepositAccountingColumnWidths,
  BankDepositAccountingPreferencesKey,
  BankDepositAccountingRequiredColumns,
} from "@gr8books/frontend/products/books/constants/cash-receipts/bank-deposit/BankDepositConstants";
import type { BankDepositAccountingColumnId, BankDepositAccountingRow, BankDepositAccountingSource } from "@gr8books/frontend/products/books/types/cash-receipts/bank-deposit/BankDepositTypes";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import type { ModuleDataEntryColumn, ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

type Props = {
  title: string;
  bankAccountCode?: string;
  bankAccountTitle?: string;
  sources: BankDepositAccountingSource[];
  isReady?: boolean;
};

const columnIds = [...BankDepositAccountingColumnIds];
const noRowAction = () => undefined;
const isColumnId = (id: string): id is BankDepositAccountingColumnId => columnIds.includes(id as BankDepositAccountingColumnId);

export function BankDepositAccountingEntryTable({ title, bankAccountCode, bankAccountTitle, sources, isReady = true }: Props) {
  const {
    columnOrder, visibleColumnIds, columnWidths, columnLabels,
    handleMoveColumn, handleToggleColumnVisibility, handleUpdateColumnHeader,
    handleUpdateColumnWidth, handleFitColumnWidth, handleResetColumns,
    manualWidthColumnIds,
  } = useDataEntryTablePreferences<BankDepositAccountingColumnId>({
    storageKey: BankDepositAccountingPreferencesKey,
    defaultColumnOrder: columnIds,
    defaultVisibleColumnIds: columnIds,
    defaultColumnWidths: BankDepositAccountingColumnWidths,
    defaultColumnLabels: BankDepositAccountingColumnLabels,
    protectedColumnIds: BankDepositAccountingRequiredColumns,
  });

  const rows = useMemo<BankDepositAccountingRow[]>(() => {
    if (!isReady || !bankAccountCode || !sources.length) return [];
    const total = sources.reduce((sum, source) => sum + source.amount, 0);
    return [
      { id: "bank", accountCode: bankAccountCode, accountTitle: bankAccountTitle ?? "", debit: total, credit: 0, partyName: "", particulars: "" },
      ...sources.map((source) => ({
        id: `${source.sourceType}:${source.sourceId}`,
        accountCode: source.sourceAccountCode,
        accountTitle: source.sourceAccountTitle,
        debit: 0,
        credit: source.amount,
        partyName: source.party ?? source.partyName ?? "",
        particulars: source.sourceNo,
      })),
    ];
  }, [bankAccountCode, bankAccountTitle, isReady, sources]);

  const totalDebit = rows.reduce((sum, row) => sum + row.debit, 0);
  const totalCredit = rows.reduce((sum, row) => sum + row.credit, 0);
  const variance = Math.abs(totalDebit - totalCredit);
  const columns = columnOrder.filter((id) => visibleColumnIds.includes(id)).map((id): ModuleDataEntryColumn<BankDepositAccountingRow> => ({
    id,
    header: columnLabels[id],
    width: columnWidths[id],
    widthClassName: "w-auto",
    renderCell: (row) => <ModuleDataEntryReadonlyCell
      align={id === "debit" || id === "credit" ? "right" : "left"}
      value={id === "debit" || id === "credit" ? (row[id] ? formatAmount(row[id]) : "") : row[id]}
    />,
  }));
  const columnOptions: ModuleDataEntryColumnOption[] = columnOrder.map((id) => ({
    id, label: columnLabels[id], width: columnWidths[id], isVisible: visibleColumnIds.includes(id),
    isHideable: !BankDepositAccountingRequiredColumns.has(id),
  }));

  return <ModuleDataEntry
    manualWidthColumnIds={manualWidthColumnIds}
    rowNumberColumnWidth={48}
    autoGrow integratedHeader bordered collapsible collapseOnHeaderClick hideAddButton hideRowActionMenu
    sectionNumber={4} title={title} emptyRowLabel="entry"
    columns={columns} columnOptions={columnOptions} rows={rows}
    canConfigureColumnsWhenReadonly isDraggable={false} isReadonly
    onAddRows={noRowAction} onMoveRow={noRowAction} onRemoveRow={noRowAction}
    onMoveColumn={(from, to) => { if (isColumnId(from) && isColumnId(to)) handleMoveColumn(from, to); }}
    onToggleColumnVisibility={(id, visible) => { if (isColumnId(id)) handleToggleColumnVisibility(id, visible); }}
    onUpdateColumnHeader={(id, header) => { if (isColumnId(id)) handleUpdateColumnHeader(id, header); }}
    onUpdateColumnWidth={(id, width) => { if (isColumnId(id)) handleUpdateColumnWidth(id, width); }}
    onFitColumnWidth={(id) => { if (isColumnId(id)) handleFitColumnWidth(id, rows); }}
    onAutoColumnWidth={(id) => { if (isColumnId(id)) handleFitColumnWidth(id, rows); }}
    onResetColumns={handleResetColumns}
    summaryRowHeader="Totals"
    summaryCells={{ debit: formatAmount(totalDebit), credit: formatAmount(totalCredit) }}
    summaryEndContent={<span className={variance < 0.001 ? "text-sm font-semibold text-emerald-700" : "text-sm font-semibold text-coralpink"}>Variance: {formatAmount(variance)}</span>}
    summaryEndColumnId="credit"
  />;
}
