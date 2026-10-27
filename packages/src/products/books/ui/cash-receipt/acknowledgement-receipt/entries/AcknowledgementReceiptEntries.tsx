import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCollectionTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionType";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { CollectionTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/collection-type/CollectionTypeQueryKeys";
import { CollectionTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { useCollectionTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionTypeLookup";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { createReceiptCwtOptions, createReceiptOutputVatOptions } from "@gr8books/frontend/products/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useQuery } from "@tanstack/react-query";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { fetchResponsibilityCenters } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterApi";
import { ResponsibilityCenterQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterQueryKeys";
import {
  createAcknowledgementReceiptAccountingRows,
  createBlankAcknowledgementReceiptLineEntry,
  calculateAcknowledgementReceiptTotals,
  formatAcknowledgementReceiptAmount,
} from "@gr8books/frontend/products/books/data/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptData";
import { useAcknowledgementReceiptEntryColumns } from "@gr8books/frontend/products/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceiptEntryColumns";
import { useAcknowledgementReceiptEntryRows } from "@gr8books/frontend/products/books/hooks/cash-receipt/acknowledgement-receipt/useAcknowledgementReceiptEntryRows";
import type {
  AcknowledgementReceiptEntryView,
  AcknowledgementReceiptLineEntry,
} from "@gr8books/frontend/products/books/types/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptTypes";
import {
  AcknowledgementReceiptAccountingEntryView,
  AcknowledgementReceiptCollectionEntryView,
} from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptEntryColumns";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import {
  createAcknowledgementReceiptAccountingColumns,
  createAcknowledgementReceiptCollectionColumns,
} from "@gr8books/frontend/products/books/ui/cash-receipt/acknowledgement-receipt/entries/AcknowledgementReceiptEntryTableColumns";

type AcknowledgementReceiptEntriesProps = {
  entryView: AcknowledgementReceiptEntryView;
  isReadonly: boolean;
  settlementAccount?: { accountCode: string; accountTitle: string };
  isMultiCheckNumber?: boolean;
  rows: AcknowledgementReceiptLineEntry[];
  onOpenPartyDrawer: () => void;
  onRowsChange: (rows: AcknowledgementReceiptLineEntry[]) => void;
};

export function AcknowledgementReceiptEntries({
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
      isSquare={entryView === AcknowledgementReceiptAccountingEntryView}
      columns={columns}
      columnResetLabel="Default"
      columnOptions={columnOptions.filter((option) => option.id !== "partyCode" && (isMultiCheckNumber || (option.id !== "checkNo" && option.id !== "checkDate")))}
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
      summaryEndContent={entryView === AcknowledgementReceiptAccountingEntryView ? (
        <span className={joinClasses("text-sm font-semibold", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>
          Variance: {formatAcknowledgementReceiptAmount(variance)}
        </span>
      ) : undefined}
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
      onImport={entryView === AcknowledgementReceiptCollectionEntryView ? () => undefined : undefined}
      onInsertRow={rowHandlers.insertRow}
      onMoveRow={rowHandlers.moveRow}
      onRemoveRow={rowHandlers.removeRow}
      {...columnHandlers}
    />
    {maintenance.drawers}
    </>
  );
}

function useAcknowledgementReceiptEntryMaintenance(
  isReadonly: boolean,
  updateEntry: (rowId: string, updates: Partial<AcknowledgementReceiptLineEntry>) => void,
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

function useAcknowledgementReceiptEntryLookups() {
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
