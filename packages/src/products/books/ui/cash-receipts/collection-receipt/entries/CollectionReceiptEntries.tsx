import { useReceiptTaxAccounts } from "@gr8books/frontend/products/books/hooks/cash-receipts/useReceiptTaxAccounts";
import { useEffect, useMemo } from "react";
import { CollectionTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/collection-types/CollectionTypeDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterDrawer";
import {
  createCollectionReceiptAccountingRows,
  createBlankCollectionReceiptLineEntry,
  collectionReceiptEntryHasData,
  calculateCollectionReceiptTotals,
  formatCollectionReceiptAmount,
} from "@gr8books/frontend/products/books/data/cash-receipts/collection-receipt/CollectionReceiptData";
import { useCollectionReceiptEntryColumns } from "@gr8books/frontend/products/books/hooks/cash-receipts/collection-receipt/useCollectionReceiptEntryColumns";
import { useCollectionReceiptEntryRows } from "@gr8books/frontend/products/books/hooks/cash-receipts/collection-receipt/useCollectionReceiptEntryRows";
import { useCollectionReceiptEntryLookups, useCollectionReceiptEntryMaintenance } from "@gr8books/frontend/products/books/hooks/cash-receipts/collection-receipt/useCollectionReceiptEntrySupport";
import type { CollectionReceiptEntryView, CollectionReceiptLineEntry } from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";
import { CollectionReceiptAccountingEntryView, CollectionReceiptCollectionDetailsHiddenColumnIds, CollectionReceiptCollectionEntryView } from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptEntryColumns";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { OfficialReceiptDetailImportPanel } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/entries/OfficialReceiptDetailImportPanel";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { createCollectionReceiptAccountingColumns, createCollectionReceiptCollectionColumns } from "@gr8books/frontend/products/books/ui/cash-receipts/collection-receipt/entries/CollectionReceiptEntryTableColumns";

type CollectionReceiptEntriesProps = {
  formPartyCode?: string;
  formPartyName?: string;
  entryView: CollectionReceiptEntryView;
  isReadonly: boolean;
  settlementAccount?: { accountCode: string; accountTitle: string };
  isMultiCheckNumber?: boolean;
  /**
   * The receipt was filled by Copy From: rows cannot be added, removed, reordered or cleared, and
   * only Total Received, Particulars and Responsibility Center stay editable, so the copied source stays consistent.
   */
  isCopyLocked?: boolean;
  rows: CollectionReceiptLineEntry[];
  onOpenPartyDrawer: () => void;
  onRowsChange: (rows: CollectionReceiptLineEntry[]) => void;
};

export function CollectionReceiptEntries({
  formPartyCode = "",
  formPartyName = "",
  entryView,
  isReadonly,
  settlementAccount,
  isMultiCheckNumber = false,
  isCopyLocked = false,
  onOpenPartyDrawer,
  onRowsChange,
  rows,
}: CollectionReceiptEntriesProps) {
  const rowHandlers = useCollectionReceiptEntryRows({ onRowsChange, rows });
  const maintenance = useCollectionReceiptEntryMaintenance(isReadonly, rowHandlers.updateEntry);
  const lookup = useCollectionReceiptEntryLookups();
  useEffect(() => {
    if (entryView !== CollectionReceiptCollectionEntryView) return;
    let changed = false;
    const nextRows = rows.map((row) => {
      // A copied line keeps its own account (accountId); only lookup-chosen types are re-synced.
      if (row.accountId || hasAccountAsCollectionType(row)) return row;
      const account = lookup.collectionTypeOptions.find((option) => option.value === row.collectionType);
      if (!account?.accountCode || (row.accountCode === account.accountCode && row.accountTitle === account.accountTitle)) return row;
      changed = true;
      return { ...row, accountId: "", accountCode: account.accountCode, accountTitle: account.accountTitle ?? "" };
    });
    if (changed) onRowsChange(nextRows);
  }, [entryView, lookup.collectionTypeOptions, onRowsChange, rows]);
  const totals = useMemo(() => calculateCollectionReceiptTotals(rows), [rows]);
  const variance = Math.abs(totals.debit - totals.credit);
  const taxAccounts = useReceiptTaxAccounts();
  const accountingRows = useMemo(() => createCollectionReceiptAccountingRows(
    rows.map((row) => {
      // A copied line keeps its own account (accountId); only lookup-chosen types are re-synced.
      if (row.accountId || hasAccountAsCollectionType(row)) return row;
      const account = lookup.collectionTypeOptions.find((option) => option.value === row.collectionType);
      return account?.accountCode ? { ...row, accountCode: account.accountCode, accountTitle: account.accountTitle ?? "" } : row;
    }),
    settlementAccount,
    taxAccounts,
  ), [lookup.collectionTypeOptions, rows, settlementAccount, taxAccounts]);
  const displayedAccountingRows = useMemo(
    () => accountingRows.length ? accountingRows : [createBlankCollectionReceiptLineEntry({
      id: "collection-receipt-empty-accounting",
      accountCode: settlementAccount?.accountCode ?? "",
      accountTitle: settlementAccount?.accountTitle ?? "",
    })],
    [accountingRows, settlementAccount],
  );
  const {
    accountingColumnLabels,
    accountingColumnOrder,
    accountingColumnWidths,
    collectionColumnLabels,
    collectionColumnOrder,
    collectionColumnWidths,
    columnHandlers,
    columnOptions,
    resizedAccountingColumnIds,
    resizedCollectionColumnIds,
    visibleAccountingColumnIds,
    visibleCollectionColumnIds,
  } = useCollectionReceiptEntryColumns({ entryView, rows });

  const columns = useMemo<ModuleDataEntryColumn<CollectionReceiptLineEntry>[]>(
    () =>
      entryView === CollectionReceiptCollectionEntryView
        ? createCollectionReceiptCollectionColumns(
            isReadonly,
            rowHandlers.updateEntry,
            collectionColumnOrder,
            (isMultiCheckNumber ? [...visibleCollectionColumnIds, "checkNo" as const, "checkDate" as const] : visibleCollectionColumnIds).filter((columnId) => !CollectionReceiptCollectionDetailsHiddenColumnIds.has(columnId)),
            collectionColumnLabels,
            collectionColumnWidths,
            lookup.collectionTypeOptions,
            lookup.vatTypeOptions,
            lookup.cwtCodeOptions,
            lookup.vatTaxes,
            lookup.cwtCodes,
            lookup.partyOptions,
            lookup.responsibilityCenterOptions,
            lookup.responsibilityCenterEmptyMessage,
            lookup.canAddParty && !isReadonly ? onOpenPartyDrawer : undefined,
            maintenance.onAddCollectionType,
            maintenance.onAddResponsibilityCenter,
            isCopyLocked ? new Set(["totalReceived", "particulars", "responsibilityCenter", ...(isMultiCheckNumber ? (["checkNo", "checkDate"] as const) : [])]) : undefined,
          ).map((column) => ({ ...column, preserveWidth: resizedCollectionColumnIds.has(column.id) }))
        : createCollectionReceiptAccountingColumns(
            accountingColumnOrder,
            visibleAccountingColumnIds,
            accountingColumnLabels,
            accountingColumnWidths,
          ).map((column) => ({ ...column, preserveWidth: resizedAccountingColumnIds.has(column.id) })),
    [
      accountingColumnLabels,
      accountingColumnOrder,
      accountingColumnWidths,
      collectionColumnLabels,
      collectionColumnOrder,
      collectionColumnWidths,
      entryView,
      isReadonly,
      isCopyLocked,
      isMultiCheckNumber,
      lookup.partyOptions,
      lookup.collectionTypeOptions,
      lookup.vatTypeOptions,
      lookup.cwtCodeOptions,
      lookup.vatTaxes,
      lookup.cwtCodes,
      lookup.responsibilityCenterOptions,
      lookup.responsibilityCenterEmptyMessage,
      lookup.canAddParty,
      maintenance.onAddCollectionType,
      maintenance.onAddResponsibilityCenter,
      onOpenPartyDrawer,
      rowHandlers.updateEntry,
      resizedAccountingColumnIds,
      resizedCollectionColumnIds,
      visibleAccountingColumnIds,
      visibleCollectionColumnIds,
    ],
  );

  return (
    <>
    <ModuleDataEntry
      headerActions={entryView === CollectionReceiptCollectionEntryView ? <OfficialReceiptDetailImportPanel receiptCode="CR" receiptLabel="Collection Receipt" createLineEntry={createBlankCollectionReceiptLineEntry} isReadonly={isReadonly} collectionTypes={lookup.collectionTypeOptions} parties={lookup.partyOptions} responsibilityCenters={lookup.responsibilityCenterOptions} formPartyCode={formPartyCode} formPartyName={formPartyName} onImport={(imported) => onRowsChange([...rows.filter(collectionReceiptEntryHasData), ...imported])} /> : undefined}
      maxVisibleRows={5}
      rowNumberColumnWidth={64}
      fitColumnsToContainer
      isSquare={entryView === CollectionReceiptAccountingEntryView}
      columns={columns}
      columnResetLabel="Default"
      columnOptions={columnOptions.filter((option) => (entryView !== CollectionReceiptCollectionEntryView || !CollectionReceiptCollectionDetailsHiddenColumnIds.has(option.id)) && option.id !== "partyCode" && (isMultiCheckNumber || (option.id !== "checkNo" && option.id !== "checkDate")))}
      description=""
      emptyRowLabel="row"
      isDraggable={!isCopyLocked}
      hideAddButton={isCopyLocked}
      hideRowActionMenu={isCopyLocked}
      isReadonly={entryView === CollectionReceiptAccountingEntryView ? true : isReadonly}
      canConfigureColumnsWhenReadonly
      rows={entryView === CollectionReceiptAccountingEntryView ? displayedAccountingRows : rows}
      summaryCells={
        entryView === CollectionReceiptAccountingEntryView
          ? {
              credit: formatCollectionReceiptAmount(totals.credit),
              debit: formatCollectionReceiptAmount(totals.debit),
              partyName: <span className={joinClasses("block text-left", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>Variance: {formatCollectionReceiptAmount(variance)}</span>,
            }
          : {
              grossReceipt: formatCollectionReceiptAmount(totals.grossReceipt),
              netOfVat: formatCollectionReceiptAmount(totals.credit - totals.vat),
              totalReceived: formatCollectionReceiptAmount(totals.debit - totals.ewt),
            }
      }
      summaryRowHeader="Total"
      title={entryView === CollectionReceiptCollectionEntryView ? "Collection Details" : "Accounting Entries"}
      onAddRows={rowHandlers.addRows}
      onClearRows={isCopyLocked ? undefined : rowHandlers.clearRows}
      onDuplicateRow={isCopyLocked ? undefined : rowHandlers.duplicateRow}
      onInsertRow={isCopyLocked ? undefined : rowHandlers.insertRow}
      onMoveRow={isCopyLocked ? noopRowAction : rowHandlers.moveRow}
      onRemoveRow={isCopyLocked ? noopRowAction : rowHandlers.removeRow}
      {...columnHandlers}
    />
    <CollectionTypeDrawer
      isOpen={!isReadonly && maintenance.collectionTypeRowId !== null}
      kind="collection"
      mode="add"
      permissions={maintenance.collectionTypePermissions}
      onClose={maintenance.closeCollectionType}
      onSaved={maintenance.onSavedCollectionType}
    />
    <ResponsibilityCenterDrawer
      isOpen={!isReadonly && maintenance.responsibilityCenterRowId !== null}
      mode="add"
      onClose={maintenance.closeResponsibilityCenter}
      onSaved={maintenance.onSavedResponsibilityCenter}
    />
    </>
  );
}

function hasAccountAsCollectionType(row: CollectionReceiptLineEntry) {
  return row.accountCode.trim() !== "" && row.accountTitle.trim() !== "" && row.collectionType === row.accountTitle;
}

function noopRowAction() {}
