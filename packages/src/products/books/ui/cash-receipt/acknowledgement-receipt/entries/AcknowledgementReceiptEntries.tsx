import { useEffect, useMemo } from "react";
import { CollectionTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import {
  createAcknowledgementReceiptAccountingRows,
  createBlankAcknowledgementReceiptLineEntry,
  acknowledgementReceiptEntryHasData,
  calculateAcknowledgementReceiptTotals,
  formatAcknowledgementReceiptAmount,
} from "@gr8books/frontend/products/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import { useAcknowledgementReceiptEntryColumns } from "@gr8books/frontend/products/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceiptEntryColumns";
import { useAcknowledgementReceiptEntryRows } from "@gr8books/frontend/products/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceiptEntryRows";
import { useAcknowledgementReceiptEntryLookups, useAcknowledgementReceiptEntryMaintenance } from "@gr8books/frontend/products/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceiptEntrySupport";
import type { AcknowledgementReceiptEntryView, AcknowledgementReceiptLineEntry } from "@gr8books/frontend/products/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import { AcknowledgementReceiptAccountingEntryView, AcknowledgementReceiptCollectionEntryView } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptEntryColumns";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { OfficialReceiptDetailImportPanel } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/entries/OfficialReceiptDetailImportPanel";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { createAcknowledgementReceiptAccountingColumns, createAcknowledgementReceiptCollectionColumns } from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/entries/AcknowledgementReceiptEntryTableColumns";

type AcknowledgementReceiptEntriesProps = {
  formPartyCode?: string;
  formPartyName?: string;
  entryView: AcknowledgementReceiptEntryView;
  isReadonly: boolean;
  settlementAccount?: { accountCode: string; accountTitle: string };
  isMultiCheckNumber?: boolean;
  rows: AcknowledgementReceiptLineEntry[];
  onOpenPartyDrawer: () => void;
  onRowsChange: (rows: AcknowledgementReceiptLineEntry[]) => void;
};

export function AcknowledgementReceiptEntries({
  formPartyCode = "",
  formPartyName = "",
  entryView,
  isReadonly,
  settlementAccount,
  isMultiCheckNumber = false,
  onOpenPartyDrawer,
  onRowsChange,
  rows,
}: AcknowledgementReceiptEntriesProps) {
  const rowHandlers = useAcknowledgementReceiptEntryRows({ onRowsChange, rows });
  const maintenance = useAcknowledgementReceiptEntryMaintenance(isReadonly, rowHandlers.updateEntry);
  const lookup = useAcknowledgementReceiptEntryLookups();
  useEffect(() => {
    if (entryView !== AcknowledgementReceiptCollectionEntryView) return;
    let changed = false;
    const nextRows = rows.map((row) => {
      const account = lookup.collectionTypeOptions.find((option) => option.value === row.collectionType);
      if (!account?.accountCode || (row.accountCode === account.accountCode && row.accountTitle === account.accountTitle)) return row;
      changed = true;
      return { ...row, accountCode: account.accountCode, accountTitle: account.accountTitle ?? "" };
    });
    if (changed) onRowsChange(nextRows);
  }, [entryView, lookup.collectionTypeOptions, onRowsChange, rows]);
  const totals = useMemo(() => calculateAcknowledgementReceiptTotals(rows), [rows]);
  const variance = Math.abs(totals.debit - totals.credit);
  const accountingRows = useMemo(() => createAcknowledgementReceiptAccountingRows(
    rows.map((row) => {
      const account = lookup.collectionTypeOptions.find((option) => option.value === row.collectionType);
      return account?.accountCode ? { ...row, accountCode: account.accountCode, accountTitle: account.accountTitle ?? "" } : row;
    }),
    settlementAccount,
  ), [lookup.collectionTypeOptions, rows, settlementAccount]);
  const displayedAccountingRows = useMemo(
    () => accountingRows.length ? accountingRows : [createBlankAcknowledgementReceiptLineEntry({
      id: "acknowledgement-receipt-empty-accounting",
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
  } = useAcknowledgementReceiptEntryColumns({ entryView, rows });

  const columns = useMemo<ModuleDataEntryColumn<AcknowledgementReceiptLineEntry>[]>(
    () =>
      entryView === AcknowledgementReceiptCollectionEntryView
        ? createAcknowledgementReceiptCollectionColumns(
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
        : createAcknowledgementReceiptAccountingColumns(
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
      headerActions={entryView === AcknowledgementReceiptCollectionEntryView ? <OfficialReceiptDetailImportPanel receiptCode="AR" receiptLabel="Acknowledgement Receipt" createLineEntry={createBlankAcknowledgementReceiptLineEntry} isReadonly={isReadonly} collectionTypes={lookup.collectionTypeOptions} parties={lookup.partyOptions} responsibilityCenters={lookup.responsibilityCenterOptions} formPartyCode={formPartyCode} formPartyName={formPartyName} onImport={(imported) => onRowsChange([...rows.filter(acknowledgementReceiptEntryHasData), ...imported])} /> : undefined}
      rowNumberColumnWidth={64}
      fitColumnsToContainer
      isSquare={entryView === AcknowledgementReceiptAccountingEntryView}
      columns={columns}
      columnResetLabel="Default"
      columnOptions={columnOptions.filter((option) => option.id !== "partyCode" && (isMultiCheckNumber || (option.id !== "checkNo" && option.id !== "checkDate")))}
      description=""
      emptyRowLabel="entry"
      isDraggable
      isReadonly={entryView === AcknowledgementReceiptAccountingEntryView ? true : isReadonly}
      canConfigureColumnsWhenReadonly
      rows={entryView === AcknowledgementReceiptAccountingEntryView ? displayedAccountingRows : rows}
      summaryCells={
        entryView === AcknowledgementReceiptAccountingEntryView
          ? {
              credit: formatAcknowledgementReceiptAmount(totals.credit),
              debit: formatAcknowledgementReceiptAmount(totals.debit),
              partyName: <span className={joinClasses("block text-left", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>Variance: {formatAcknowledgementReceiptAmount(variance)}</span>,
            }
          : {
              grossReceipt: formatAcknowledgementReceiptAmount(totals.grossReceipt),
              vatAmount: formatAcknowledgementReceiptAmount(totals.vat),
              netOfVat: formatAcknowledgementReceiptAmount(totals.credit - totals.vat),
              cwtAmount: formatAcknowledgementReceiptAmount(totals.ewt),
              totalReceived: formatAcknowledgementReceiptAmount(totals.debit - totals.ewt),
            }
      }
      summaryRowHeader="Total"
      title={entryView === AcknowledgementReceiptCollectionEntryView ? "Collection Details" : "Accounting Entries"}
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
