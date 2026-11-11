import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCollectionTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionType";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenter";
import { CollectionTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/collection-type/CollectionTypeQueryKeys";
import { CollectionTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/collection-type/CollectionTypeDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterDrawer";
import { useCollectionTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/collection-type/useCollectionTypeLookup";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { createReceiptCwtOptions, createReceiptOutputVatOptions } from "@gr8books/frontend/products/books/data/cash-receipt/collection-receipt/CollectionReceiptData";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useQuery } from "@tanstack/react-query";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { fetchResponsibilityCenters } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterApi";
import { ResponsibilityCenterQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/responsibility-center/ResponsibilityCenterQueryKeys";
import {
  createCollectionReceiptAccountingRows,
  createBlankCollectionReceiptLineEntry,
  calculateCollectionReceiptTotals,
  formatCollectionReceiptAmount,
} from "@gr8books/frontend/products/books/data/cash-receipt/collection-receipt/CollectionReceiptData";
import { useCollectionReceiptEntryColumns } from "@gr8books/frontend/products/books/hooks/cash-receipt/collection-receipt/useCollectionReceiptEntryColumns";
import { useCollectionReceiptEntryRows } from "@gr8books/frontend/products/books/hooks/cash-receipt/collection-receipt/useCollectionReceiptEntryRows";
import type {
  CollectionReceiptEntryView,
  CollectionReceiptLineEntry,
} from "@gr8books/frontend/products/books/types/cash-receipt/collection-receipt/CollectionReceiptTypes";
import {
  CollectionReceiptAccountingEntryView,
  CollectionReceiptCollectionEntryView,
} from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptEntryColumns";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import {
  createCollectionReceiptAccountingColumns,
  createCollectionReceiptCollectionColumns,
} from "@gr8books/frontend/products/books/ui/cash-receipt/collection-receipt/entries/CollectionReceiptEntryTableColumns";

type CollectionReceiptEntriesProps = {
  entryView: CollectionReceiptEntryView;
  isReadonly: boolean;
  settlementAccount?: { accountCode: string; accountTitle: string };
  isMultiCheckNumber?: boolean;
  rows: CollectionReceiptLineEntry[];
  onOpenPartyDrawer: () => void;
  onRowsChange: (rows: CollectionReceiptLineEntry[]) => void;
};

export function CollectionReceiptEntries({
  entryView,
  isReadonly,
  settlementAccount,
  isMultiCheckNumber = false,
  onOpenPartyDrawer,
  onRowsChange,
  rows,
}: CollectionReceiptEntriesProps) {
  const rowHandlers = useCollectionReceiptEntryRows({ onRowsChange, rows });
  const maintenance = useCollectionReceiptEntryMaintenance(isReadonly, rowHandlers.updateEntry);
  const lookup = useCollectionReceiptEntryLookups(rows);
  useEffect(() => {
    if (entryView !== CollectionReceiptCollectionEntryView) return;
    let changed = false;
    const nextRows = rows.map((row) => {
      if (hasAccountAsCollectionType(row)) return row;
      const account = lookup.collectionTypeOptions.find((option) => option.value === row.collectionType);
      if (!account?.accountCode || (row.accountCode === account.accountCode && row.accountTitle === account.accountTitle)) return row;
      changed = true;
      return { ...row, accountCode: account.accountCode, accountTitle: account.accountTitle ?? "" };
    });
    if (changed) onRowsChange(nextRows);
  }, [entryView, lookup.collectionTypeOptions, onRowsChange, rows]);
  const totals = useMemo(() => calculateCollectionReceiptTotals(rows), [rows]);
  const variance = Math.abs(totals.debit - totals.credit);
  const accountingRows = useMemo(() => createCollectionReceiptAccountingRows(
    rows.map((row) => {
      if (hasAccountAsCollectionType(row)) return row;
      const account = lookup.collectionTypeOptions.find((option) => option.value === row.collectionType);
      return account?.accountCode ? { ...row, accountCode: account.accountCode, accountTitle: account.accountTitle ?? "" } : row;
    }),
    settlementAccount,
  ), [lookup.collectionTypeOptions, rows, settlementAccount]);
  const displayedAccountingRows = useMemo(
    () => accountingRows.length ? accountingRows : [createBlankCollectionReceiptLineEntry({
      id: "collection-receipt-empty-accounting",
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
          ).map((column) => ({ ...column, preserveWidth: resizedCollectionColumnIds.has(column.id) }))
        : createCollectionReceiptAccountingColumns(
            true,
            rowHandlers.updateEntry,
            accountingColumnOrder,
            visibleAccountingColumnIds,
            accountingColumnLabels,
            accountingColumnWidths,
            lookup.partyOptions,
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
      maxVisibleRows={5}
      rowNumberColumnWidth={64}
      fitColumnsToContainer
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
      summaryEndContent={entryView === CollectionReceiptAccountingEntryView ? (
        <span className={joinClasses("text-sm font-semibold", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>
          Variance: {formatCollectionReceiptAmount(variance)}
        </span>
      ) : undefined}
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
          : {
              grossReceipt: formatCollectionReceiptAmount(totals.grossReceipt),
              netOfVat: formatCollectionReceiptAmount(totals.credit - totals.vat),
              totalReceived: formatCollectionReceiptAmount(totals.debit - totals.ewt),
            }
      }
      summaryRowHeader="Total"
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
    {maintenance.drawers}
    </>
  );
}

function useCollectionReceiptEntryMaintenance(
  isReadonly: boolean,
  updateEntry: (rowId: string, updates: Partial<CollectionReceiptLineEntry>) => void,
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

function hasAccountAsCollectionType(row: CollectionReceiptLineEntry) {
  return row.accountCode.trim() !== "" && row.accountTitle.trim() !== "" && row.collectionType === row.accountTitle;
}

function useCollectionReceiptEntryLookups(rows: CollectionReceiptLineEntry[]) {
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

  const collectionTypeOptions = useMemo(() => {
    const options = (collectionTypesQuery.data ?? []).map((option) => ({ ...option, label: "", description: "" }));
    const copiedAccounts: typeof options = [];
    for (const row of rows) {
      if (!hasAccountAsCollectionType(row)) continue;
      const { accountCode, accountTitle } = row;
      if (options.some((option) => option.value === accountTitle)) continue;
      if (copiedAccounts.some((option) => option.value === accountTitle)) continue;
      copiedAccounts.push({
        id: `copied-sales-invoice-account-${row.id}`,
        type: "COLLECTION",
        defaultAccountName: accountTitle,
        name: accountTitle,
        value: accountTitle,
        label: "",
        description: "",
        accountCode,
        accountTitle,
      });
    }
    return [...copiedAccounts, ...options];
  }, [collectionTypesQuery.data, rows]);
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
