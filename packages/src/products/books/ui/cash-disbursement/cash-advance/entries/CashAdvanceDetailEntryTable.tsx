import { useMemo } from "react";
import { CashAdvanceApprovalAmountField } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceApprovalAmountField";
import { useQuery } from "@tanstack/react-query";
import { fetchCashAdvanceDisbursementTypeOptions, fetchCashAdvancePartyOptions } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import {
  CashAdvanceDetailTablePreferencesStorageKey,
  CashAdvanceDefaultItemColumnIds,
  CashAdvanceItemColumnLabels,
  CashAdvanceItemColumnOrder,
  CashAdvanceItemColumnWidths,
  CashAdvanceProtectedItemColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import {
  calculateCashAdvanceTotal,
  createBlankCashAdvanceItem,
  formatCashAdvanceAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import {
  removeCashAdvanceRow,
  replaceCashAdvanceRow,
} from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvance";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type {
  CashAdvanceDetailEntryTableProps,
  CashAdvanceItem,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { createCashAdvanceItemColumns } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/entries/CashAdvanceEntryColumns";
import {
  ModuleDataEntry,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";

export function CashAdvanceDetailEntryTable({
  rowApproval,
  canAddDisbursementType,
  error,
  itemError,
  disbursementTypeError,
  employeeOptions,
  employeeEmptyMessage = "No Employee Name options found.",
  isReadonly,
  onAddRows,
  onAddDisbursementType,
  onOpenPartyDrawer,
  onOpenResponsibilityCenterDrawer,
  onRowsChange,
  originalItems,
  responsibilityCenterOptions,
  rows,
}: CashAdvanceDetailEntryTableProps) {
  const partyQuery = useQuery({ queryKey: PartyManagementQueryKeys.cashAdvancePartyOptions(), queryFn: fetchCashAdvancePartyOptions });
  const disbursementQuery = useQuery({ queryKey: CashAdvanceQueryKeys.disbursementTypeOptions(), queryFn: fetchCashAdvanceDisbursementTypeOptions });
  const disbursementTypeEmptyMessage = disbursementQuery.isLoading
    ? "Loading Disbursement Type options..."
    : disbursementQuery.isError
      ? "Unable to load Disbursement Type options."
      : "No Disbursement Type options found.";
  const disbursementTypeOptions = useMemo(() => (disbursementQuery.data ?? []).map((option) => ({
    label: option.disbursementTypeName, name: option.disbursementTypeName, value: option.disbursementTypeId,
  })), [disbursementQuery.data]);
  const detailEmployeeOptions = useMemo(() => employeeOptions.map((employee) => ({
    ...employee,
    employeeAdvanceDisbursementTypeId: partyQuery.data?.find((party) => party.partyCode === employee.partyCode)?.employeeAdvanceDisbursementTypeId,
  })), [employeeOptions, partyQuery.data]);
  const {
    columnOrder,
    visibleColumnIds,
    columnWidths,
    columnLabels,
    handleMoveColumn,
    handleToggleColumnVisibility,
    handleUpdateColumnHeader,
    handleUpdateColumnWidth,
    handleResetColumns,
  } = useDataEntryTablePreferences<string>({
    storageKey: CashAdvanceDetailTablePreferencesStorageKey,
    defaultColumnOrder: CashAdvanceItemColumnOrder,
    defaultVisibleColumnIds: CashAdvanceDefaultItemColumnIds,
    defaultColumnWidths: CashAdvanceItemColumnWidths,
    defaultColumnLabels: CashAdvanceItemColumnLabels,
    protectedColumnIds: CashAdvanceProtectedItemColumnIds,
  });
  const allColumns = useMemo(
    () =>
      createCashAdvanceItemColumns({
        originalItems,
        canAddDisbursementType,
        disbursementTypeEmptyMessage,
        itemError,
        disbursementTypeError,
        employeeOptions: detailEmployeeOptions,
        employeeEmptyMessage,
        disbursementTypeOptions,
        isReadonly,
        onOpenItemPartyDrawer: onOpenPartyDrawer,
        onAddDisbursementType,
        onOpenItemResponsibilityCenterDrawer: onOpenResponsibilityCenterDrawer,
        onUpdateEntry: (rowId, updates) =>
          onRowsChange(replaceCashAdvanceRow(rows, rowId, updates)),
        responsibilityCenterOptions,
        rows,
      }),
    [originalItems, canAddDisbursementType, detailEmployeeOptions, employeeEmptyMessage, disbursementTypeEmptyMessage, disbursementTypeOptions, itemError, disbursementTypeError, isReadonly, onAddDisbursementType, onOpenPartyDrawer, onOpenResponsibilityCenterDrawer, onRowsChange, responsibilityCenterOptions, rows],
  );
  const columns = useMemo<ModuleDataEntryColumn<CashAdvanceItem>[]>(
    () =>
      columnOrder.flatMap((columnId) => columnId === "amount" && rowApproval ? [columnId, "approvedAmount"] : [columnId])
        .filter((columnId) => columnId === "approvedAmount" || visibleColumnIds.includes(columnId))
        .map((columnId) => {
          if (columnId === "approvedAmount" && rowApproval) return {
            id: "approvedAmount", header: "Approved Amount", width: 180, widthClassName: "w-44",
            renderCell: (row: CashAdvanceItem) => <CashAdvanceApprovalAmountField
              variant="cell"
              employeeName={row.partyName}
              value={rowApproval.amounts[row.id]}
              error={rowApproval.errors[row.id]}
              disabled={rowApproval.disabled}
              readOnly={rowApproval.readOnly}
              onChange={(value) => rowApproval.onChange(row.id, value)}
            />,
          };
          const column = allColumns[columnId];
          if (!column) return null;

          return {
            ...column,
            header: getCurrentColumnLabel(columnId, columnLabels[columnId] ?? column.header),
            width: columnWidths[columnId] ?? column.width,
          };
        })
        .filter((column): column is NonNullable<typeof column> => Boolean(column)),
    [allColumns, columnLabels, columnOrder, columnWidths, visibleColumnIds, rowApproval],
  );
  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !CashAdvanceProtectedItemColumnIds.has(columnId),
        isVisible: visibleColumnIds.includes(columnId),
        label: getCurrentColumnLabel(columnId, columnLabels[columnId] ?? allColumns[columnId]?.header ?? ""),
        width: columnWidths[columnId] ?? allColumns[columnId]?.width,
        widthMode: allColumns[columnId]?.widthMode,
      })),
    [allColumns, columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );
  const totalAmount = useMemo(() => calculateCashAdvanceTotal(rows), [rows]);

  return (
    <>
      {rows.length === 0 ? (
        <p role="status" className="text-sm text-darknavy/60">
          {isReadonly ? "No Cash Advance entries found." : "No Cash Advance entries yet. Use Add Entry to get started."}
        </p>
      ) : null}
    <ModuleDataEntry rowNumberColumnWidth={48} bordered autoGrow integratedHeader collapsible collapseOnHeaderClick
      error={error}
      addButtonLabel="Add Entry"
      sectionNumber={4}
      columns={columns}
      columnOptions={columnOptions}
      emptyRowLabel="row"
      canConfigureColumnsWhenReadonly
      isReadonly={isReadonly}
      rows={rows}
      summaryCells={{ amount: formatCashAdvanceAmount(totalAmount), ...(rowApproval ? { approvedAmount: formatCashAdvanceAmount(rows.reduce((sum, row) => sum + Math.round(Number(rowApproval.amounts[row.id] || 0) * 100), 0) / 100) } : {}) }}
      summaryRowHeader="Totals"
      title="List of Cash Advances"
      onAddRows={onAddRows}
      onClearRow={(rowId) =>
        onRowsChange(
          rows.map((row) => (row.id === rowId ? { ...createBlankCashAdvanceItem(), id: rowId } : row)),
        )
      }
      onClearRows={() => onRowsChange([createBlankCashAdvanceItem()])}
      onDuplicateRow={(rowId) => {
        const row = rows.find((currentRow) => currentRow.id === rowId);
        if (row) {
          onRowsChange([
            ...rows,
            {
              ...row,
              amount: "",
              cashAdvanceBalance: "",
              cashAdvanceLimit: "",
              id: `ca-item-${Date.now()}`,
              partyCode: "",
              partyName: "",
            },
          ]);
        }
      }}
      onInsertRow={() => undefined}
      onMoveRow={() => undefined}
      onRemoveRow={(rowId) =>
        onRowsChange(
          rows.length > 1
            ? removeCashAdvanceRow(rows, rowId)
            : [createBlankCashAdvanceItem()],
        )
      }
      onResetColumns={handleResetColumns}
      onMoveColumn={handleMoveColumn}
      onToggleColumnVisibility={handleToggleColumnVisibility}
      onUpdateColumnHeader={handleUpdateColumnHeader}
      onUpdateColumnWidth={handleUpdateColumnWidth}
    />
    </>
  );
}

function getCurrentColumnLabel(columnId: string, label: string) {
  if (columnId === "partyCode" && label === "Party Code") return "Employee Code";
  if (columnId === "partyName" && label === "Party Name") return "Employee Name";
  return label;
}
