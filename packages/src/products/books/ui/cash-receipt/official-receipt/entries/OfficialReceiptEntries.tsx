import { useEffect, useMemo } from "react";
import { CollectionTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import {
  createOfficialReceiptAccountingRows,
  createBlankOfficialReceiptLineEntry,
  calculateOfficialReceiptTotals,
  formatOfficialReceiptAmount,
  officialReceiptEntryHasData,
} from "@gr8books/frontend/products/books/data/cash-receipt/official-receipt/OfficialReceiptData";
import { useOfficialReceiptEntryColumns } from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useOfficialReceiptEntryColumns";
import { useOfficialReceiptEntryRows } from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useOfficialReceiptEntryRows";
import { useOfficialReceiptEntryLookups, useOfficialReceiptEntryMaintenance } from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useOfficialReceiptEntrySupport";
import type { OfficialReceiptEntryView, OfficialReceiptLineEntry } from "@gr8books/frontend/products/books/types/cash-receipt/official-receipt/OfficialReceiptTypes";
import { OfficialReceiptAccountingEntryView, OfficialReceiptCollectionEntryView } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptEntryColumns";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { createOfficialReceiptAccountingColumns, createOfficialReceiptCollectionColumns } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/entries/OfficialReceiptEntryTableColumns";
import { OfficialReceiptDetailImportPanel } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/entries/OfficialReceiptDetailImportPanel";

type OfficialReceiptEntriesProps = {
  entryView: OfficialReceiptEntryView;
  isReadonly: boolean;
  settlementAccount?: { accountCode: string; accountTitle: string };
  isMultiCheckNumber?: boolean;
  rows: OfficialReceiptLineEntry[];
  formPartyCode?: string;
  formPartyName?: string;
  onOpenPartyDrawer: () => void;
  onRowsChange: (rows: OfficialReceiptLineEntry[]) => void;
};

export function OfficialReceiptEntries({
  entryView,
  isReadonly,
  settlementAccount,
  isMultiCheckNumber = false,
  onOpenPartyDrawer,
  onRowsChange,
  rows,
  formPartyCode = "",
  formPartyName = "",
}: OfficialReceiptEntriesProps) {
  const rowHandlers = useOfficialReceiptEntryRows({ onRowsChange, rows });
  const maintenance = useOfficialReceiptEntryMaintenance(isReadonly, rowHandlers.updateEntry);
  const lookup = useOfficialReceiptEntryLookups();
  useEffect(() => {
    if (entryView !== OfficialReceiptCollectionEntryView) return;
    let changed = false;
    const nextRows = rows.map((row) => {
      const account = lookup.collectionTypeOptions.find((option) => option.value === row.collectionType);
      if (!account?.accountCode || (row.accountCode === account.accountCode && row.accountTitle === account.accountTitle)) return row;
      changed = true;
      return { ...row, accountCode: account.accountCode, accountTitle: account.accountTitle ?? "" };
    });
    if (changed) onRowsChange(nextRows);
  }, [entryView, lookup.collectionTypeOptions, onRowsChange, rows]);
  const totals = useMemo(() => calculateOfficialReceiptTotals(rows), [rows]);
  const variance = Math.abs(totals.debit - totals.credit);
  const accountingRows = useMemo(() => createOfficialReceiptAccountingRows(
    rows.map((row) => {
      const account = lookup.collectionTypeOptions.find((option) => option.value === row.collectionType);
      return account?.accountCode ? { ...row, accountCode: account.accountCode, accountTitle: account.accountTitle ?? "" } : row;
    }),
    settlementAccount,
  ), [lookup.collectionTypeOptions, rows, settlementAccount]);
  const displayedAccountingRows = useMemo(
    () => accountingRows.length ? accountingRows : [createBlankOfficialReceiptLineEntry({
      id: "official-receipt-empty-accounting",
      accountCode: settlementAccount?.accountCode ?? "",
      accountTitle: settlementAccount?.accountTitle ?? "Cash in Bank",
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
    visibleAccountingColumnIds,
    visibleCollectionColumnIds,
  } = useOfficialReceiptEntryColumns({ entryView, rows });

  const columns = useMemo<ModuleDataEntryColumn<OfficialReceiptLineEntry>[]>(
    () =>
      entryView === OfficialReceiptCollectionEntryView
        ? createOfficialReceiptCollectionColumns(
            isReadonly,
            rowHandlers.updateEntry,
            collectionColumnOrder,
            isMultiCheckNumber ? [...visibleCollectionColumnIds, "checkNo", "checkDate"] : visibleCollectionColumnIds,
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
          )
        : createOfficialReceiptAccountingColumns(
            accountingColumnOrder,
            visibleAccountingColumnIds,
            accountingColumnLabels,
            accountingColumnWidths,
          ),
    [
      accountingColumnLabels,
      accountingColumnOrder,
      accountingColumnWidths,
      collectionColumnLabels,
      collectionColumnOrder,
      collectionColumnWidths,
      entryView,
      isReadonly,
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
      visibleAccountingColumnIds,
      visibleCollectionColumnIds,
    ],
  );

  return (
    <>
    <ModuleDataEntry
      headerActions={entryView === OfficialReceiptCollectionEntryView ? <OfficialReceiptDetailImportPanel isReadonly={isReadonly} collectionTypes={lookup.collectionTypeOptions} parties={lookup.partyOptions} responsibilityCenters={lookup.responsibilityCenterOptions} formPartyCode={formPartyCode} formPartyName={formPartyName} onImport={(imported) => onRowsChange([...rows.filter(officialReceiptEntryHasData), ...imported])} /> : undefined}
      rowNumberColumnWidth={64}
      fitColumnsToContainer
      isSquare={entryView === OfficialReceiptAccountingEntryView}
      columns={columns}
      columnResetLabel="Default"
      columnOptions={columnOptions.filter((option) => option.id !== "partyCode" && (isMultiCheckNumber || (option.id !== "checkNo" && option.id !== "checkDate")))}
      description=""
      emptyRowLabel="entry"
      isDraggable
      isReadonly={entryView === OfficialReceiptAccountingEntryView ? true : isReadonly}
      canConfigureColumnsWhenReadonly
      rows={entryView === OfficialReceiptAccountingEntryView ? displayedAccountingRows : rows}
      summaryCells={
        entryView === OfficialReceiptAccountingEntryView
          ? {
              credit: formatOfficialReceiptAmount(totals.credit),
              debit: formatOfficialReceiptAmount(totals.debit),
              partyName: <span className={joinClasses("block text-left", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>Variance: {formatOfficialReceiptAmount(variance)}</span>,
            }
          : {
              grossReceipt: formatOfficialReceiptAmount(totals.grossReceipt),
              vatAmount: formatOfficialReceiptAmount(totals.vat),
              netOfVat: formatOfficialReceiptAmount(totals.credit - totals.vat),
              cwtAmount: formatOfficialReceiptAmount(totals.ewt),
              totalReceived: formatOfficialReceiptAmount(totals.debit - totals.ewt),
            }
      }
      summaryRowHeader="Total"
      title={entryView === OfficialReceiptCollectionEntryView ? "Collection Details" : "Accounting Entries"}
      onAddRows={rowHandlers.addRows}
      onClearRows={rowHandlers.clearRows}
      onDuplicateRow={rowHandlers.duplicateRow}
      onInsertRow={rowHandlers.insertRow}
      onMoveRow={rowHandlers.moveRow}
      onRemoveRow={rowHandlers.removeRow}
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
