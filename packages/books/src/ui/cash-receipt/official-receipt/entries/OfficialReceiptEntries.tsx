import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getPartyDisplayName } from "@gr8books/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/books/hooks/party-management/usePartyManagement";
import { fetchResponsibilityCenters } from "@gr8books/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterApi";
import { ResponsibilityCenterQueryKeys } from "@gr8books/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterQueryKeys";
import { Plus } from "lucide-react";
import {
  createOfficialReceiptAccountingRows,
  createBlankOfficialReceiptLineEntry,
  calculateOfficialReceiptTotals,
  formatOfficialReceiptAmount,
} from "@gr8books/books/data/cash-receipt/official-receipt/OfficialReceiptData";
import { useOfficialReceiptEntryColumns } from "@gr8books/books/hooks/cash-receipt/official-receipt/useOfficialReceiptEntryColumns";
import { useOfficialReceiptEntryRows } from "@gr8books/books/hooks/cash-receipt/official-receipt/useOfficialReceiptEntryRows";
import type {
  OfficialReceiptEntryView,
  OfficialReceiptLineEntry,
} from "@gr8books/books/types/cash-receipt/official-receipt/OfficialReceiptTypes";
import {
  OfficialReceiptAccountingEntryView,
  OfficialReceiptCollectionEntryView,
} from "@gr8books/books/constants/cash-receipt/official-receipt/OfficialReceiptEntryColumns";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntry";
import { joinClasses } from "@gr8books/shared/ui/modules/record-list-tables/utils";
import {
  createOfficialReceiptAccountingColumns,
  createOfficialReceiptCollectionColumns,
} from "@gr8books/books/ui/cash-receipt/official-receipt/entries/OfficialReceiptEntryTableColumns";

type OfficialReceiptEntriesProps = {
  entryView: OfficialReceiptEntryView;
  isReadonly: boolean;
  rows: OfficialReceiptLineEntry[];
  onOpenCollectionTypeDialog: () => void;
  onOpenPartyDrawer: () => void;
  onRowsChange: (rows: OfficialReceiptLineEntry[]) => void;
};

export function OfficialReceiptEntries({
  entryView,
  isReadonly,
  onOpenCollectionTypeDialog,
  onOpenPartyDrawer,
  onRowsChange,
  rows,
}: OfficialReceiptEntriesProps) {
  const rowHandlers = useOfficialReceiptEntryRows({ onRowsChange, rows });
  const lookup = useOfficialReceiptEntryLookups();
  const totals = useMemo(() => calculateOfficialReceiptTotals(rows), [rows]);
  const variance = Math.abs(totals.debit - totals.credit);
  const accountingRows = useMemo(() => createOfficialReceiptAccountingRows(rows), [rows]);
  const displayedAccountingRows = useMemo(
    () => accountingRows.length ? accountingRows : [createBlankOfficialReceiptLineEntry({
      id: "official-receipt-empty-accounting",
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
  } = useOfficialReceiptEntryColumns({ entryView, rows });

  const columns = useMemo<ModuleDataEntryColumn<OfficialReceiptLineEntry>[]>(
    () =>
      entryView === OfficialReceiptCollectionEntryView
        ? createOfficialReceiptCollectionColumns(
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
        : createOfficialReceiptAccountingColumns(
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
        entryView === OfficialReceiptCollectionEntryView
          ? [
              { id: "csv", label: "CSV", onSelect: () => undefined },
              { id: "excel", label: "Excel", onSelect: () => undefined },
              { id: "pdf", label: "PDF", onSelect: () => undefined },
            ]
          : []
      }
      summaryEndContent={
        <span className={joinClasses("text-sm font-semibold", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>
          Variance: {formatOfficialReceiptAmount(variance)}
        </span>
      }
      isDraggable
      isReadonly={entryView === OfficialReceiptAccountingEntryView ? true : isReadonly}
      canConfigureColumnsWhenReadonly
      rows={entryView === OfficialReceiptAccountingEntryView ? displayedAccountingRows : rows}
      summaryCells={
        entryView === OfficialReceiptAccountingEntryView
          ? {
              credit: formatOfficialReceiptAmount(totals.credit),
              debit: formatOfficialReceiptAmount(totals.debit),
              particulars: variance < 0.001 ? "Balanced" : `Difference: ${formatOfficialReceiptAmount(variance)}`,
            }
          : undefined
      }
      toolbarActions={
        entryView === OfficialReceiptCollectionEntryView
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
      title={entryView === OfficialReceiptCollectionEntryView ? "Collection Details" : "Accounting Entries"}
      onAddRows={rowHandlers.addRows}
      onClearRows={rowHandlers.clearRows}
      onDuplicateRow={rowHandlers.duplicateRow}
      onImport={entryView === OfficialReceiptCollectionEntryView ? () => undefined : undefined}
      onInsertRow={rowHandlers.insertRow}
      onMoveRow={rowHandlers.moveRow}
      onRemoveRow={rowHandlers.removeRow}
      {...columnHandlers}
    />
  );
}

function useOfficialReceiptEntryLookups() {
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
