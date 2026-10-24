import { useMemo } from "react";
import { useCollectionTypeLookup } from "@gr8books/books/hooks/financial-maintenance/collection-type/useCollectionTypeLookup";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/shared/hooks/tax/useTaxOptions";
import { createVatTaxIdOptionsFromDefaultAccounts } from "@gr8books/shared/data/tax/TaxData";
import { useAlphanumericTaxCodes } from "@gr8books/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useQuery } from "@tanstack/react-query";
import { getPartyDisplayName } from "@gr8books/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/books/hooks/party-management/usePartyManagement";
import { fetchResponsibilityCenters } from "@gr8books/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterApi";
import { ResponsibilityCenterQueryKeys } from "@gr8books/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterQueryKeys";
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
  isMultiCheckNumber?: boolean;
  rows: CollectionReceiptLineEntry[];
  onOpenPartyDrawer: () => void;
  onRowsChange: (rows: CollectionReceiptLineEntry[]) => void;
};

export function CollectionReceiptEntries({
  entryView,
  isReadonly,
  isMultiCheckNumber = false,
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
      onOpenPartyDrawer,
      rowHandlers.updateEntry,
      visibleAccountingColumnIds,
      visibleCollectionColumnIds,
    ],
  );

  return (
    <ModuleDataEntry
      isSquare={entryView === CollectionReceiptAccountingEntryView}
      columns={columns}
      columnResetLabel="Default"
      columnOptions={columnOptions.filter((option) => option.id !== "partyCode" && (isMultiCheckNumber || (option.id !== "checkNo" && option.id !== "checkDate")))}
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
  const collectionTypesQuery = useCollectionTypeLookup();
  const outputVatQuery = useTaxDefaultAccountOptionGroups("output-sales");
  const cwtCodesQuery = useAlphanumericTaxCodes({ taxType: "CWT" });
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

  const collectionTypeOptions = useMemo(() => (collectionTypesQuery.data ?? []).map((option) => ({
    name: option.name,
    value: option.value,
  })), [collectionTypesQuery.data]);
  const vatTaxes = useMemo(() => outputVatQuery.data?.find((group) => group.classification === "output-sales")?.options ?? [], [outputVatQuery.data]);
  const vatTypeOptions = useMemo(() => createVatTaxIdOptionsFromDefaultAccounts(vatTaxes).map((option) => ({
    ...option,
    label: String(option.taxCode ?? ""),
  })), [vatTaxes]);
  const cwtCodeOptions = useMemo(() => (cwtCodesQuery.data ?? [])
    .filter((tax) => tax.taxType === "CWT")
    .map((tax) => ({ name: tax.officialAtcCode || tax.taxCode, value: tax.officialAtcCode || tax.taxCode })), [cwtCodesQuery.data]);

  return {
    collectionTypeOptions,
    vatTypeOptions,
    cwtCodeOptions,
    vatTaxes,
    cwtCodes: cwtCodesQuery.data ?? [],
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
