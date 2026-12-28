"use client";

import { usePersistedColumnVisibility } from "@gr8books/frontend/shared/hooks/module/usePersistedColumnVisibility";
import { useMemo, useState, type ReactNode } from "react";
import {
  BeginningBalanceUploaderAccountingColumnIds,
  BeginningBalanceUploaderAccountingColumnLabels,
  BeginningBalanceUploaderAccountingColumnWidths,
  BeginningBalanceUploaderAccountingDefaultVisibleColumnIds,
  BeginningBalanceUploaderAccountingProtectedColumnIds,
  BeginningBalanceUploaderPageCopy,
} from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import { formatBeginningBalanceAmount } from "@gr8books/frontend/products/books/data/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderData";
import type { useBeginningBalanceUploaderActionPage } from "@gr8books/frontend/products/books/hooks/other-transactions/beginning-balance-uploader/useBeginningBalanceUploaderActionPage";
import { useBeginningBalanceUploaderDetailsLookups } from "@gr8books/frontend/products/books/hooks/other-transactions/beginning-balance-uploader/useBeginningBalanceUploaderDetailsLookups";
import type {
  BeginningBalanceUploaderAccountingColumnId,
  BeginningBalanceUploaderRow,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import {
  calculateAccountingColumnFitWidth,
  entryDropdownClassName,
  LineAmountInput,
  LineInput,
  moveColumnId,
  ParticularsCell,
  ParticularsEditorDialog,
  PartyDropdown,
  ResponsibilityCenterDropdown,
  updateVisibleColumnIds,
} from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/entries/BeginningBalanceUploaderDataEntryTableHelpers";
import { BeginningBalanceUploaderPasteProgressModal } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/entries/BeginningBalanceUploaderPasteProgressModal";
import { BeginningBalanceUploaderImportPanel } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/entries/BeginningBalanceUploaderImportPanel";
import {
  AppAdvancedDropdown,
  type AppAdvancedDropdownOption,
} from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import {
  ModuleDataEntry,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { clampColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function BeginningBalanceUploaderDetailEntryTable({
  onOpenPartyDrawer,
  page,
  title,
}: {
  onOpenPartyDrawer: (rowId: string) => void;
  page: ReturnType<typeof useBeginningBalanceUploaderActionPage>;
  title?: ReactNode;
}) {
  const [particularsEditorEntryId, setParticularsEditorEntryId] = useState<string | null>(null);
  const [columnOrder, setColumnOrder] = useState<BeginningBalanceUploaderAccountingColumnId[]>([
    ...BeginningBalanceUploaderAccountingColumnIds,
  ]);
  const [visibleColumnIds, setVisibleColumnIds, resetVisibleColumnIds] = usePersistedColumnVisibility<BeginningBalanceUploaderAccountingColumnId>("beginning-balance-uploader:details", BeginningBalanceUploaderAccountingDefaultVisibleColumnIds);
  const [columnLabels, setColumnLabels] = useState<Record<BeginningBalanceUploaderAccountingColumnId, string>>({
    ...BeginningBalanceUploaderAccountingColumnLabels,
  });
  const [columnWidths, setColumnWidths] = useState<Record<BeginningBalanceUploaderAccountingColumnId, number>>({
    ...BeginningBalanceUploaderAccountingColumnWidths,
  });

  const { ewtOptions, partyOptions, postingAccounts, responsibilityCenterOptions, vatOptions } =
    useBeginningBalanceUploaderDetailsLookups();

  const isReadonly = page.isReadonly;
  const isBalanced = page.totals.variance < 0.001;
  const visibleColumnOrder = columnOrder.filter((columnId) => visibleColumnIds.includes(columnId));
  const particularsEditorEntry = page.values.rows.find((row) => row.id === particularsEditorEntryId) ?? null;

  const columns: ModuleDataEntryColumn<BeginningBalanceUploaderRow>[] = useMemo(
    () =>
      visibleColumnOrder.map((columnId) => ({
        header: columnLabels[columnId],
        id: columnId,
        isRemovable: !BeginningBalanceUploaderAccountingProtectedColumnIds.has(columnId),
        renderCell: (row) =>
          renderAccountingCell({
            columnId,
            ewtOptions,
            isReadonly,
            onOpenParticulars: () => setParticularsEditorEntryId(row.id),
            onOpenPartyDrawer,
            page,
            partyOptions,
            postingAccounts,
            responsibilityCenterOptions,
            row,
            vatOptions,
          }),
        width: columnWidths[columnId],
        widthClassName: "",
        widthMode: "fixed",
      })),
    [
      columnLabels,
      columnWidths,
      ewtOptions,
      isReadonly,
      onOpenPartyDrawer,
      page,
      partyOptions,
      postingAccounts,
      responsibilityCenterOptions,
      vatOptions,
      visibleColumnOrder,
    ],
  );

  const columnOptions: ModuleDataEntryColumnOption[] = columnOrder.map((columnId) => ({
    id: columnId,
    isHideable: !BeginningBalanceUploaderAccountingProtectedColumnIds.has(columnId),
    isVisible: visibleColumnIds.includes(columnId),
    label: columnLabels[columnId],
    width: columnWidths[columnId],
    widthMode: "fixed",
  }));

  function updateColumnHeader(columnId: string, header: string) {
    if (!isAccountingColumnId(columnId)) return;
    setColumnLabels((current) => ({
      ...current,
      [columnId]: header,
    }));
  }

  function updateColumnWidth(columnId: string, width: number) {
    if (!isAccountingColumnId(columnId)) return;
    setColumnWidths((current) => ({
      ...current,
      [columnId]: clampColumnWidth(width),
    }));
  }

  function fitColumnWidth(columnId: string) {
    if (!isAccountingColumnId(columnId)) return;
    updateColumnWidth(
      columnId,
      calculateAccountingColumnFitWidth({
        columnId,
        columnLabels,
        entries: page.values.rows,
      }),
    );
  }

  function moveColumn(fromColumnId: string, toColumnId: string) {
    if (!isAccountingColumnId(fromColumnId) || !isAccountingColumnId(toColumnId)) return;
    setColumnOrder((current) => moveColumnId(current, fromColumnId, toColumnId));
  }

  function resetColumns() {
    setColumnOrder([...BeginningBalanceUploaderAccountingColumnIds]);
    resetVisibleColumnIds();
    setColumnLabels({ ...BeginningBalanceUploaderAccountingColumnLabels });
    setColumnWidths({ ...BeginningBalanceUploaderAccountingColumnWidths });
  }

  function toggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (!isAccountingColumnId(columnId)) return;
    if (!isVisible && BeginningBalanceUploaderAccountingProtectedColumnIds.has(columnId)) return;
    setVisibleColumnIds((current) => updateVisibleColumnIds(current, columnOrder, columnId, isVisible));
  }

  return (
    <>
      <ModuleDataEntry
        sectionNumber={3}
        columns={columns}
        headerActions={<BeginningBalanceUploaderImportPanel isReadonly={isReadonly} postingAccounts={postingAccounts} onImport={page.importRows} />}
        columnResetLabel="Default"
        columnOptions={columnOptions}
        description={BeginningBalanceUploaderPageCopy.entriesDescription}
        emptyRowLabel="entry"
        error={page.errors.rows}
        canConfigureColumnsWhenReadonly
        summaryEndContent={
          <span className={joinClasses("text-sm font-semibold", isBalanced ? "text-emerald-700" : "text-coralpink")}>
            Variance: {formatBeginningBalanceAmount(Math.abs(page.totals.variance))}
          </span>
        }
        isDraggable
        isReadonly={isReadonly}
        rows={page.values.rows}
        summaryCells={{
          credit: formatBeginningBalanceAmount(page.totals.credit),
          debit: formatBeginningBalanceAmount(page.totals.debit),
        }}
        summaryRowHeader="Totals"
        title={title ?? BeginningBalanceUploaderPageCopy.entriesTitle}
        onAddRows={page.addRows}
        onAutoColumnWidth={fitColumnWidth}
        onClearRows={page.clearRows}
        onDuplicateRow={page.duplicateRow}
        onFitColumnWidth={fitColumnWidth}
        onInsertRow={page.insertRow}
        onMoveColumn={moveColumn}
        onMoveRow={page.moveRow}
        onPasteCells={page.pasteRows}
        onRemoveRow={page.deleteRow}
        onResetColumns={resetColumns}
        onToggleColumnVisibility={toggleColumnVisibility}
        onUpdateColumnHeader={updateColumnHeader}
        onUpdateColumnWidth={updateColumnWidth}
      />
      <ParticularsEditorDialog
        key={particularsEditorEntry?.id ?? "closed"}
        isOpen={Boolean(particularsEditorEntry)}
        isReadonly={isReadonly}
        subtitle={particularsEditorEntry?.accountTitle || "Beginning balance entry"}
        textareaId="beginning-balance-accounting-particulars-dialog-text"
        value={particularsEditorEntry?.particulars ?? ""}
        onClose={() => setParticularsEditorEntryId(null)}
        onSave={(value) => {
          if (!particularsEditorEntry || isReadonly) {
            setParticularsEditorEntryId(null);
            return;
          }
          page.updateRow(particularsEditorEntry.id, "particulars", value);
          setParticularsEditorEntryId(null);
        }}
      />
      <BeginningBalanceUploaderPasteProgressModal progress={page.pasteProgress} onCancel={page.cancelPaste} />
    </>
  );
}

function isAccountingColumnId(columnId: string): columnId is BeginningBalanceUploaderAccountingColumnId {
  return (BeginningBalanceUploaderAccountingColumnIds as readonly string[]).includes(columnId);
}

function renderAccountingCell({
  columnId,
  ewtOptions,
  isReadonly,
  onOpenParticulars,
  onOpenPartyDrawer,
  page,
  partyOptions,
  postingAccounts,
  responsibilityCenterOptions,
  row,
  vatOptions,
}: {
  columnId: BeginningBalanceUploaderAccountingColumnId;
  ewtOptions: AppAdvancedDropdownOption[];
  isReadonly: boolean;
  onOpenParticulars: () => void;
  onOpenPartyDrawer: (rowId: string) => void;
  page: ReturnType<typeof useBeginningBalanceUploaderActionPage>;
  partyOptions: AppAdvancedDropdownOption[];
  postingAccounts: Parameters<typeof ChartAccountDropdown>[0]["accounts"];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  row: BeginningBalanceUploaderRow;
  vatOptions: AppAdvancedDropdownOption[];
}) {
  switch (columnId) {
    case "accountCode":
      return <LineInput value={row.accountCode || row.accntCode || ""} onChange={() => undefined} readOnly placeholder="Auto-filled" />;

    case "accountTitle":
      return (
        <ChartAccountDropdown
          accounts={postingAccounts}
          emptyMessage="No posting accounts found."
          value={row.accountTitle || row.accntTitle || ""}
          valueField="accountName"
          readOnly={isReadonly}
          isClearable
          className={entryDropdownClassName()}
          placeholder="Select account title"
          searchPlaceholder="Search account title"
          onChange={() => undefined}
          onSelectAccount={(account) => {
            page.updateRowFields(row.id, {
              accountCode: account?.accountNumber ?? "",
              accountTitle: account?.accountName ?? "",
              accntCode: account?.accountNumber ?? "",
              accntTitle: account?.accountName ?? "",
            });
          }}
        />
      );

    case "debit":
    case "credit":
      return (
        <LineAmountInput
          allowNegative={false}
          disabled={isReadonly || Number(row[columnId === "debit" ? "credit" : "debit"] || 0) > 0}
          value={row[columnId]}
          onChange={(value) => page.updateRow(row.id, columnId, value)}
        />
      );

    case "partyCode":
      return <LineInput value={row.partyCode} onChange={() => undefined} readOnly placeholder="Auto-filled" />;

    case "partyName":
      return (
        <PartyDropdown
          canAddPartyName={!isReadonly}
          isReadonly={isReadonly}
          options={partyOptions}
          partyCode={row.partyCode}
          partyName={row.partyName}
          onAddPartyName={() => onOpenPartyDrawer(row.id)}
          onSelect={(partyCode, partyName) => {
            page.updateRowFields(row.id, {
              partyCode,
              partyName,
            });
          }}
        />
      );

    case "particulars":
      return (
        <ParticularsCell
          isReadonly={isReadonly}
          value={row.particulars}
          onOpen={onOpenParticulars}
          onUpdate={(value) => page.updateRow(row.id, "particulars", value)}
        />
      );

    case "responsibilityCenter":
      return (
        <ResponsibilityCenterDropdown
          isReadonly={isReadonly}
          options={responsibilityCenterOptions}
          value={row.responsibilityCenter}
          onChange={(value) => page.updateRow(row.id, "responsibilityCenter", value)}
        />
      );

    case "vatType":
      return (
        <AppAdvancedDropdown
          value={row.vatType}
          readOnly={isReadonly}
          isClearable
          options={vatOptions}
          placeholder="Select VAT"
          searchPlaceholder="Search VAT rate or description"
          className={entryDropdownClassName()}
          onChange={(value) => page.updateRow(row.id, "vatType", String(value ?? ""))}
        />
      );

    case "atcCode":
      return (
        <AppAdvancedDropdown
          value={row.atcCode}
          readOnly={isReadonly}
          isClearable
          options={ewtOptions}
          placeholder="Select EWT"
          searchPlaceholder="Search EWT code, rate, or description"
          className={entryDropdownClassName()}
          onChange={(value) => page.updateRow(row.id, "atcCode", String(value ?? ""))}
        />
      );

    case "refNo":
      return (
        <LineInput
          disabled={isReadonly}
          placeholder="Reference no."
          value={row.refNo}
          onChange={(value) => page.updateRow(row.id, "refNo", value)}
        />
      );

    default:
      return (
        <LineInput
          disabled={isReadonly}
          value={String(row[columnId as keyof BeginningBalanceUploaderRow] ?? "")}
          onChange={(value) => page.updateRow(row.id, columnId, value)}
        />
      );
  }
}
