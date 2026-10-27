import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCollectionTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionType";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { CollectionTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/collection-type/CollectionTypeQueryKeys";
import { CollectionTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { useCollectionTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionTypeLookup";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { createReceiptCwtOptions, createReceiptOutputVatOptions } from "@gr8books/frontend/products/books/data/cash-receipt/official-receipt/OfficialReceiptData";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useQuery } from "@tanstack/react-query";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { fetchResponsibilityCenters } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterApi";
import { ResponsibilityCenterQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterQueryKeys";
import {
  createOfficialReceiptAccountingRows,
  createBlankOfficialReceiptLineEntry,
  calculateOfficialReceiptTotals,
  formatOfficialReceiptAmount,
} from "@gr8books/frontend/products/books/data/cash-receipt/official-receipt/OfficialReceiptData";
import { useOfficialReceiptEntryColumns } from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useOfficialReceiptEntryColumns";
import { useOfficialReceiptEntryRows } from "@gr8books/frontend/products/books/hooks/cash-receipt/official-receipt/useOfficialReceiptEntryRows";
import type {
  OfficialReceiptEntryView,
  OfficialReceiptLineEntry,
} from "@gr8books/frontend/products/books/types/cash-receipt/official-receipt/OfficialReceiptTypes";
import {
  OfficialReceiptAccountingEntryView,
  OfficialReceiptCollectionEntryView,
} from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptEntryColumns";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import {
  createOfficialReceiptAccountingColumns,
  createOfficialReceiptCollectionColumns,
} from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/entries/OfficialReceiptEntryTableColumns";

type OfficialReceiptEntriesProps = {
  entryView: OfficialReceiptEntryView;
  isReadonly: boolean;
  settlementAccount?: { accountCode: string; accountTitle: string };
  isMultiCheckNumber?: boolean;
  rows: OfficialReceiptLineEntry[];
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
            true,
            rowHandlers.updateEntry,
            accountingColumnOrder,
            visibleAccountingColumnIds,
            accountingColumnLabels,
            accountingColumnWidths,
            lookup.partyOptions,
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
      rowNumberColumnWidth={64}
      isSquare={entryView === OfficialReceiptAccountingEntryView}
      columns={columns}
      columnResetLabel="Default"
      columnOptions={columnOptions.filter((option) => option.id !== "partyCode" && (isMultiCheckNumber || (option.id !== "checkNo" && option.id !== "checkDate")))}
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
      summaryEndContent={entryView === OfficialReceiptAccountingEntryView ? (
        <span className={joinClasses("text-sm font-semibold", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>
          Variance: {formatOfficialReceiptAmount(variance)}
        </span>
      ) : undefined}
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
      onImport={entryView === OfficialReceiptCollectionEntryView ? () => undefined : undefined}
      onInsertRow={rowHandlers.insertRow}
      onMoveRow={rowHandlers.moveRow}
      onRemoveRow={rowHandlers.removeRow}
      {...columnHandlers}
    />
    {maintenance.drawers}
    </>
  );
}

function useOfficialReceiptEntryMaintenance(
  isReadonly: boolean,
  updateEntry: (rowId: string, updates: Partial<OfficialReceiptLineEntry>) => void,
) {
  const queryClient = useQueryClient();
  const collectionTypePermissions = useCollectionTypeStore((state) => state.permissions, { kind: "collection" });
  const responsibilityCenterPermissions = useResponsibilityCenterStore((state) => state.permissions);
  const [collectionTypeRowId, setCollectionTypeRowId] = useState<string | null>(null);
  const [responsibilityCenterRowId, setResponsibilityCenterRowId] = useState<string | null>(null);
  const onAddCollectionType = useCallback((rowId: string) => setCollectionTypeRowId(rowId), []);
  const onAddResponsibilityCenter = useCallback((rowId: string) => setResponsibilityCenterRowId(rowId), []);

  return {
    onAddCollectionType: !isReadonly && collectionTypePermissions.canCreate ? onAddCollectionType : undefined,
    onAddResponsibilityCenter: !isReadonly && responsibilityCenterPermissions.canCreate ? onAddResponsibilityCenter : undefined,
    drawers: (
      <>
        <CollectionTypeDrawer
          isOpen={!isReadonly && collectionTypeRowId !== null}
          kind="collection"
          mode="add"
          permissions={collectionTypePermissions}
          onClose={() => setCollectionTypeRowId(null)}
          onSaved={(record) => {
            if (record && collectionTypeRowId) {
              const account = record.generatedAccounts.find((item) => item.role === "REVENUE");
              updateEntry(collectionTypeRowId, {
                collectionType: record.collectionTypeName,
                accountCode: account?.accountCode ?? "",
                accountTitle: account?.accountTitle ?? "",
              });
            }
            void queryClient.invalidateQueries({ queryKey: CollectionTypeQueryKeys.lookups() });
          }}
        />
        <ResponsibilityCenterDrawer
          isOpen={!isReadonly && responsibilityCenterRowId !== null}
          mode="add"
          onClose={() => setResponsibilityCenterRowId(null)}
          onSaved={(center) => {
            if (responsibilityCenterRowId) updateEntry(responsibilityCenterRowId, { responsibilityCenter: center.code });
            void queryClient.invalidateQueries({ queryKey: ResponsibilityCenterQueryKeys.centers() });
          }}
        />
      </>
    ),
  };
}

function useOfficialReceiptEntryLookups() {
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
    ...option,
    label: "",
    description: "",
  })), [collectionTypesQuery.data]);
  const vatTaxes = useMemo(() => outputVatQuery.data?.find((group) => group.classification === "output-sales")?.options ?? [], [outputVatQuery.data]);
  const vatTypeOptions = useMemo(() => createReceiptOutputVatOptions(vatTaxes), [vatTaxes]);
  const cwtCodeOptions = useMemo(() => createReceiptCwtOptions(cwtCodesQuery.data ?? []), [cwtCodesQuery.data]);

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
