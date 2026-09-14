import { useMemo } from "react";
import {
  PettyCashReplenishmentDetailTablePreferencesStorageKey,
  PettyCashReplenishmentEntryColumnOrder,
  PettyCashReplenishmentDefaultVisibleEntryColumnIds,
  PettyCashReplenishmentEntryColumnLabels,
  PettyCashReplenishmentEntryColumnWidths,
  PettyCashReplenishmentProtectedEntryColumnIds,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import {
  createBlankPettyCashReplenishmentEntry,
  formatPettyCashReplenishmentAmount,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import {
  getPartyDefaultEwtCode,
  getPartyDefaultVatCode,
} from "@/app/src/data/shared/tax/PartyTaxDefaultsData";
import { createEwtOptions, createVatOptions } from "@/app/src/data/shared/tax/TaxData";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useEmployeeLookup } from "@/app/src/hooks/modules/party-management/usePartyLookup";
import { useAlphanumericTaxCodes } from "@/app/src/hooks/shared/tax/useAlphanumericTaxCodeOptions";
import { useResponsibilityCenterLookup } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useDisbursementTypeLookup } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementTypeLookup";
import { useDataEntryTablePreferences } from "@/app/src/hooks/shared/module/useDataEntryTablePreferences";
import type {
  PettyCashReplenishmentDetailEntryTableProps,
  PettyCashReplenishmentEntryColumnId,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { createPettyCashReplenishmentLineColumns } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntryColumns";
import { ModuleDataEntry } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";

export function PettyCashReplenishmentDetailEntryTable({
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
  title = "Petty Cash Voucher Entries",
}: PettyCashReplenishmentDetailEntryTableProps) {
  const {
    columnOrder,
    visibleColumnIds,
    columnWidths,
    columnLabels,
    handleMoveColumn: moveColumn,
    handleToggleColumnVisibility: toggleColumnVisibility,
    handleUpdateColumnHeader: updateColumnHeader,
    handleUpdateColumnWidth: updateColumnWidth,
    handleFitColumnWidth: fitColumnWidth,
    handleResetColumns,
  } = useDataEntryTablePreferences<PettyCashReplenishmentEntryColumnId>({
    storageKey: PettyCashReplenishmentDetailTablePreferencesStorageKey,
    defaultColumnOrder: PettyCashReplenishmentEntryColumnOrder,
    defaultVisibleColumnIds: PettyCashReplenishmentDefaultVisibleEntryColumnIds,
    defaultColumnWidths: PettyCashReplenishmentEntryColumnWidths,
    defaultColumnLabels: PettyCashReplenishmentEntryColumnLabels,
    protectedColumnIds: PettyCashReplenishmentProtectedEntryColumnIds,
  });

  const partyRecords = usePartyManagementStore((state) => state.records);
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);

  const vatOptions = useMemo(() => createVatOptions(taxCodes), [taxCodes]);
  const ewtOptions = useMemo(() => createEwtOptions(taxCodes), [taxCodes]);

  const responsibilityCentersQuery = useResponsibilityCenterLookup();
  const responsibilityCenterOptions = useMemo(
    () => responsibilityCentersQuery.data ?? [],
    [responsibilityCentersQuery.data],
  );
  const employeeLookupQuery = useEmployeeLookup();

  const disbursementTypeLookup = useDisbursementTypeLookup();
  const disbursementTypeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = disbursementTypeLookup.data ?? [];
    const existingValues = new Set(options.map((option) => option.value.toLowerCase()));
    const extraOptions: AppAdvancedDropdownOption[] = [];

    page.values.entries.forEach((entry) => {
      const value = entry.disbursementType;
      if (value && !existingValues.has(value.toLowerCase())) {
        existingValues.add(value.toLowerCase());
        extraOptions.push({ name: value, value, label: value });
      }
    });

    return [...options, ...extraOptions];
  }, [disbursementTypeLookup.data, page.values.entries]);

  const supplierOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const optionsByCode = new Map<string, AppAdvancedDropdownOption>();

    (employeeLookupQuery.data ?? []).forEach((option) => {
      const code = option.value || option.label;
      if (code) {
        optionsByCode.set(code, {
          label: code,
          name: option.name || option.description || code,
          value: code,
        });
      }
    });

    partyRecords
      .filter((r) => r.partyTypes.includes("Employee") || r.classification === "Individual")
      .forEach((r) => {
        optionsByCode.set(r.partyCodeNo, {
      defaultPurchaseEwtTaxSourceKey: r.defaultPurchaseEwtTaxSourceKey,
      defaultPurchaseInputVatTaxSourceKey: r.defaultPurchaseInputVatTaxSourceKey,
      ewtCode: getPartyDefaultEwtCode(r, taxCodes),
      label: r.partyCodeNo,
      name: getPartyDisplayName(r),
      vatCode: getPartyDefaultVatCode(r, taxCodes),
      value: r.partyCodeNo,
        });
      });

    const options = Array.from(optionsByCode.values());

    const existingCodes = new Set(options.map((opt) => opt.value));
    const existingNames = new Set(options.map((opt) => opt.name.toLowerCase()));
    const extraOptions: AppAdvancedDropdownOption[] = [];

    page.values.entries.forEach((entry) => {
      if (entry.supplierName && !existingNames.has(entry.supplierName.toLowerCase())) {
        const code = entry.supplierCode || entry.supplierName;
        if (!existingCodes.has(code)) {
          existingCodes.add(code);
          existingNames.add(entry.supplierName.toLowerCase());
          extraOptions.push({
            label: entry.supplierCode || code,
            name: entry.supplierName,
            value: code,
          });
        }
      }
    });

    return [...options, ...extraOptions];
  }, [employeeLookupQuery.data, partyRecords, page.values.entries, taxCodes]);

  const allColumns = useMemo(
    () =>
      createPettyCashReplenishmentLineColumns({
        columnLabels,
        columnWidths,
        disbursementTypeOptions,
        ewtOptions,
        onOpenResponsibilityCenterDrawer,
        onOpenSupplierDrawer,
        page,
        responsibilityCenterOptions,
        supplierOptions,
        taxCodes,
        vatOptions,
      }),
    [
      columnLabels,
      columnWidths,
      disbursementTypeOptions,
      ewtOptions,
      onOpenResponsibilityCenterDrawer,
      onOpenSupplierDrawer,
      page,
      responsibilityCenterOptions,
      supplierOptions,
      taxCodes,
      vatOptions,
    ],
  );

  const columns = useMemo(
    () =>
      columnOrder
        .filter((id) => visibleColumnIds.includes(id))
        .map((id) => {
          const col = allColumns[id];
          if (!col) return null;
          return {
            ...col,
            header: columnLabels[id] || col.header,
            width: columnWidths[id] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [allColumns, columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !PettyCashReplenishmentProtectedEntryColumnIds.has(columnId),
        isVisible: visibleColumnIds.includes(columnId),
        label: columnLabels[columnId],
        width: columnWidths[columnId],
      })),
    [columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  function handleMoveColumn(fromId: string, toId: string) {
    if (isLineColumnId(fromId) && isLineColumnId(toId)) {
      moveColumn(fromId, toId);
    }
  }

  function handleToggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (isLineColumnId(columnId)) {
      toggleColumnVisibility(columnId, isVisible);
    }
  }

  function handleUpdateColumnHeader(columnId: string, header: string) {
    if (isLineColumnId(columnId)) {
      updateColumnHeader(columnId, header);
    }
  }

  function handleUpdateColumnWidth(columnId: string, width: number) {
    if (isLineColumnId(columnId)) {
      updateColumnWidth(columnId, width);
    }
  }

  function handleFitColumnWidth(columnId: string) {
    if (isLineColumnId(columnId)) {
      fitColumnWidth(columnId, page.values.entries);
    }
  }

  return (
    <ModuleDataEntry
      addButtonLabel="Add Entry"
      title={title}
      emptyRowLabel="entry"
      error={page.errors.entries}
      footerDetails={
        <span className="text-sm font-semibold text-darknavy">
          Total Amount: {formatPettyCashReplenishmentAmount(page.totals.totalAmount)}
        </span>
      }
      columns={columns}
      columnOptions={columnOptions}
      rows={page.values.entries}
      canConfigureColumnsWhenReadonly
      isDraggable={!page.isReadonly}
      isReadonly={page.isReadonly}
      onAddRows={page.addEntries}
      onClearRow={(rowId) =>
        page.updateEntries(
          page.values.entries.map((row) =>
            row.id === rowId ? { ...createBlankPettyCashReplenishmentEntry(), id: rowId } : row,
          ),
        )
      }
      onClearRows={() => page.updateEntries([createBlankPettyCashReplenishmentEntry()])}
      onDuplicateRow={page.duplicateEntry}
      onInsertRow={page.insertEntry}
      onMoveRow={page.moveEntry}
      onRemoveRow={page.removeEntry}
      onAutoColumnWidth={handleFitColumnWidth}
      onFitColumnWidth={handleFitColumnWidth}
      onMoveColumn={handleMoveColumn}
      onResetColumns={handleResetColumns}
      onToggleColumnVisibility={handleToggleColumnVisibility}
      onUpdateColumnHeader={handleUpdateColumnHeader}
      onUpdateColumnWidth={handleUpdateColumnWidth}
      summaryRowHeader="Totals"
      summaryCells={{
        amount: formatPettyCashReplenishmentAmount(page.totals.totalAmount),
        netAmount: formatPettyCashReplenishmentAmount(page.totals.netAmount),
        vatAmount: formatPettyCashReplenishmentAmount(page.totals.vatAmount),
        ewtAmount: formatPettyCashReplenishmentAmount(page.totals.ewtAmount),
        disburseAmount: formatPettyCashReplenishmentAmount(page.totals.disburseAmount),
      }}
    />
  );
}

function isLineColumnId(columnId: string): columnId is PettyCashReplenishmentEntryColumnId {
  return PettyCashReplenishmentEntryColumnOrder.includes(columnId as PettyCashReplenishmentEntryColumnId);
}
