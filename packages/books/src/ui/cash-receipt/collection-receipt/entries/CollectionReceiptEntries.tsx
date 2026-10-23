import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPartyDisplayName } from "@gr8books/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/books/hooks/party-management/usePartyManagement";
import { fetchResponsibilityCenters } from "@gr8books/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterApi";
import { ResponsibilityCenterQueryKeys } from "@gr8books/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterQueryKeys";
import { Plus } from "lucide-react";
import {
  createCollectionReceiptAccountingRows,
  createBlankCollectionReceiptLineEntry,
  calculateCollectionReceiptTotals,
  formatCollectionReceiptAmount,
} from "@gr8books/books/data/cash-receipt/collection-receipt/CollectionReceiptData";
import { useCollectionReceiptEntryColumns } from "@gr8books/books/hooks/cash-receipt/collection-receipt/useCollectionReceiptEntryColumns";
import { useCollectionReceiptEntryRows } from "@gr8books/books/hooks/cash-receipt/collection-receipt/useCollectionReceiptEntryRows";
import type {
  CollectionReceiptEntryView,
  CollectionReceiptLineEntry,
} from "@gr8books/books/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import {
  CollectionReceiptAccountingEntryView,
  CollectionReceiptCollectionEntryView,
} from "@gr8books/books/constants/cash-receipt/collection-receipt/CollectionReceiptEntryColumns";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntry";
import { joinClasses } from "@gr8books/shared/ui/modules/record-list-tables/utils";
import {
  createCollectionReceiptAccountingColumns,
  createCollectionReceiptCollectionColumns,
} from "@gr8books/books/ui/cash-receipt/collection-receipt/entries/CollectionReceiptEntryTableColumns";

type CollectionReceiptEntriesProps = {
  entryView: CollectionReceiptEntryView;
  isReadonly: boolean;
  rows: CollectionReceiptLineEntry[];
  onOpenCollectionTypeDialog: () => void;
  onOpenPartyDrawer: () => void;
  onRowsChange: (rows: CollectionReceiptLineEntry[]) => void;
};

