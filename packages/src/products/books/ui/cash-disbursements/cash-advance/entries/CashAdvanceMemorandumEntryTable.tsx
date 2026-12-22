import { useMemo } from "react";
import {
  CashAdvanceAccountingColumnLabels,
  CashAdvanceAccountingColumnWidths,
  CashAdvanceAccountingTablePreferencesStorageKey,
  CashAdvanceDefaultAccountingColumnIds,
  CashAdvanceProtectedAccountingColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { createCashAdvanceAccountingRows, formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import type { CashAdvanceAccountingColumnId, CashAdvanceAccountingEntry, CashAdvanceItem } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";

const renderCells: Record<CashAdvanceAccountingColumnId, ModuleDataEntryColumn<CashAdvanceAccountingEntry>["renderCell"]> = {
  partyName: (row) => <ModuleDataEntryReadonlyCell value={row.partyName} />,
  accountCode: (row) => <ModuleDataEntryReadonlyCell value={row.accountCode} />,
  accountTitle: (row) => <ModuleDataEntryReadonlyCell value={row.accountTitle} />,
  debit: (row) => <ModuleDataEntryReadonlyCell align="right" value={Number(row.debit) === 0 ? "" : formatCashAdvanceAmount(row.debit)} />,
  credit: (row) => <ModuleDataEntryReadonlyCell align="right" value={Number(row.credit) === 0 ? "" : formatCashAdvanceAmount(row.credit)} />,
  particulars: (row, _index, context) => (
    <ModuleDataEntryRemarksCell
      inputId={context.fieldId}
      inputName={context.fieldName}
      isReadonly
      dialogTitle="Particulars"
      value={row.particulars}
      placeholder=""
      textareaId={`${context.fieldId}-dialog`}
      onChange={() => undefined}
    />
  ),
};

export function CashAdvanceMemorandumEntryTable({
  accountCode,
  accountTitle,
  columnActionsContainer,
  embedded = false,
  items,
  remarks,
}: {
  accountCode: string;
  accountTitle: string;
  columnActionsContainer?: HTMLElement | null;
  embedded?: boolean;
  items: CashAdvanceItem[];
  remarks: string;
}) {
  const accountingRows = useMemo(() => createCashAdvanceAccountingRows(items, accountCode, accountTitle, remarks), [items, accountCode, accountTitle, remarks]);
  const totals = accountingRows.reduce((amount, row) => ({
    debit: amount.debit + parseMoneyNumberInput(row.debit),
    credit: amount.credit + parseMoneyNumberInput(row.credit),
  }), { debit: 0, credit: 0 });
  const rows = accountingRows.length ? accountingRows : [{
    id: "ca-accounting-cash-placeholder", accountCode: "", accountTitle: "Cash", debit: "0.00", credit: "0.00",
    partyCode: "", partyName: "", particulars: "", responsibilityCenter: "",
  }];

  return (
    <CashAdvanceAccountingEntryGrid
      columnActionsContainer={columnActionsContainer}
      embedded={embedded}
      rows={rows}
      totalDebit={totals.debit}
      totalCredit={totals.credit}
      variance={Math.abs(totals.debit - totals.credit)}
    />
  );
}

/** Standard read-only accounting grid shared by the memorandum and the linked document tabs. */
export function CashAdvanceAccountingEntryGrid({
  columnActionsContainer,
  embedded = false,
  rows,
  totalDebit,
  totalCredit,
  variance,
}: {
  columnActionsContainer?: HTMLElement | null;
  embedded?: boolean;
  rows: CashAdvanceAccountingEntry[];
  totalDebit: number;
  totalCredit: number;
  variance: number;
}) {
  const {
    columnOrder,
    visibleColumnIds,
    columnLabels,
    columnWidths,
    handleMoveColumn: moveColumn,
    handleToggleColumnVisibility: toggleColumnVisibility,
    handleUpdateColumnHeader: updateColumnHeader,
    handleUpdateColumnWidth: updateColumnWidth,
    handleFitColumnWidth: fitColumnWidth,
    handleResetColumns,
    manualWidthColumnIds,
  } = useDataEntryTablePreferences<CashAdvanceAccountingColumnId>({
    storageKey: CashAdvanceAccountingTablePreferencesStorageKey,
    defaultColumnOrder: CashAdvanceDefaultAccountingColumnIds,
    defaultVisibleColumnIds: CashAdvanceDefaultAccountingColumnIds,
    defaultColumnLabels: CashAdvanceAccountingColumnLabels,
    defaultColumnWidths: CashAdvanceAccountingColumnWidths,
    protectedColumnIds: CashAdvanceProtectedAccountingColumnIds,
  });
  const columns = useMemo<ModuleDataEntryColumn<CashAdvanceAccountingEntry>[]>(
    () => columnOrder.filter((columnId) => visibleColumnIds.includes(columnId)).map((columnId) => ({
      id: columnId,
      header: columnLabels[columnId],
      width: columnWidths[columnId],
      widthClassName: "w-auto",
      renderCell: renderCells[columnId],
    })),
    [columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );
  const columnOptions = columnOrder.map((columnId) => ({
    id: columnId,
    isHideable: !CashAdvanceProtectedAccountingColumnIds.has(columnId),
    isVisible: visibleColumnIds.includes(columnId),
    label: columnLabels[columnId],
    width: columnWidths[columnId],
  }));

  function handleFitColumnWidth(columnId: string) {
    if (isAccountingColumnId(columnId)) {
      fitColumnWidth(columnId, rows);
    }
  }

  return (
    <ModuleDataEntry
      manualWidthColumnIds={manualWidthColumnIds}
      rowNumberColumnWidth={48}
      autoGrow
      integratedHeader={!embedded}
      bordered={!embedded}
      collapsible={!embedded}
      collapseOnHeaderClick={!embedded}
      embedded={embedded}
      hideHeader={embedded}
      headerActionsPortalTarget={columnActionsContainer}
      hideAddButton
      sectionNumber={embedded ? undefined : 4}
      title="Memorandum Entries"
      emptyRowLabel="row"
      summaryEndContent={<span className={`text-sm font-semibold ${Math.abs(variance) < 0.001 ? "text-emerald-700" : "text-coralpink"}`}>Variance: {formatCashAdvanceAmount(variance)}</span>}
      summaryEndColumnId="credit"
      columns={columns}
      columnOptions={columnOptions}
      canConfigureColumnsWhenReadonly
      rows={rows}
      isReadonly
      isDraggable={false}
      onAddRows={() => undefined}
      onDuplicateRow={() => undefined}
      onInsertRow={() => undefined}
      onMoveRow={() => undefined}
      onRemoveRow={() => undefined}
      onMoveColumn={(fromId, toId) => {
        if (isAccountingColumnId(fromId) && isAccountingColumnId(toId)) moveColumn(fromId, toId);
      }}
      onToggleColumnVisibility={(columnId, isVisible) => {
        if (isAccountingColumnId(columnId)) toggleColumnVisibility(columnId, isVisible);
      }}
      onUpdateColumnHeader={(columnId, header) => {
        if (isAccountingColumnId(columnId)) updateColumnHeader(columnId, header);
      }}
      onUpdateColumnWidth={(columnId, width) => {
        if (isAccountingColumnId(columnId)) updateColumnWidth(columnId, width);
      }}
      onAutoColumnWidth={handleFitColumnWidth}
      onFitColumnWidth={handleFitColumnWidth}
      onResetColumns={handleResetColumns}
      summaryRowHeader="Totals"
      summaryCells={{ debit: formatCashAdvanceAmount(totalDebit), credit: formatCashAdvanceAmount(totalCredit) }}
    />
  );
}

function isAccountingColumnId(columnId: string): columnId is CashAdvanceAccountingColumnId {
  return CashAdvanceDefaultAccountingColumnIds.includes(columnId as CashAdvanceAccountingColumnId);
}
