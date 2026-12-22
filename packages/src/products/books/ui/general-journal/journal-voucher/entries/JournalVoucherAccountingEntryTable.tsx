"use client";

import { usePersistedColumnVisibility } from "@gr8books/frontend/shared/hooks/module/usePersistedColumnVisibility";
import { useMemo, useState } from "react";
import {
  JournalVoucherLineColumnIds,
  JournalVoucherLineDefaultVisibleColumnIds,
  JournalVoucherLineColumnLabels,
  JournalVoucherLineColumnWidths,
  JournalVoucherProtectedLineColumnIds,
  JournalVoucherDefaultStatus,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import {
  formatJournalVoucherAmount,
  isJournalVoucherGeneratedTaxLine,
} from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { useJournalVoucherLookups } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucher";
import type { useJournalVoucherFormPage } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherFormPage";
import { usePartiesStore } from "@gr8books/frontend/products/books/hooks/parties/useParties";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenter";
import type {
  JournalVoucherLine,
  JournalVoucherLineColumnId,
  JournalVoucherLineField,
  JournalVoucherLookupParty,
  JournalVoucherLookupTax,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ChartAccountDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/ChartAccountDropdown";
import {
  ModuleDataEntry,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { clampColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { formatMoneyNumberInput, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { isJournalVoucherCopiedAdvanceLine } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";

type JournalVoucherAccountingEntryTableProps = {
  canAddPartyName: boolean;
  onAddPartyName: (lineId: string) => void;
  onAddResponsibilityCenter?: (lineId: string) => void;
  page: ReturnType<typeof useJournalVoucherFormPage>;
  sectionNumber?: number;
};

export function JournalVoucherAccountingEntryTable({ canAddPartyName, onAddPartyName, onAddResponsibilityCenter, page, sectionNumber = 6 }: JournalVoucherAccountingEntryTableProps) {
  const [columnOrder, setColumnOrder] = useState<JournalVoucherLineColumnId[]>([...JournalVoucherLineColumnIds]);
  const [visibleColumnIds, setVisibleColumnIds, resetVisibleColumnIds] = usePersistedColumnVisibility<JournalVoucherLineColumnId>("journal-voucher:accounting", JournalVoucherLineDefaultVisibleColumnIds);
  const [columnLabels, setColumnLabels] = useState<Record<JournalVoucherLineColumnId, string>>({ ...JournalVoucherLineColumnLabels });
  const [columnWidths, setColumnWidths] = useState<Record<JournalVoucherLineColumnId, number>>({ ...JournalVoucherLineColumnWidths });
  const partiesRecords = usePartiesStore((state) => state.records);
  const responsibilityCenters = useResponsibilityCenterStore((state) => state.centers);
  const journalVoucherLookups = useJournalVoucherLookups();
  const partyRecords = useMemo(
    () => mergeJournalVoucherPartyRecords(journalVoucherLookups.data?.parties ?? [], partiesRecords),
    [journalVoucherLookups.data?.parties, partiesRecords],
  );
  const taxCodes = useMemo(() => journalVoucherLookups.data?.taxCodes ?? [], [journalVoucherLookups.data?.taxCodes]);
  const chartAccounts = useMemo(
    () =>
      (journalVoucherLookups.data?.accounts ?? []).map((account) => ({
        accountCategory: account.accountNature,
        accountName: account.accountTitle,
        accountNumber: account.accountCode,
        accountType: account.accountType,
        description: account.accountTitle,
        id: account.id,
        normalBalance: "Debit" as const,
        statementGroup: "",
        statementSection: account.accountNature,
        status: account.status === JournalVoucherDefaultStatus[0] ? ("Active" as const) : ("Inactive" as const),
      })),
    [journalVoucherLookups.data?.accounts],
  );
  const vatOptions = useMemo(() => createJournalVoucherVatOptions(taxCodes), [taxCodes]);
  const ewtOptions = useMemo(() => createJournalVoucherEwtOptions(taxCodes), [taxCodes]);
  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => createPartyOptions(partyRecords, page.values.lines),
    [page.values.lines, partyRecords],
  );
  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => createResponsibilityCenterOptions(responsibilityCenters, page.values.lines),
    [page.values.lines, responsibilityCenters],
  );
  const displayLines = useMemo(() => [...page.values.lines].sort((left, right) =>
    getJournalVoucherLineDisplayOrder(left, isJournalVoucherCopiedAdvanceLine(left, page.values.sourceDetails)) -
    getJournalVoucherLineDisplayOrder(right, isJournalVoucherCopiedAdvanceLine(right, page.values.sourceDetails)),
  ), [page.values.lines, page.values.sourceDetails]);
  const visibleColumnOrder = columnOrder.filter((columnId) => visibleColumnIds.includes(columnId));
  const columns: ModuleDataEntryColumn<JournalVoucherLine>[] = visibleColumnOrder.map((columnId) => ({
    header: columnLabels[columnId],
    id: columnId,
    isRemovable: !JournalVoucherProtectedLineColumnIds.has(columnId),
    renderCell: (line, _index, context) => columnId === "particulars" ? (
      <ModuleDataEntryRemarksCell
        inputId={context.fieldId}
        inputName={context.fieldName}
        isReadonly
        dialogTitle="Particulars"
        placeholder=""
        value={line.particulars}
        textareaId={`${context.fieldId}-dialog`}
        onChange={(value) => page.updateLine(line.id, "particulars", value)}
      />
    ) : renderLineCell(
        page,
        line,
        columnId,
        chartAccounts,
        partyRecords,
        partyOptions,
        responsibilityCenterOptions,
        vatOptions,
        ewtOptions,
        taxCodes,
        canAddPartyName,
        onAddPartyName,
        onAddResponsibilityCenter,
        true,
      ),
    width: columnWidths[columnId],
    widthClassName: "",
    widthMode: "fixed",
  }));
  const columnOptions: ModuleDataEntryColumnOption[] = columnOrder.map((columnId) => ({
    id: columnId,
    isHideable: !JournalVoucherProtectedLineColumnIds.has(columnId),
    isVisible: visibleColumnIds.includes(columnId),
    label: columnLabels[columnId],
    width: columnWidths[columnId],
    widthMode: "fixed",
  }));

  function updateColumnHeader(columnId: string, header: string) {
    if (!isJournalVoucherLineColumnId(columnId)) {
      return;
    }

    setColumnLabels((currentLabels) => ({
      ...currentLabels,
      [columnId]: header,
    }));
  }

  function updateColumnWidth(columnId: string, width: number) {
    if (!isJournalVoucherLineColumnId(columnId)) {
      return;
    }

    setColumnWidths((currentWidths) => ({
      ...currentWidths,
      [columnId]: clampColumnWidth(width),
    }));
  }

  function fitColumnWidth(columnId: string) {
    if (!isJournalVoucherLineColumnId(columnId)) {
      return;
    }

    updateColumnWidth(
      columnId,
      calculateLineColumnFitWidth({
        columnId,
        columnLabels,
        lines: page.values.lines,
      }),
    );
  }

  function moveColumn(fromColumnId: string, toColumnId: string) {
    if (!isJournalVoucherLineColumnId(fromColumnId) || !isJournalVoucherLineColumnId(toColumnId)) {
      return;
    }

    setColumnOrder((currentOrder) => {
      const fromIndex = currentOrder.indexOf(fromColumnId);
      const toIndex = currentOrder.indexOf(toColumnId);

      if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
        return currentOrder;
      }

      const nextOrder = [...currentOrder];
      const [movedColumn] = nextOrder.splice(fromIndex, 1);

      nextOrder.splice(toIndex, 0, movedColumn);
      return nextOrder;
    });
  }

  function resetColumns() {
    setColumnOrder([...JournalVoucherLineColumnIds]);
    resetVisibleColumnIds();
    setColumnLabels({ ...JournalVoucherLineColumnLabels });
    setColumnWidths({ ...JournalVoucherLineColumnWidths });
  }

  function toggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (!isJournalVoucherLineColumnId(columnId)) {
      return;
    }

    if (!isVisible && JournalVoucherProtectedLineColumnIds.has(columnId)) {
      return;
    }

    setVisibleColumnIds((currentVisibleIds) => {
      if (isVisible) {
        const nextVisibleIds = new Set([...currentVisibleIds, columnId]);

        return columnOrder.filter((currentColumnId) => nextVisibleIds.has(currentColumnId));
      }

      if (currentVisibleIds.length <= 1) {
        return currentVisibleIds;
      }

      return currentVisibleIds.filter((currentColumnId) => currentColumnId !== columnId);
    });
  }

  function clearCell(rowId: string, columnId: string) {
    if (!isJournalVoucherLineColumnId(columnId)) {
      return;
    }

    page.updateLine(rowId, columnId, columnId === "debit" || columnId === "credit" ? 0 : "");
  }

  return (
    <ModuleDataEntry
      rowNumberColumnWidth={64}
      autoGrow
      integratedHeader
      bordered
      collapsible
      collapseOnHeaderClick
      sectionNumber={sectionNumber}
      columns={columns}
      columnResetLabel="Default"
      columnOptions={columnOptions}
      addButtonLabel="Add Entry"
      emptyRowLabel="row"
      error={page.errors.lines ?? page.errors.balance}
      summaryEndContent={
        <span className={joinClasses("text-sm font-semibold", page.totals.isBalanced ? "text-emerald-700" : "text-coralpink")}>
          Variance: {formatJournalVoucherAmount(Math.abs(page.totals.variance))}
        </span>
      }
      summaryEndColumnId="credit"
      getCellValue={(line, columnId) => (isJournalVoucherLineColumnId(columnId) ? getLineExportCell(line, columnId) : "")}
      isDraggable={false}
      isReadonly
      hideAddButton
      isRowReadonly={isJournalVoucherGeneratedTaxLine}
      isRowNumberColumnFixed
      canConfigureColumnsWhenReadonly
      rows={displayLines}
      summaryCells={{
        credit: formatJournalVoucherAmount(page.totals.totalCredit),
        debit: formatJournalVoucherAmount(page.totals.totalDebit),
      }}
      summaryRowHeader="Totals"
      title="Accounting Entries"
      onAddRows={page.addLines}
      onAutoColumnWidth={fitColumnWidth}
      onClearCell={clearCell}
      onClearRows={page.clearLines}
      onDuplicateRow={page.duplicateLine}
      onFitColumnWidth={fitColumnWidth}
      onInsertRow={page.insertLine}
      onMoveColumn={moveColumn}
      onMoveRow={page.moveLine}
      onRemoveRow={page.removeLine}
      onResetColumns={resetColumns}
      onToggleColumnVisibility={toggleColumnVisibility}
      onUpdateColumnHeader={updateColumnHeader}
      onUpdateColumnWidth={updateColumnWidth}
    />
  );
}

function renderLineCell(
  page: ReturnType<typeof useJournalVoucherFormPage>,
  line: JournalVoucherLine,
  columnId: JournalVoucherLineColumnId | "partyCode" | "vatType" | "atcCode" | "responsibilityCenter",
  chartAccounts: ModuleChartAccount[],
  partyRecords: JournalVoucherLookupParty[],
  partyOptions: AppAdvancedDropdownOption[],
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  vatOptions: AppAdvancedDropdownOption[],
  ewtOptions: AppAdvancedDropdownOption[],
  taxCodes: JournalVoucherLookupTax[],
  canAddPartyName: boolean,
  onAddPartyName: (lineId: string) => void,
  onAddResponsibilityCenter?: (lineId: string) => void,
  forceReadonly?: boolean,
) {
  if (forceReadonly) {
    const value = line[columnId];
    const display = columnId === "debit" || columnId === "credit"
      ? Number.isFinite(Number(value)) && Number(value) !== 0 ? formatJournalVoucherAmount(Number(value)) : ""
      : columnId === "vatType" ? vatOptions.find((option) => option.value === value)?.name ?? String(value ?? "")
        : columnId === "atcCode" ? ewtOptions.find((option) => option.value === value)?.name ?? String(value ?? "")
          : String(value ?? "");
    return <ModuleDataEntryReadonlyCell align={columnId === "debit" || columnId === "credit" ? "right" : "left"} value={display} />;
  }

  const lineErrors = page.errors.lineErrors?.[line.id] ?? {};
  const isReadonly = page.isReadonly;
  const isGeneratedTaxLine = isJournalVoucherGeneratedTaxLine(line);
  const isCellReadonly = isReadonly || isGeneratedTaxLine;

  switch (columnId) {
    case "accountCode":
      return <LineInput error={lineErrors.accountCode} value={line.accountCode} onChange={() => undefined} readOnly />;
    case "accountTitle":
      return (
        <ChartAccountDropdown
          accounts={chartAccounts}
          value={line.accountTitle}
          valueField="accountName"
          readOnly={isCellReadonly}
          isClearable
          className={accountingDropdownClassName(lineErrors.accountTitle)}
          ariaInvalid={Boolean(lineErrors.accountTitle)}
          placeholder="Select account title"
          searchPlaceholder="Search account title"
          onChange={() => undefined}
          onSelectAccount={(account) => {
            page.updateLine(line.id, "accountCode", account?.accountNumber ?? "");
            page.updateLine(line.id, "accountTitle", account?.accountName ?? "");
          }}
        />
      );
    case "partyCode":
      return <LineInput value={line.partyCode} onChange={() => undefined} readOnly />;
    case "partyName":
      return (
        <AppAdvancedDropdown
          addAction={
            !isCellReadonly && canAddPartyName
              ? {
                  label: "Add Party Name",
                  onClick: () => onAddPartyName(line.id),
                }
              : undefined
          }
          value={line.partyCode || getJournalVoucherPartyFallbackValue(line.partyName ?? "")}
          readOnly={isCellReadonly}
          options={partyOptions}
          placeholder="Select Party Name"
          searchPlaceholder="Search Party Name"
          className={accountingDropdownClassName()}
          onChange={(value) => {
            const selectedValue = String(value);
            const party = partyOptions.find((option) => option.value === selectedValue);
            const partyRecord = findPartyRecordByCode(partyRecords, selectedValue);
            const isFallbackValue = selectedValue.startsWith(JournalVoucherPartyFallbackValuePrefix);

            page.updateLine(line.id, "partyCode", isFallbackValue ? "" : selectedValue);
            page.updateLine(line.id, "partyName", party?.name ?? "");
            applyJournalVoucherLinePartyTaxDefaults(page, line.id, partyRecord, taxCodes);
          }}
        />
      );
    case "responsibilityCenter":
      return (
        <AppAdvancedDropdown
          addAction={!isCellReadonly && onAddResponsibilityCenter ? { label: "Add Responsibility Center", onClick: () => onAddResponsibilityCenter(line.id) } : undefined}
          value={line.responsibilityCenter}
          readOnly={isCellReadonly}
          options={responsibilityCenterOptions}
          placeholder="Select responsibility center"
          searchPlaceholder="Search responsibility center"
          className={accountingDropdownClassName()}
          onChange={(value) => page.updateLine(line.id, "responsibilityCenter", String(value))}
        />
      );
    case "debit":
    case "credit":
      return (
        <LineAmountInput
          disabled={isCellReadonly}
          error={lineErrors[columnId]}
          value={line[columnId]}
          onChange={(value) => page.updateLine(line.id, columnId, value)}
        />
      );
    case "vatType":
      if (line.vatType && !vatOptions.some((option) => option.value === line.vatType)) {
        return (
          <LineInput disabled={isCellReadonly} value={line.vatType} onChange={(value) => page.updateLine(line.id, "vatType", value)} />
        );
      }

      return (
        <AppAdvancedDropdown
          value={line.vatType}
          readOnly={isCellReadonly}
          isClearable
          options={vatOptions}
          placeholder="Select VAT"
          searchPlaceholder="Search VAT code, rate, or description"
          className={accountingDropdownClassName()}
          onChange={(value) => page.updateLine(line.id, "vatType", String(value))}
        />
      );
    case "atcCode":
      if (line.atcCode && !ewtOptions.some((option) => option.value === line.atcCode)) {
        return (
          <LineInput
            disabled={isCellReadonly}
            error={lineErrors.atcCode}
            value={line.atcCode}
            onChange={(value) => page.updateLine(line.id, "atcCode", value)}
          />
        );
      }

      return (
        <AppAdvancedDropdown
          value={line.atcCode}
          readOnly={isCellReadonly}
          isClearable
          options={ewtOptions}
          placeholder="Select ATC"
          searchPlaceholder="Search ATC code, rate, or description"
          className={accountingDropdownClassName(lineErrors.atcCode)}
          ariaInvalid={Boolean(lineErrors.atcCode)}
          onChange={(value) => page.updateLine(line.id, "atcCode", String(value))}
        />
      );
    default:
      return (
        <LineInput
          disabled={isCellReadonly}
          error={lineErrors[columnId as keyof typeof lineErrors]}
          value={String(line[columnId] ?? "")}
          onChange={(value) => page.updateLine(line.id, columnId as JournalVoucherLineField, value)}
        />
      );
  }
}

function LineInput({
  disabled = false,
  error,
  onChange,
  readOnly = false,
  value,
}: {
  disabled?: boolean;
  error?: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  value: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
      readOnly={readOnly}
      title={error}
      className={accountingCellControlClassName(error ? "ring-2 ring-inset ring-red-500/45" : "")}
    />
  );
}

function LineAmountInput({
  disabled,
  error,
  onChange,
  value,
}: {
  disabled: boolean;
  error?: string;
  onChange: (value: number) => void;
  value: number;
}) {
  const [draftValue, setDraftValue] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const displayValue = isEditing ? draftValue : Number.isFinite(value) && value !== 0 ? formatMoneyNumberInput(value.toFixed(2)) : "";

  function handleValueChange(nextValue: string) {
    setDraftValue(nextValue);
    onChange(parseMoneyNumberInput(nextValue));
  }

  return (
    <MoneyNumberField
      value={displayValue}
      onValueChange={handleValueChange}
      onFocus={() => {
        setDraftValue(displayValue);
        setIsEditing(true);
      }}
      onBlur={() => {
        setDraftValue("");
        setIsEditing(false);
      }}
      disabled={disabled}
      title={error}
      className={accountingCellControlClassName(joinClasses("text-right tabular-nums", error ? "ring-2 ring-inset ring-red-500/45" : ""))}
    />
  );
}

const AccountingDropdownBaseClassName =
  "[&_.app-advanced-dropdown-control]:h-10 [&_.app-advanced-dropdown-control]:rounded-none [&_.app-advanced-dropdown-control]:border-0 [&_.app-advanced-dropdown-control]:bg-transparent [&_.app-advanced-dropdown-control]:px-3 [&_.app-advanced-dropdown-control]:shadow-none [&_.app-advanced-dropdown-control]:focus:ring-2 [&_.app-advanced-dropdown-control]:focus:ring-inset [&_.app-advanced-dropdown-control]:focus:ring-skyblue/35";

function accountingDropdownClassName(error?: string) {
  return joinClasses(
    AccountingDropdownBaseClassName,
    error &&
      "[&_.app-advanced-dropdown-control]:ring-2 [&_.app-advanced-dropdown-control]:ring-inset [&_.app-advanced-dropdown-control]:ring-red-500/45",
  );
}

const JournalVoucherPartyFallbackValuePrefix = "journal-voucher-party:";

function getJournalVoucherPartyFallbackValue(partyName: string) {
  const normalizedPartyName = partyName.trim().toLowerCase();

  return normalizedPartyName ? `${JournalVoucherPartyFallbackValuePrefix}${normalizedPartyName}` : "";
}

export function applyJournalVoucherLinePartyTaxDefaults(
  page: ReturnType<typeof useJournalVoucherFormPage>,
  lineId: string,
  party: JournalVoucherPartyTaxDefaults | undefined,
  taxCodes: JournalVoucherLookupTax[],
) {
  if (!party) {
    return;
  }

  const vatSourceKey = getPartyVatDefaultSourceKey(party);
  const ewtSourceKey = getPartyEwtDefaultSourceKey(party);
  const vatCode = getTaxCodeBySourceKey(taxCodes, vatSourceKey, ["INPUT VAT", "OUTPUT VAT"]);
  const ewtCode = getTaxCodeBySourceKey(taxCodes, ewtSourceKey, ["EWT", "CWT"]);

  if (!vatSourceKey || vatCode) {
    page.updateLine(lineId, "vatType", vatCode);
  }

  if (!ewtSourceKey || ewtCode) {
    page.updateLine(lineId, "atcCode", ewtCode);
  }
}

function createJournalVoucherVatOptions(taxCodes: JournalVoucherLookupTax[]): AppAdvancedDropdownOption[] {
  return createJournalVoucherTaxOptions(
    taxCodes,
    (taxCode) =>
      isJournalVoucherTaxMatch(taxCode, [
        { transactionType: "Purchases", taxType: "INPUT VAT" },
        { transactionType: "Sales", taxType: "OUTPUT VAT" },
      ]),
    {
      getName: getJournalVoucherTaxOptionName,
    },
  );
}

function createJournalVoucherEwtOptions(taxCodes: JournalVoucherLookupTax[]): AppAdvancedDropdownOption[] {
  return createJournalVoucherTaxOptions(
    taxCodes,
    (taxCode) =>
      isJournalVoucherTaxMatch(taxCode, [
        { transactionType: "Purchases", taxType: "EWT" },
        { transactionType: "Sales", taxType: "CWT" },
        { transactionType: "Purchases", taxType: "FWT" },
        { transactionType: "Sales", taxType: "FWT" },
      ]),
    {
      getDescription: getJournalVoucherEwtOptionDescription,
      getName: getJournalVoucherEwtOptionName,
    },
  );
}

function createJournalVoucherTaxOptions(
  taxCodes: JournalVoucherLookupTax[],
  predicate: (taxCode: JournalVoucherLookupTax) => boolean,
  formatters: {
    getDescription?: (taxCode: JournalVoucherLookupTax, category: string) => string;
    getName: (taxCode: JournalVoucherLookupTax) => string;
  },
): AppAdvancedDropdownOption[] {
  const optionsByTaxCode = new Map<string, AppAdvancedDropdownOption>();

  taxCodes
    .filter((taxCode) => taxCode.status?.trim().toUpperCase() !== "INACTIVE" && predicate(taxCode))
    .forEach((taxCode) => {
      const taxValue = getJournalVoucherTaxOptionValue(taxCode);

      if (!taxValue) {
        return;
      }

      const category = `${taxCode.transactionType} / ${taxCode.taxType}`;
      const description = formatters.getDescription?.(taxCode, category) ?? category;
      const rate = formatTaxRate(taxCode.taxRate);
      const currentOption = optionsByTaxCode.get(taxValue);

      if (currentOption) {
        optionsByTaxCode.set(taxValue, {
          ...currentOption,
          description: [currentOption.description, description].filter(Boolean).join("; "),
        });
        return;
      }

      optionsByTaxCode.set(taxValue, {
        description,
        label: rate,
        name: formatters.getName(taxCode),
        selectedDetails: [taxCode.taxCode, rate, category].filter(Boolean).join(" | "),
        value: taxValue,
      });
    });

  return Array.from(optionsByTaxCode.values());
}

function getJournalVoucherTaxOptionName(taxCode: JournalVoucherLookupTax) {
  const description = taxCode.taxDescription.trim();
  const name = stripJournalVoucherTaxCodePrefix(description)
    .replace(/\s*\(?\d+(?:\.\d+)?%\)?\s*$/u, "")
    .trim();

  return name || taxCode.taxAlias?.trim() || taxCode.natureOfIncome?.trim() || taxCode.taxCode.trim();
}

function getJournalVoucherEwtOptionName(taxCode: JournalVoucherLookupTax) {
  return taxCode.officialAtcCode?.trim() || taxCode.taxCode.trim() || getJournalVoucherTaxOptionName(taxCode);
}

function getJournalVoucherEwtOptionDescription(taxCode: JournalVoucherLookupTax, category: string) {
  return [getJournalVoucherTaxOptionName(taxCode), category].filter(Boolean).join(" | ");
}

function getJournalVoucherTaxOptionValue(taxCode: JournalVoucherLookupTax) {
  return taxCode.sourceKey.trim() || taxCode.id.trim() || taxCode.taxCode.trim();
}

function stripJournalVoucherTaxCodePrefix(value: string) {
  return value.replace(/^[A-Z]{1,4}\s*\d{0,5}(?:\.\d+)?\s*\|\s*/iu, "").trim();
}

function isJournalVoucherTaxMatch(taxCode: JournalVoucherLookupTax, filters: Array<{ transactionType: string; taxType: string }>) {
  return filters.some((filter) => taxCode.transactionType === filter.transactionType && taxCode.taxType === filter.taxType);
}

function getTaxCodeBySourceKey(taxCodes: JournalVoucherLookupTax[], sourceKey: string, taxTypes: string[]) {
  const normalizedSourceKey = sourceKey.trim();

  if (!normalizedSourceKey) {
    return "";
  }

  const taxCode = taxCodes.find((row) => row.sourceKey === normalizedSourceKey && taxTypes.includes(row.taxType));

  return taxCode ? getJournalVoucherTaxOptionValue(taxCode) : "";
}

function getPartyVatDefaultSourceKey(party: JournalVoucherPartyTaxDefaults) {
  if (hasPartyType(party, "VENDOR") && party.defaultPurchaseInputVatTaxSourceKey) {
    return party.defaultPurchaseInputVatTaxSourceKey;
  }

  if (hasPartyType(party, "CUSTOMER") && party.defaultSalesOutputVatTaxSourceKey) {
    return party.defaultSalesOutputVatTaxSourceKey;
  }

  return party.defaultPurchaseInputVatTaxSourceKey ?? party.defaultSalesOutputVatTaxSourceKey ?? "";
}

function getPartyEwtDefaultSourceKey(party: JournalVoucherPartyTaxDefaults) {
  if (hasPartyType(party, "VENDOR") && party.defaultPurchaseEwtTaxSourceKey) {
    return party.defaultPurchaseEwtTaxSourceKey;
  }

  if (hasPartyType(party, "CUSTOMER") && party.defaultSalesCwtTaxSourceKey) {
    return party.defaultSalesCwtTaxSourceKey;
  }

  return party.defaultPurchaseEwtTaxSourceKey ?? party.defaultSalesCwtTaxSourceKey ?? "";
}

function hasPartyType(party: Pick<JournalVoucherLookupParty, "partyTypes">, partyType: string) {
  return party.partyTypes.some((currentType) => currentType.trim().toUpperCase() === partyType);
}

function formatTaxRate(value: string | number | null | undefined) {
  const numericValue = Number(value ?? 0);

  return Number.isFinite(numericValue) ? `${numericValue}%` : "";
}

function findPartyRecordByCode(partyRecords: JournalVoucherLookupParty[], partyCode: string) {
  const normalizedPartyCode = partyCode.trim().toLowerCase();

  return partyRecords.find((party) => party.partyCodeNo.trim().toLowerCase() === normalizedPartyCode);
}

function mergeJournalVoucherPartyRecords(lookupParties: JournalVoucherLookupParty[], partiesRecords: PartyInformationRecord[]) {
  const partiesByCode = new Map<string, JournalVoucherLookupParty>();

  lookupParties.forEach((party) => {
    partiesByCode.set(party.partyCodeNo.trim().toLowerCase(), party);
  });

  partiesRecords.forEach((party) => {
    partiesByCode.set(party.partyCodeNo.trim().toLowerCase(), mapPartiesRecordToJournalVoucherParty(party));
  });

  return Array.from(partiesByCode.values());
}

function mapPartiesRecordToJournalVoucherParty(party: PartyInformationRecord): JournalVoucherLookupParty {
  return {
    defaultPurchaseEwtTaxSourceKey: party.defaultPurchaseEwtTaxSourceKey,
    defaultPurchaseInputVatTaxSourceKey: party.defaultPurchaseInputVatTaxSourceKey,
    defaultSalesCwtTaxSourceKey: party.defaultSalesCwtTaxSourceKey,
    defaultSalesOutputVatTaxSourceKey: party.defaultSalesOutputVatTaxSourceKey,
    id: party.id,
    name: getPartyDisplayName(party),
    partyCodeNo: party.partyCodeNo,
    partyTypes: party.partyTypes,
    status: party.status,
  };
}

type JournalVoucherPartyTaxDefaults = Pick<
  JournalVoucherLookupParty,
  | "defaultPurchaseEwtTaxSourceKey"
  | "defaultPurchaseInputVatTaxSourceKey"
  | "defaultSalesCwtTaxSourceKey"
  | "defaultSalesOutputVatTaxSourceKey"
  | "partyTypes"
>;

function createPartyOptions(partyRecords: JournalVoucherLookupParty[], lines: JournalVoucherLine[]): AppAdvancedDropdownOption[] {
  const options = partyRecords.map((party) => ({
    description: party.partyTypes.join(", "),
    label: party.partyCodeNo,
    name: party.name,
    value: party.partyCodeNo,
  }));
  const optionNames = new Set(options.map((option) => option.name.toLowerCase()));
  const optionValues = new Set(options.map((option) => option.value));
  const customOptions: AppAdvancedDropdownOption[] = [];

  lines.forEach((line) => {
    const partyName = line.partyName.trim();
    const value = getJournalVoucherPartyFallbackValue(partyName);

    if (!partyName || optionNames.has(partyName.toLowerCase()) || optionValues.has(value)) {
      return;
    }

    optionValues.add(value);
    customOptions.push({
      description: "Copied entry party",
      label: line.partyCode,
      name: partyName,
      value,
    });
  });

  return [...options, ...customOptions];
}

function createResponsibilityCenterOptions(
  responsibilityCenters: ResponsibilityCenter[],
  lines: JournalVoucherLine[],
): AppAdvancedDropdownOption[] {
  const options = responsibilityCenters
    .filter((center) => center.status === "Active")
    .map((center) => ({
      description: `${center.category} / ${center.financialType}`,
      label: center.code,
      name: center.name,
      value: center.name,
    }));
  const optionValues = new Set(options.map((option) => option.value));
  const customOptions: AppAdvancedDropdownOption[] = [];

  lines.forEach((line) => {
    const responsibilityCenter = line.responsibilityCenter.trim();

    if (!responsibilityCenter || optionValues.has(responsibilityCenter)) {
      return;
    }

    optionValues.add(responsibilityCenter);
    customOptions.push({
      description: "Copied responsibility center",
      label: responsibilityCenter,
      name: responsibilityCenter,
      value: responsibilityCenter,
    });
  });

  return [...options, ...customOptions];
}

function accountingCellControlClassName(extraClassName?: string) {
  return joinClasses(
    "h-10 w-full rounded-none border-0 bg-transparent px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:bg-skyblue/10 focus:ring-2 focus:ring-inset focus:ring-skyblue/35 disabled:cursor-not-allowed disabled:bg-offwhite/45 disabled:text-darknavy/35",
    extraClassName,
  );
}

function isJournalVoucherLineColumnId(columnId: string): columnId is JournalVoucherLineColumnId {
  return JournalVoucherLineColumnIds.includes(columnId as JournalVoucherLineColumnId);
}

function getLineExportCell(line: JournalVoucherLine, columnId: JournalVoucherLineColumnId) {
  switch (columnId) {
    case "debit":
    case "credit":
      return Number.isFinite(line[columnId]) && line[columnId] !== 0 ? line[columnId].toFixed(2) : "";
    default:
      return String(line[columnId] ?? "");
  }
}

function getJournalVoucherLineDisplayOrder(line: JournalVoucherLine, isCopiedAdvance: boolean) {
  if (isCopiedAdvance) return 3;
  if (Number.isFinite(Number(line.debit)) && Number(line.debit) !== 0) return 0;
  if (Number.isFinite(Number(line.credit)) && Number(line.credit) !== 0) return 1;
  return 2;
}

function calculateLineColumnFitWidth({
  columnId,
  columnLabels,
  lines,
}: {
  columnId: JournalVoucherLineColumnId;
  columnLabels: Record<JournalVoucherLineColumnId, string>;
  lines: JournalVoucherLine[];
}) {
  const headerWidth = estimateTextWidth(columnLabels[columnId], 76);
  const contentWidth = lines.reduce(
    (currentWidth, line) => Math.max(currentWidth, estimateTextWidth(String(getLineExportCell(line, columnId)), 24)),
    50,
  );

  return Math.max(headerWidth, contentWidth);
}

function estimateTextWidth(value: string, padding: number) {
  return clampColumnWidth(value.trim().length * 7.5 + padding);
}
