import { useReceiptTaxAccounts } from "@gr8books/frontend/products/books/hooks/cash-receipts/useReceiptTaxAccounts";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCollectionTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/collection-types/useCollectionType";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenter";
import { CollectionTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/collection-types/CollectionTypeQueryKeys";
import { CollectionTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/collection-types/CollectionTypeDrawer";
import { ResponsibilityCenterDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/responsibility-centers/ResponsibilityCenterDrawer";
import { useCollectionTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/collection-types/useCollectionTypeLookup";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { createReceiptCwtOptions, createReceiptOutputVatOptions } from "@gr8books/frontend/products/books/data/cash-receipts/provisional-receipt/ProvisionalReceiptData";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useQuery } from "@tanstack/react-query";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { fetchResponsibilityCenters } from "@gr8books/frontend/products/books/services/financial-setup/responsibility-centers/ResponsibilityCenterApi";
import { ResponsibilityCenterQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/responsibility-centers/ResponsibilityCenterQueryKeys";
import {
  createProvisionalReceiptAccountingRows,
  createBlankProvisionalReceiptLineEntry,
  provisionalReceiptEntryHasData,
  calculateProvisionalReceiptTotals,
  formatProvisionalReceiptAmount,
} from "@gr8books/frontend/products/books/data/cash-receipts/provisional-receipt/ProvisionalReceiptData";
import { useProvisionalReceiptEntryColumns } from "@gr8books/frontend/products/books/hooks/cash-receipts/provisional-receipt/useProvisionalReceiptEntryColumns";
import { useProvisionalReceiptEntryRows } from "@gr8books/frontend/products/books/hooks/cash-receipts/provisional-receipt/useProvisionalReceiptEntryRows";
import type {
  ProvisionalReceiptEntryView,
  ProvisionalReceiptLineEntry,
} from "@gr8books/frontend/products/books/types/cash-receipts/provisional-receipt/ProvisionalReceiptTypes";
import {
  ProvisionalReceiptAccountingEntryView,
  ProvisionalReceiptCollectionEntryView,
} from "@gr8books/frontend/products/books/constants/cash-receipts/provisional-receipt/ProvisionalReceiptEntryColumns";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { OfficialReceiptDetailImportPanel } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/entries/OfficialReceiptDetailImportPanel";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import {
  createProvisionalReceiptAccountingColumns,
  createProvisionalReceiptCollectionColumns,
} from "@gr8books/frontend/products/books/ui/cash-receipts/provisional-receipt/entries/ProvisionalReceiptEntryTableColumns";

type ProvisionalReceiptEntriesProps = {
  formPartyCode?: string;
  formPartyName?: string;
  entryView: ProvisionalReceiptEntryView;
  isReadonly: boolean;
  settlementAccount?: { accountCode: string; accountTitle: string };
  isMultiCheckNumber?: boolean;
  rows: ProvisionalReceiptLineEntry[];
  onOpenPartyDrawer: () => void;
  onRowsChange: (rows: ProvisionalReceiptLineEntry[]) => void;
};

export function ProvisionalReceiptEntries({
  formPartyCode = "",
  formPartyName = "",
  entryView,
  isReadonly,
  settlementAccount,
  isMultiCheckNumber = false,
  onOpenPartyDrawer,
  onRowsChange,
  rows,
}: ProvisionalReceiptEntriesProps) {
  const rowHandlers = useProvisionalReceiptEntryRows({ onRowsChange, rows });
  const maintenance = useProvisionalReceiptEntryMaintenance(isReadonly, rowHandlers.updateEntry);
  const lookup = useProvisionalReceiptEntryLookups();
  useEffect(() => {
    if (entryView !== ProvisionalReceiptCollectionEntryView) return;
    let changed = false;
    const nextRows = rows.map((row) => {
      const account = lookup.collectionTypeOptions.find((option) => option.value === row.collectionType);
      if (!account?.accountCode || (row.accountCode === account.accountCode && row.accountTitle === account.accountTitle)) return row;
      changed = true;
      return { ...row, accountCode: account.accountCode, accountTitle: account.accountTitle ?? "" };
    });
    if (changed) onRowsChange(nextRows);
  }, [entryView, lookup.collectionTypeOptions, onRowsChange, rows]);
  const totals = useMemo(() => calculateProvisionalReceiptTotals(rows), [rows]);
  const variance = Math.abs(totals.debit - totals.credit);
  const taxAccounts = useReceiptTaxAccounts();
  const accountingRows = useMemo(() => createProvisionalReceiptAccountingRows(
    rows.map((row) => {
      const account = lookup.collectionTypeOptions.find((option) => option.value === row.collectionType);
      return account?.accountCode ? { ...row, accountCode: account.accountCode, accountTitle: account.accountTitle ?? "" } : row;
    }),
    settlementAccount,
    taxAccounts,
  ), [lookup.collectionTypeOptions, rows, settlementAccount, taxAccounts]);
  const displayedAccountingRows = useMemo(
    () => accountingRows.length ? accountingRows : [createBlankProvisionalReceiptLineEntry({
      id: "provisional-receipt-empty-accounting",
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
    visibleAccountingColumnIds,
    visibleCollectionColumnIds,
  } = useProvisionalReceiptEntryColumns({ entryView, rows });

  const columns = useMemo<ModuleDataEntryColumn<ProvisionalReceiptLineEntry>[]>(
    () =>
      entryView === ProvisionalReceiptCollectionEntryView
        ? createProvisionalReceiptCollectionColumns(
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
        : createProvisionalReceiptAccountingColumns(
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
      headerActions={entryView === ProvisionalReceiptCollectionEntryView ? <OfficialReceiptDetailImportPanel receiptCode="PVR" receiptLabel="Provisional Receipt" createLineEntry={createBlankProvisionalReceiptLineEntry} isReadonly={isReadonly} collectionTypes={lookup.collectionTypeOptions} parties={lookup.partyOptions} responsibilityCenters={lookup.responsibilityCenterOptions} formPartyCode={formPartyCode} formPartyName={formPartyName} onImport={(imported) => onRowsChange([...rows.filter(provisionalReceiptEntryHasData), ...imported])} /> : undefined}
      rowNumberColumnWidth={64}
      fitColumnsToContainer
      isSquare={entryView === ProvisionalReceiptAccountingEntryView}
      columns={columns}
      columnResetLabel="Default"
      columnOptions={columnOptions.filter((option) => option.id !== "partyCode" && (isMultiCheckNumber || (option.id !== "checkNo" && option.id !== "checkDate")))}
      description=""
      emptyRowLabel="entry"
      isDraggable
      isReadonly={entryView === ProvisionalReceiptAccountingEntryView ? true : isReadonly}
      canConfigureColumnsWhenReadonly
      rows={entryView === ProvisionalReceiptAccountingEntryView ? displayedAccountingRows : rows}
      summaryCells={
        entryView === ProvisionalReceiptAccountingEntryView
          ? {
              credit: formatProvisionalReceiptAmount(totals.credit),
              debit: formatProvisionalReceiptAmount(totals.debit),
              partyName: <span className={joinClasses("block text-left", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>Variance: {formatProvisionalReceiptAmount(variance)}</span>,
            }
          : {
              grossReceipt: formatProvisionalReceiptAmount(totals.grossReceipt),
              vatAmount: formatProvisionalReceiptAmount(totals.vat),
              netOfVat: formatProvisionalReceiptAmount(totals.credit - totals.vat),
              cwtAmount: formatProvisionalReceiptAmount(totals.ewt),
              totalReceived: formatProvisionalReceiptAmount(totals.debit - totals.ewt),
            }
      }
      summaryRowHeader="Total"
      title={entryView === ProvisionalReceiptCollectionEntryView ? "Collection Details" : "Accounting Entries"}
      onAddRows={rowHandlers.addRows}
      onClearRows={rowHandlers.clearRows}
      onDuplicateRow={rowHandlers.duplicateRow}
      onInsertRow={rowHandlers.insertRow}
      onMoveRow={rowHandlers.moveRow}
      onRemoveRow={rowHandlers.removeRow}
      {...columnHandlers}
    />
    {maintenance.drawers}
    </>
  );
}

function useProvisionalReceiptEntryMaintenance(
  isReadonly: boolean,
  updateEntry: (rowId: string, updates: Partial<ProvisionalReceiptLineEntry>) => void,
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

function useProvisionalReceiptEntryLookups() {
  const partyStore = usePartiesStore();
  const collectionTypesQuery = useCollectionTypeLookup({ includeReceiptTypes: true });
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
