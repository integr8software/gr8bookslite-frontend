import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPartyDisplayName } from "@gr8books/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/books/hooks/party-management/usePartyManagement";
import { fetchResponsibilityCenters } from "@gr8books/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterApi";
import { ResponsibilityCenterQueryKeys } from "@gr8books/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterQueryKeys";
import { Plus } from "lucide-react";
import {
  createAcknowledgementReceiptAccountingRows,
  createBlankAcknowledgementReceiptLineEntry,
  calculateAcknowledgementReceiptTotals,
  formatAcknowledgementReceiptAmount,
} from "@gr8books/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import { useAcknowledgementReceiptEntryColumns } from "@gr8books/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceiptEntryColumns";
import { useAcknowledgementReceiptEntryRows } from "@gr8books/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceiptEntryRows";
import type {
  AcknowledgementReceiptEntryView,
  AcknowledgementReceiptLineEntry,
} from "@gr8books/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import {
  AcknowledgementReceiptAccountingEntryView,
  AcknowledgementReceiptCollectionEntryView,
} from "@gr8books/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptEntryColumns";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntry";
import { joinClasses } from "@gr8books/shared/ui/modules/record-list-tables/utils";
import {
  createAcknowledgementReceiptAccountingColumns,
  createAcknowledgementReceiptCollectionColumns,
} from "@gr8books/books/ui/cash-receipt/acknowledgement-receipt/entries/AcknowledgementReceiptEntryTableColumns";

type AcknowledgementReceiptEntriesProps = {
  entryView: AcknowledgementReceiptEntryView;
  isReadonly: boolean;
  rows: AcknowledgementReceiptLineEntry[];
  onOpenCollectionTypeDialog: () => void;
  onOpenPartyDrawer: () => void;
  onRowsChange: (rows: AcknowledgementReceiptLineEntry[]) => void;
};

export function AcknowledgementReceiptEntries({
  entryView,
  isReadonly,
  onOpenCollectionTypeDialog,
  onOpenPartyDrawer,
  onRowsChange,
  rows,
}: AcknowledgementReceiptEntriesProps) {
  const rowHandlers = useAcknowledgementReceiptEntryRows({ onRowsChange, rows });
  const lookup = useAcknowledgementReceiptEntryLookups();
  const totals = useMemo(() => calculateAcknowledgementReceiptTotals(rows), [rows]);
  const variance = Math.abs(totals.debit - totals.credit);
  const accountingRows = useMemo(() => createAcknowledgementReceiptAccountingRows(rows), [rows]);
  const displayedAccountingRows = useMemo(
    () => accountingRows.length ? accountingRows : [createBlankAcknowledgementReceiptLineEntry({
      id: "acknowledgement-receipt-empty-accounting",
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
  } = useAcknowledgementReceiptEntryColumns({ entryView, rows });

  const columns = useMemo<ModuleDataEntryColumn<AcknowledgementReceiptLineEntry>[]>(
    () =>
      entryView === AcknowledgementReceiptCollectionEntryView
        ? createAcknowledgementReceiptCollectionColumns(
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
        : createAcknowledgementReceiptAccountingColumns(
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
      emptyRowLabel="entry"
      exportOptions={
        entryView === AcknowledgementReceiptCollectionEntryView
          ? [
              { id: "csv", label: "CSV", onSelect: () => undefined },
              { id: "excel", label: "Excel", onSelect: () => undefined },
              { id: "pdf", label: "PDF", onSelect: () => undefined },
            ]
          : []
      }
      summaryEndContent={
        <span className={joinClasses("text-sm font-semibold", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>
          Variance: {formatAcknowledgementReceiptAmount(variance)}
        </span>
      }
      isDraggable
      isReadonly={entryView === AcknowledgementReceiptAccountingEntryView ? true : isReadonly}
      canConfigureColumnsWhenReadonly
      rows={entryView === AcknowledgementReceiptAccountingEntryView ? displayedAccountingRows : rows}
      summaryCells={
        entryView === AcknowledgementReceiptAccountingEntryView
          ? {
              credit: formatAcknowledgementReceiptAmount(totals.credit),
              debit: formatAcknowledgementReceiptAmount(totals.debit),
              particulars: variance < 0.001 ? "Balanced" : `Difference: ${formatAcknowledgementReceiptAmount(variance)}`,
            }
          : undefined
      }
      toolbarActions={
        entryView === AcknowledgementReceiptCollectionEntryView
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
      title={entryView === AcknowledgementReceiptCollectionEntryView ? "Collection Details" : "Accounting Entries"}
      onAddRows={rowHandlers.addRows}
      onClearRows={rowHandlers.clearRows}
      onDuplicateRow={rowHandlers.duplicateRow}
      onImport={entryView === AcknowledgementReceiptCollectionEntryView ? () => undefined : undefined}
      onInsertRow={rowHandlers.insertRow}
      onMoveRow={rowHandlers.moveRow}
      onRemoveRow={rowHandlers.removeRow}
      {...columnHandlers}
    />
  );
}

function useAcknowledgementReceiptEntryLookups() {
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