export function CollectionReceiptEntries({
  entryView,
  isReadonly,
  onOpenCollectionTypeDialog,
  onOpenPartyDrawer,
  onRowsChange,
  rows,
}: CollectionReceiptEntriesProps) {
  const rowHandlers = useCollectionReceiptEntryRows({ onRowsChange, rows });
  const lookup = useCollectionReceiptEntryLookups();
  const totals = useMemo(() => calculateCollectionReceiptTotals(rows), [rows]);
  const variance = Math.abs(totals.debit - totals.credit);
  const accountingRows = useMemo(() => createCollectionReceiptAccountingRows(rows), [rows]);
  const displayedAccountingRows = useMemo(
    () => accountingRows.length ? accountingRows : [createBlankCollectionReceiptLineEntry({
      id: "collection-receipt-empty-accounting",
      accountCode: "1010103001",
      accountTitle: "Cash in Bank",
    })],
    [accountingRows],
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
  } = useCollectionReceiptEntryColumns({ entryView, rows });

  const columns = useMemo<ModuleDataEntryColumn<CollectionReceiptLineEntry>[]>(
    () =>
      entryView === CollectionReceiptCollectionEntryView
        ? createCollectionReceiptCollectionColumns(
            isReadonly,
            rowHandlers.updateEntry,
            collectionColumnOrder,
            visibleCollectionColumnIds,
            collectionColumnLabels,
            collectionColumnWidths,
            lookup.partyOptions,
            lookup.responsibilityCenterOptions,
            lookup.responsibilityCenterEmptyMessage,
            lookup.canAddParty && !isReadonly ? onOpenPartyDrawer : undefined,
          )
        : createCollectionReceiptAccountingColumns(
            true,
            rowHandlers.updateEntry,
            accountingColumnOrder,
            visibleAccountingColumnIds,
            accountingColumnLabels,
            accountingColumnWidths,
            lookup.partyOptions,
            lookup.responsibilityCenterOptions,
            lookup.responsibilityCenterEmptyMessage,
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
      lookup.partyOptions,
      lookup.responsibilityCenterOptions,
      lookup.responsibilityCenterEmptyMessage,
      lookup.canAddParty,
      onOpenPartyDrawer,
      rowHandlers.updateEntry,
      visibleAccountingColumnIds,
      visibleCollectionColumnIds,
    ],
  );

  return (
    <ModuleDataEntry
      columns={columns}
      columnResetLabel="Default"
      columnOptions={columnOptions.filter((option) => option.id !== "partyCode")}
      description=""
      emptyRowLabel="row"
      exportOptions={
        entryView === CollectionReceiptCollectionEntryView
          ? [
              { id: "csv", label: "CSV", onSelect: () => undefined },
              { id: "excel", label: "Excel", onSelect: () => undefined },
              { id: "pdf", label: "PDF", onSelect: () => undefined },
            ]
          : []
      }
      summaryEndContent={
        <span className={joinClasses("text-sm font-semibold", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>
          Variance: {formatCollectionReceiptAmount(variance)}
        </span>
      }
      isDraggable
      isReadonly={entryView === CollectionReceiptAccountingEntryView ? true : isReadonly}
      canConfigureColumnsWhenReadonly
      rows={entryView === CollectionReceiptAccountingEntryView ? displayedAccountingRows : rows}
      summaryCells={
        entryView === CollectionReceiptAccountingEntryView
          ? {
              credit: formatCollectionReceiptAmount(totals.credit),
              debit: formatCollectionReceiptAmount(totals.debit),
              particulars: variance < 0.001 ? "Balanced" : `Difference: ${formatCollectionReceiptAmount(variance)}`,
            }
          : undefined
      }
      toolbarActions={
        entryView === CollectionReceiptCollectionEntryView
          ? [
              {
                id: "add-collection-type",
                icon: Plus,
                label: "Add Collection Type",
                onSelect: onOpenCollectionTypeDialog,
              },
            ]
          : []
      }
      title={entryView === CollectionReceiptCollectionEntryView ? "Collection Details" : "Accounting Entries"}
      onAddRows={rowHandlers.addRows}
      onClearRows={rowHandlers.clearRows}
      onDuplicateRow={rowHandlers.duplicateRow}
      onImport={entryView === CollectionReceiptCollectionEntryView ? () => undefined : undefined}
      onInsertRow={rowHandlers.insertRow}
      onMoveRow={rowHandlers.moveRow}
      onRemoveRow={rowHandlers.removeRow}
      {...columnHandlers}
    />
  );
}

function useCollectionReceiptEntryLookups() {
  const partyStore = usePartyManagementStore();
  const centersQuery = useQuery({
    queryKey: ResponsibilityCenterQueryKeys.centers(),
    queryFn: fetchResponsibilityCenters,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  const partyOptions = useMemo(
    () => partyStore.records
      .filter((party) => party.status === "Active" && party.partyCodeNo.trim())
      .map((party) => ({
        label: party.partyCodeNo,
        name: getPartyDisplayName(party),
        value: party.partyCodeNo,
      })),
    [partyStore.records],
  );
  const responsibilityCenterOptions = useMemo(
    () => (centersQuery.data?.centers ?? [])
      .filter((center) => center.status === "Active")
      .map((center) => ({ label: center.code, name: center.name, value: center.code })),
    [centersQuery.data],
  );

  return {
    partyOptions,
    responsibilityCenterOptions,
    canAddParty: partyStore.permissions.canCreate,
    responsibilityCenterEmptyMessage: centersQuery.isPending
      ? "Loading responsibility centers..."
      : centersQuery.isError
        ? "Unable to load responsibility centers."
        : "No responsibility centers found.",
  };
}
