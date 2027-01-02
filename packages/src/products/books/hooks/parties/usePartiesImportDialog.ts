"use client";

import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/useTermDropdownOptions";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenterLookup";
import { usePaymentTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-methods/usePaymentTypeLookup";
import { useBankAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccountLookup";


import { useQuery } from "@tanstack/react-query";
import { useAddressOptions } from "@gr8books/frontend/shared/hooks/address/useAddressOptions";
import { AddressReferenceQueryKeys, GetAddressCitiesMunicipalities } from "@gr8books/frontend/shared/services/address/AddressReferenceApi";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import {
  PartyImportBatchSize,
  PartyImportBasicFieldOrder,
  PartyImportColumnHeaders,
  PartyImportDefaultColumnWidths,
  PartyImportFieldOrder,
  PartyImportPreviewPageSize,
  PartyImportSelectionColumnWidth,
} from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import {
  applyPartyDefaultAccountingAccounts,
  createBlankPartyImportRow,
  createExistingPartyIdentityMap,
  createPartyImportRecord,
  findPartyImportAccountOption,
  formatPartyImportAccountOption,
  getNextPartyImportRowNumber,
  getPartyImportAccountFields,
  getPartyImportErrorPages,
  normalizeImportedPartyCellValue,
  normalizePartyEntityTypeForClassification,
  normalizePartyIdentity,
  parsePartyImportTabularRows,
  parsePartyImportText,
  partyImportRowHasErrors,
  readPartyImportFileText,
  removeDuplicatePartyImportRows,
  renumberPartyImportRows,
  validatePartyImportFileSize,
  validatePartyImportRows,
  waitForNextPartyImportBatch,
} from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { getPartyImportEntityDefault } from "@gr8books/frontend/products/books/data/parties/PartyImportEntityDefault";
import type {
  PartyAccountingAccountField,
  PartyAccountingAccountOption,
  PartyAccountingAccountOptions,
  PartyAccountingAccountIds,
  PartyAddress,
  PartyImportColumnId,
  PartyImportColumnWidths,
  PartyImportMode,
  PartyImportPreviewRow,
  PartyImportProgress,
  PartyInformationRecord,
  PartiesImportDialogProps,
} from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import { reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { usePartiesAccountOptions } from "@gr8books/frontend/products/books/hooks/parties/usePartiesAccountOptions";
import { todayDateValue } from "@gr8books/frontend/shared/utils/date.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";

export function usePartiesImportDialog({
  existingParties,
  initialRows,
  allowBlankAddress,
  deferEmployeePayable,
  onClose,
  onImportParties,
}: Pick<PartiesImportDialogProps, "existingParties" | "initialRows" | "allowBlankAddress" | "deferEmployeePayable" | "onClose" | "onImportParties">) {
  const [fieldMode, setFieldMode] = useState<"basic" | "details">(initialRows ? "details" : "basic");
  const [columnOrder, setColumnOrder] = useState<PartyImportColumnId[]>([
    "partyCodeNo",
    "partyName",
    ...PartyImportFieldOrder.filter((field) => field !== "partyCodeNo" && field !== "partyName"),
  ]);
  const [visibleColumnIds, setVisibleColumnIds] = useState<PartyImportColumnId[]>(initialRows ? PartyImportFieldOrder : PartyImportBasicFieldOrder);
  const fieldOrder = columnOrder.filter((field) => visibleColumnIds.includes(field));
  const columnOptions = columnOrder.map((id) => ({
    id,
    label: PartyImportColumnHeaders.find((column) => column.id === id)?.label ?? id,
    isHideable: id !== "partyCodeNo" && id !== "partyName",
    isVisible: visibleColumnIds.includes(id),
  }));
  const partyAccountOptions = usePartiesAccountOptions();
  const taxCodesQuery = useAlphanumericTaxCodes();
  const terms = useTermDropdownOptions();
  const centers = useResponsibilityCenterLookup({ status: "ACTIVE" });
  const paymentTypes = usePaymentTypeLookup();
  const banks = useBankAccountLookup();
  const addressOptions = useAddressOptions({ barangayCode: "", cityMunicipalityCode: "", provinceCode: "", regionCode: "" });
  const cities = useQuery({ queryKey: AddressReferenceQueryKeys.citiesMunicipalities(""), queryFn: () => GetAddressCitiesMunicipalities({}), enabled: fieldMode === "details" });
  const provinceNames = addressOptions.provinceOptions.map((option) => option.name);
  const cityNames = (cities.data ?? []).map((option) => option.name);
  const audit = useModuleImportAudit("party-management");
  const [importError, setImportError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [previewRows, setPreviewRows] = useState<PartyImportPreviewRow[]>(() =>
    initialRows ? renumberPartyImportRows(parsePartyImportText(initialRows.map((row) => row.join("\t")).join("\n"))) : [],
  );
  const [previewPage, setPreviewPage] = useState(1);
  const [progress, setProgress] = useState<PartyImportProgress | null>(null);
  const [pristineManualRowIds, setPristineManualRowIds] = useState<Set<string>>(() => new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<PartyImportMode>("all-rows");
  const [columnWidths, setColumnWidths] = useState<PartyImportColumnWidths>(PartyImportDefaultColumnWidths);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(() => new Set());
  const [showInvalidOnly, setShowInvalidOnly] = useState(false);
  const existingPartyIdentities = useMemo(() => createExistingPartyIdentityMap(existingParties), [existingParties]);
  const { accountOptions, defaultAccounts } = partyAccountOptions;
  const validatedRows = useMemo(
    () =>
      validatePartyImportRows(
        previewRows.map((row) => prefillPartyImportDefaultAccounts(row, accountOptions, defaultAccounts)),
        existingPartyIdentities,
        {
          accountOptions,
          atcOptions: taxCodesQuery.data,
          allowBlankAddress,
          defaultEmployeePayableAccount: defaultAccounts.employeePayableAccount,
          deferEmployeePayable,
          fieldMode,
        },
      ),
    [accountOptions, allowBlankAddress, defaultAccounts, deferEmployeePayable, existingPartyIdentities, fieldMode, previewRows, taxCodesQuery.data],
  );
  const displayedRows = useMemo(
    () =>
      validatedRows.map((row) => (pristineManualRowIds.has(row.id) ? { ...row, cellErrors: {}, cellWarnings: {}, rowErrors: [] } : row)),
    [pristineManualRowIds, validatedRows],
  );
  const invalidRows = displayedRows.filter((row) => partyImportRowHasErrors(row));
  const actualInvalidRows = validatedRows.filter((row) => partyImportRowHasErrors(row));
  const validRows = validatedRows.filter((row) => !partyImportRowHasErrors(row));
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const importableRows = importMode === "selected-valid" ? validSelectedRows : importMode === "all-valid" ? validRows : validatedRows;
  const canImport = importableRows.length > 0 && !progress;
  const canImportAllRows = validatedRows.length > 0 && !progress;
  const canImportAllValid = validRows.length > 0 && !progress;
  const canImportSelectedValid = validSelectedRows.length > 0 && !progress;
  const isInvalidFilterOn = showInvalidOnly && invalidRows.length > 0;
  const pagedRows = isInvalidFilterOn ? invalidRows : displayedRows;
  const errorPages = getPartyImportErrorPages(pagedRows, PartyImportPreviewPageSize);
  const totalPages = Math.max(1, Math.ceil(pagedRows.length / PartyImportPreviewPageSize));
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = pagedRows.slice((safePreviewPage - 1) * PartyImportPreviewPageSize, safePreviewPage * PartyImportPreviewPageSize);
  const importTableWidth = PartyImportSelectionColumnWidth + fieldOrder.reduce((total, field) => total + columnWidths[field], 0);

  function toggleColumnVisibility(id: string, isVisible: boolean) {
    if (progress || isParsing || id === "partyCodeNo" || id === "partyName" || !PartyImportFieldOrder.some((field) => field === id)) return;
    setVisibleColumnIds((current) =>
      isVisible ? columnOrder.filter((field) => field === id || current.includes(field)) : current.filter((field) => field !== id),
    );
  }
  function moveColumn(fromId: string, toId: string) {
    if (progress || isParsing || fromId === toId || fromId === "partyCodeNo" || toId === "partyCodeNo" || fromId === "partyName" || toId === "partyName") return;
    setColumnOrder((current) => {
      const source = current.find((id) => id === fromId);
      const target = current.find((id) => id === toId);
      if (!source || !target) return current;
      const next = current.filter((id) => id !== source);
      next.splice(next.indexOf(target), 0, source);
      return next;
    });
  }
  function resetColumns() {
    if (progress || isParsing) return;
    setColumnOrder(["partyCodeNo", "partyName", ...PartyImportFieldOrder.filter((field) => field !== "partyCodeNo" && field !== "partyName")]);
    setVisibleColumnIds(fieldMode === "basic" ? PartyImportBasicFieldOrder : PartyImportFieldOrder);
  }

  function setImportFieldMode(mode: "basic" | "details") {
    if (progress || isParsing) return;
    setFieldMode(mode);
    setVisibleColumnIds(mode === "basic" ? PartyImportBasicFieldOrder : PartyImportFieldOrder);
  }

  function updateColumnWidth(field: PartyImportColumnId, width: number) {
    setColumnWidths((current) => ({ ...current, [field]: width }));
  }

  function resetImportState() {
    if (progress) {
      return;
    }

    setImportError(null);
    setPreviewRows([]);
    setPreviewPage(1);
    setPristineManualRowIds(new Set());
    setSelectedRowIds(new Set());
    setImportMode("all-rows");
    setShowInvalidOnly(false);
    setIsSelectionMenuOpen(false);
    setIsImportMenuOpen(false);
  }

  function previewImportText(text: string, append = false) {
    try {
      let skippedCount = 0;
      let nextRowCount = 0;

      if (append) {
        const parsedRows = parsePartyImportText(text, getNextPartyImportRowNumber(previewRows), fieldOrder);
        const filteredRows = removeDuplicatePartyImportRows(parsedRows, previewRows);
        const uniqueRows = filteredRows.rows;
        const nextRows = renumberPartyImportRows([...previewRows, ...uniqueRows]);

        skippedCount = filteredRows.skippedCount;
        nextRowCount = nextRows.length;
        setPreviewRows(nextRows);
        setPristineManualRowIds((current) => {
          const next = new Set(current);

          uniqueRows.forEach((row) => next.delete(row.id));

          return next;
        });
        setSelectedRowIds(new Set());
        setPreviewPage(Math.max(1, Math.ceil(nextRows.length / PartyImportPreviewPageSize)));
      } else {
        const parsedRows = parsePartyImportText(text, 1, fieldOrder);
        const filteredRows = removeDuplicatePartyImportRows(parsedRows, []);
        const uniqueRows = filteredRows.rows;
        const nextRows = renumberPartyImportRows(uniqueRows);

        skippedCount = filteredRows.skippedCount;
        nextRowCount = nextRows.length;
        setPreviewRows(nextRows);
        setPristineManualRowIds(new Set());
        setPreviewPage(1);
        setSelectedRowIds(new Set());
      }

      setImportError(
        skippedCount > 0 && nextRowCount > 0 ? `${skippedCount} duplicate ${skippedCount === 1 ? "row was" : "rows were"} skipped.` : null,
      );
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported parties."));
    }
  }

  function addBlankRow() {
    const blankRow = createBlankPartyImportRow(getNextPartyImportRowNumber(previewRows));

    setPreviewRows([...previewRows, blankRow]);
    setPristineManualRowIds((current) => new Set(current).add(blankRow.id));
    setSelectedRowIds(new Set());
    setImportError(null);
  }

  function removeSelectedRows() {
    if (selectedRowIds.size === 0 || progress) {
      return;
    }

    const nextRows = renumberPartyImportRows(previewRows.filter((row) => !selectedRowIds.has(row.id)));

    setImportError(null);
    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => {
      const next = new Set(current);

      selectedRowIds.forEach((rowId) => next.delete(rowId));

      return next;
    });
    setSelectedRowIds(new Set());
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(nextRows.length / PartyImportPreviewPageSize))));
  }

  function movePreviewRow(sourceRowId: string, targetRowId: string, position: "before" | "after") {
    setPreviewRows((rows) => renumberPartyImportRows(reorderModuleImportRows(rows, sourceRowId, targetRowId, position)));
  }

  function toggleRowSelection(rowId: string, isSelected: boolean) {
    setSelectedRowIds((current) => {
      const nextSelected = new Set(current);

      if (isSelected) {
        nextSelected.add(rowId);
      } else {
        nextSelected.delete(rowId);
      }

      return nextSelected;
    });
  }

  function selectRows(scope: "page" | "all") {
    const rowIds = (scope === "all" ? validatedRows : visibleRows).map((row) => row.id);

    setSelectedRowIds((current) => {
      const nextSelected = new Set(current);

      rowIds.forEach((rowId) => nextSelected.add(rowId));

      return nextSelected;
    });
    setIsSelectionMenuOpen(false);
  }

  function clearRowSelection() {
    setSelectedRowIds(new Set());
    setIsSelectionMenuOpen(false);
  }

  function updatePreviewCell(rowId: string, field: PartyImportColumnId, value: string) {
    setPristineManualRowIds((current) => {
      if (!current.has(rowId)) {
        return current;
      }

      const next = new Set(current);

      next.delete(rowId);
      return next;
    });

    if (field === "partyCodeNo") {
      const normalizedCode = normalizePartyIdentity(value);
      const hasDuplicateCode =
        Boolean(normalizedCode) &&
        previewRows.some((row) => row.id !== rowId && normalizePartyIdentity(row.party.partyCodeNo) === normalizedCode);

      if (hasDuplicateCode) {
        setImportError("Duplicate party codes are not accepted.");
        return;
      }
    }

    setPreviewRows((rows) =>
      rows.map((row) => (row.id === rowId ? updatePartyImportRowCell(row, field, value) : row)),
    );
    setImportError(null);
  }

  async function handleFileUpload(file: File | undefined, originalFileName?: string) {
    if (!file || progress) {
      return;
    }

    const sizeError = validatePartyImportFileSize(file);

    if (sizeError) {
      setImportError(sizeError);
      return;
    }

    setIsParsing(true);

    try {
      const text = await readPartyImportFileText(file);

      previewImportText(text, true);
      audit.setFileName(originalFileName ?? file.name);
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported parties."));
    } finally {
      setIsParsing(false);
    }
  }

  function pasteIntoPreviewCell(rowId: string, field: PartyImportColumnId, text: string) {
    pasteIntoPreviewCells(rowId, field, text);
  }

  function pasteIntoPreviewColumn(field: PartyImportColumnId, text: string) {
    pasteIntoPreviewCells(null, field, text);
  }

  function pasteIntoPreviewCells(rowId: string | null, field: PartyImportColumnId, text: string) {
    if (progress || !text.trim()) {
      return;
    }

    const normalizedText = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const pastedRows = normalizedText.includes("\n") && !normalizedText.includes("\t")
      ? normalizedText.split("\n").map((value) => [value.trim()])
      : rowId === null && !normalizedText.includes("\t")
        ? [[normalizedText.trim()]]
        : parsePartyImportTabularRows(text);
    if (normalizedText.endsWith("\n") && pastedRows.length > 1 && pastedRows[pastedRows.length - 1]?.every((cell) => cell === "")) {
      pastedRows.pop();
    }

    if (pastedRows.length === 0) {
      return;
    }

    setPristineManualRowIds((current) => {
      const startIndex = rowId === null ? 0 : previewRows.findIndex((row) => row.id === rowId);
      if (startIndex < 0) return current;
      const next = new Set(current);
      previewRows.slice(startIndex, startIndex + pastedRows.length).forEach((row) => next.delete(row.id));
      return next;
    });

    const startColumnIndex = fieldOrder.indexOf(field);
    const isSingleCellPaste = pastedRows.length === 1 && pastedRows[0]?.length === 1;

    if (isSingleCellPaste && rowId) {
      updatePreviewCell(rowId, field, pastedRows[0]?.[0] ?? "");
      return;
    }

    setImportError(null);
    setPreviewRows((rows) => {
      const startRowIndex = rowId === null ? 0 : rows.findIndex((row) => row.id === rowId);

      if (startRowIndex < 0) {
        return rows;
      }

      const nextRows = [...rows];
      const seenCodes = new Set(rows.map((row) => normalizePartyIdentity(row.party.partyCodeNo)).filter(Boolean));
      let skippedCount = 0;

      pastedRows.forEach((pastedRow, pastedRowIndex) => {
        const targetIndex = startRowIndex + pastedRowIndex;
        const targetRow = nextRows[targetIndex] ?? createBlankPartyImportRow(getNextPartyImportRowNumber(nextRows));
        let nextRow = targetRow;

        pastedRow.forEach((cellValue, cellIndex) => {
          const targetField = fieldOrder[startColumnIndex + cellIndex];

          if (!targetField) {
            return;
          }

          nextRow = updatePartyImportRowCell(nextRow, targetField, cellValue);
        });

        const normalizedCode = normalizePartyIdentity(nextRow.party.partyCodeNo);
        const originalCode = normalizePartyIdentity(targetRow.party.partyCodeNo);
        const isExistingTargetRow = targetIndex < rows.length;

        if (normalizedCode && seenCodes.has(normalizedCode) && (!isExistingTargetRow || normalizedCode !== originalCode)) {
          skippedCount += 1;
          return;
        }

        if (originalCode) {
          seenCodes.delete(originalCode);
        }
        if (normalizedCode) {
          seenCodes.add(normalizedCode);
        }

        nextRows[targetIndex] = nextRow;
      });

      if (skippedCount > 0) {
        setImportError(`${skippedCount} duplicate ${skippedCount === 1 ? "row was" : "rows were"} skipped.`);
      }

      return nextRows;
    });
  }

  function pasteIntoPreviewGrid(text: string) {
    if (!text.trim() || progress) {
      return;
    }

    previewImportText(text, true);
  }

  function setImportSelection(mode: PartyImportMode) {
    setImportMode(mode);
    setIsImportMenuOpen(false);
  }

  async function handleImport(mode = importMode) {
    const rowsToImport = mode === "selected-valid" ? validSelectedRows : mode === "all-valid" ? validRows : validatedRows;

    if (mode === "selected-valid" && selectedRowIds.size === 0) {
      setImportError("Select at least one valid row to import.");
      return;
    }

    if (mode === "all-rows" && actualInvalidRows.length > 0) {
      setPristineManualRowIds(new Set());
      setImportError(
        `Fix or remove ${actualInvalidRows.length} incorrect ${actualInvalidRows.length === 1 ? "row" : "rows"} before importing, or choose "Import all valid rows" from the arrow menu, then Import. No rows were imported.`,
      );
      return;
    }

    if (mode === "selected-valid" && rowsToImport.length === 0) {
      setImportError("Selected rows have errors. Fix them or choose valid rows.");
      return;
    }

    if (!canImport) {
      return;
    }

    const importedRowIds = new Set<string>();
    const removeImportedRows = () => {
      setPreviewRows((current) => renumberPartyImportRows(current.filter((row) => !importedRowIds.has(row.id))));
      setSelectedRowIds((current) => new Set([...current].filter((rowId) => !importedRowIds.has(rowId))));
    };
    const partiesToImport = rowsToImport.map((row, index) =>
      createPartyImportRecord(
        resolvePartyImportAccountingTitles(row.party, accountOptions, defaultAccounts),
        index,
      ),
    );

    setImportError(null);
    setProgress({ imported: 0, total: partiesToImport.length });
    let importedCount = 0;

    for (let index = 0; index < partiesToImport.length; index += PartyImportBatchSize) {
      const batch = partiesToImport.slice(index, index + PartyImportBatchSize);

      try {
        await onImportParties(batch);
        rowsToImport.slice(index, index + batch.length).forEach((row) => importedRowIds.add(row.id));
        importedCount += batch.length;
      } catch (error) {
        await audit.record({ mode, rows: rowsToImport, importedCount, failureReason: error instanceof Error ? error.message : "Import failed." });
        setProgress(null);
        removeImportedRows();
        setImportError(
          `${importedRowIds.size} of ${partiesToImport.length} rows were imported. Rows ${index + 1} to ${index + batch.length} of this import were not: ${getApiErrorMessage(error, "Could not import party information.")} Fix them and import again.`,
        );
        return;
      }
      setProgress({
        imported: Math.min(index + batch.length, partiesToImport.length),
        total: partiesToImport.length,
      });
      await waitForNextPartyImportBatch();
    }

    await audit.record({ mode, rows: rowsToImport, importedCount });
    setProgress(null);
    toast.success(`${partiesToImport.length} party ${partiesToImport.length === 1 ? "record" : "records"} imported.`);
    const nextRows = renumberPartyImportRows(previewRows.filter((row) => !importedRowIds.has(row.id)));

    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => {
      const nextSelected = new Set(current);

      importedRowIds.forEach((rowId) => nextSelected.delete(rowId));

      return nextSelected;
    });
    setSelectedRowIds((current) => {
      const nextSelected = new Set(current);

      importedRowIds.forEach((rowId) => nextSelected.delete(rowId));

      return nextSelected;
    });
    setImportMode("all-rows");
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(nextRows.length / PartyImportPreviewPageSize))));
    setImportError(null);

    if (nextRows.length === 0) {
      resetImportState();
      onClose();
    }
  }

  return {
    fieldMode,
    templateLoading: (fieldMode === "details" && (addressOptions.isProvincesLoading || cities.isLoading)) || partyAccountOptions.isLoading || taxCodesQuery.isLoading || terms.isLoading || centers.isLoading || paymentTypes.isLoading || banks.isLoading,
    templateSelections: {
      "Home Province": provinceNames, "Billing Province": provinceNames, "Delivery Province": provinceNames,
      "Home City/Municipality": cityNames, "Billing City/Municipality": cityNames, "Delivery City/Municipality": cityNames,
      "Terms": terms.options.map((option) => option.name),
      "Default Responsibility Center": (centers.data ?? []).map((center) => center.name),
      "Default Payment Type": (paymentTypes.data ?? []).map((option) => option.name),
      "Default Bank": (banks.data ?? []).map((option) => option.bankName),
      "Default Bank Account No": (banks.data ?? []).map((option) => option.accountNumber ?? ""),
      "ATC Code": (taxCodesQuery.data ?? []).map((option) => option.officialAtcCode ?? option.taxCode),
      "Default Receivable Account Title": accountOptions.defaultReceivableAccount.map((option) => option.accountName),
      "Default Customer Advance Account Title": accountOptions.customerAdvanceAccount.map((option) => option.accountName),
      "Default Payable Account Title": accountOptions.defaultPayableAccount.map((option) => option.accountName),
      "Default Vendor Advance Account Title": accountOptions.vendorAdvanceAccount.map((option) => option.accountName),
      "Default Employee Payable Account Title": accountOptions.employeePayableAccount.map((option) => option.accountName),
    },
    setImportFieldMode,
    addBlankRow,
    columnOptions,
    toggleColumnVisibility,
    moveColumn,
    resetColumns,
    fieldOrder,
    canImport,
    canImportAllRows,
    canImportAllValid,
    canImportSelectedValid,
    clearRowSelection,
    columnWidths,
    errorPages,
    handleFileUpload,
    handleImport,
    importError,
    importMode,
    importTableWidth,
    invalidRows,
    isImportMenuOpen,
    isParsing,
    isSelectionMenuOpen,
    movePreviewRow,
    pasteIntoPreviewCell,
    pasteIntoPreviewColumn,
    pasteIntoPreviewGrid,
    progress,
    removeSelectedRows,
    resetImportState,
    safePreviewPage,
    selectRows,
    selectedRowIds,
    setImportSelection,
    showInvalidOnly: isInvalidFilterOn,
    toggleInvalidOnly: () => {
      setShowInvalidOnly((current) => !current);
      setPreviewPage(1);
    },
    setIsImportMenuOpen,
    setIsSelectionMenuOpen,
    setPreviewPage,
    toggleRowSelection,
    totalPages,
    updateColumnWidth,
    updatePreviewCell,
    validRows,
    validSelectedRows,
    validatedRows,
    visibleRows,
  };
}

function updatePartyImportRowCell(
  row: PartyImportPreviewRow,
  field: PartyImportColumnId,
  value: string,
): PartyImportPreviewRow {
  const normalizedValue = normalizeImportedPartyCellValue(field, value);
  const party = { ...row.party };

  if (field === "partyTypes") {
    party.partyTypes = normalizedValue as PartyInformationRecord["partyTypes"];
    return {
      ...row,
      party: syncPartyImportRow(party),
    };
  }

  if (isPartyImportAddressColumn(field)) {
    return {
      ...row,
      party: syncPartyImportRow(updatePartyImportAddressField(party, field, normalizedValue as string)),
    };
  }

  return {
    ...row,
    party: syncPartyImportRow(
      {
        ...party,
        [field]: normalizedValue,
      },
    ),
  };
}

function syncPartyImportRow(party: Omit<PartyInformationRecord, "id" | "createdAt" | "updatedAt">) {
  const partyTypes =
    party.classification === "Non-Individual"
      ? party.partyTypes.filter((partyType) => partyType !== "Employee" && partyType !== "Member")
      : party.partyTypes;
  const partyEntityType = normalizePartyEntityTypeForClassification(party.partyEntityType, party.classification)
    || getPartyImportEntityDefault(party.classification, partyTypes);
  const accountingAccounts = applyPartyDefaultAccountingAccounts(party, partyTypes);
  const addresses = normalizePartyImportAddresses(party.addresses.length > 0 ? party.addresses : [party.address], partyTypes);
  const address = addresses[0] ?? party.address;
  const hasPersonalInformation = partyTypes.includes("Employee") || partyTypes.includes("Member");

  return {
    ...party,
    ...accountingAccounts,
    partyEntityType,
    partyTypes,
    status: "Active" as const,
    gender: hasPersonalInformation ? party.gender : "",
    civilStatus: hasPersonalInformation ? party.civilStatus : "",
    nationality: hasPersonalInformation ? party.nationality || "Filipino" : "",
    memberRegistrationDate: partyTypes.includes("Member") ? party.memberRegistrationDate || todayDateValue() : "",
    cashAdvanceLimit: partyTypes.includes("Employee") ? (party.cashAdvanceLimit ?? "") : "",
    address,
    addresses,
  };
}

function prefillPartyImportDefaultAccounts(
  row: PartyImportPreviewRow,
  accountOptions: PartyAccountingAccountOptions,
  defaultAccounts: PartyAccountingAccountIds,
): PartyImportPreviewRow {
  const party = { ...row.party };

  getPartyImportAccountFields(party.partyTypes).forEach((field) => {
    const defaultOption = party[field].trim() ? undefined : accountOptions[field].find((option) => option.id === defaultAccounts[field]);

    if (defaultOption) party[field] = formatPartyImportAccountOption(defaultOption);
  });

  return { ...row, party };
}

function resolvePartyImportAccountingTitles(
  party: Omit<PartyInformationRecord, "id" | "createdAt" | "updatedAt">,
  accountOptions: PartyAccountingAccountOptions,
  defaultAccounts: PartyAccountingAccountIds,
) {
  const resolvedParty = { ...party };

  AccountingImportFields.forEach((field) => {
    resolvedParty[field] = resolvePartyImportAccountingValue(party[field], accountOptions[field], defaultAccounts[field]);
  });

  return resolvedParty;
}

function resolvePartyImportAccountingValue(value: string, options: PartyAccountingAccountOption[], fallbackAccountId: string) {
  if (!value.trim()) {
    return fallbackAccountId;
  }

  return findPartyImportAccountOption(value, options)?.id ?? value;
}

const AccountingImportFields: PartyAccountingAccountField[] = [
  "customerAdvanceAccount",
  "defaultPayableAccount",
  "defaultReceivableAccount",
  "employeePayableAccount",
  "vendorAdvanceAccount",
];

function isPartyImportAddressColumn(field: PartyImportColumnId): field is PartyImportAddressColumnId {
  return PartyImportAddressColumns.has(field as PartyImportAddressColumnId);
}

function updatePartyImportAddressField(
  party: Omit<PartyInformationRecord, "id" | "createdAt" | "updatedAt">,
  field: PartyImportAddressColumnId,
  value: string,
) {
  const { role, property } = PartyImportAddressColumnMap[field];
  const sourceAddresses = party.addresses.length > 0 ? party.addresses : [party.address];
  const addressIndex = findPartyImportAddressIndex(sourceAddresses, role);
  const nextAddresses = addressIndex >= 0 ? [...sourceAddresses] : [...sourceAddresses, party.address];
  const targetIndex = addressIndex >= 0 ? addressIndex : nextAddresses.length - 1;
  const targetAddress = nextAddresses[targetIndex] ?? createBlankPartyImportAddress(role);
  const nextAddress = {
    ...targetAddress,
    ...getPartyImportAddressRoleFlags(role),
    [property]: value,
  };

  nextAddresses[targetIndex] = nextAddress;

  return {
    ...party,
    address: targetIndex === 0 || nextAddress.isDefault ? nextAddress : party.address,
    addresses: nextAddresses,
  };
}

function normalizePartyImportAddresses(sourceAddresses: PartyAddress[], partyTypes: PartyInformationRecord["partyTypes"]) {
  const roles = getPartyImportRoles(partyTypes);

  if (roles.length === 0) {
    const source = sourceAddresses[0] ?? createBlankPartyImportAddress(DefaultAddressRole);

    return [
      {
        ...source,
        addressName: source.addressName || "Address",
        isBilling: false,
        isDefault: true,
        isDelivery: false,
        isHome: false,
      },
    ];
  }

  return roles.map((role, index) => {
    const source =
      sourceAddresses.find((address) => partyImportAddressHasRole(address, role)) ??
      sourceAddresses[index] ??
      createBlankPartyImportAddress(role);

    return {
      ...source,
      ...getPartyImportAddressRoleFlags(role),
      addressName: source.addressName || PartyImportAddressRoleLabels[role],
      isDefault: index === 0,
    };
  });
}

function getPartyImportRoles(partyTypes: PartyInformationRecord["partyTypes"]) {
  const roles: PartyImportAddressRole[] = [];

  if (partyTypes.includes("Customer") || partyTypes.includes("Vendor")) {
    roles.push(BillingAddressRole);
  }
  if (partyTypes.includes("Customer")) {
    roles.push(DeliveryAddressRole);
  }
  if (partyTypes.includes("Employee") || partyTypes.includes("Member")) {
    roles.push(HomeAddressRole);
  }

  return roles;
}

function findPartyImportAddressIndex(addresses: PartyAddress[], role: PartyImportAddressRole) {
  if (role === DefaultAddressRole) {
    return 0;
  }

  return addresses.findIndex((address) => partyImportAddressHasRole(address, role));
}

function partyImportAddressHasRole(address: PartyAddress, role: PartyImportAddressRole) {
  if (role === BillingAddressRole) return address.isBilling;
  if (role === DeliveryAddressRole) return address.isDelivery;
  if (role === HomeAddressRole) return address.isHome;

  return address.isDefault;
}

function createBlankPartyImportAddress(role: PartyImportAddressRole): PartyAddress {
  return {
    addressLine1: "",
    addressLine2: "",
    addressName: PartyImportAddressRoleLabels[role],
    barangay: "",
    barangayCode: "",
    cityMunicipality: "",
    cityMunicipalityCode: "",
    id: `party-import-address-${role}-${Date.now()}`,
    isBuilding: false,
    isForeign: false,
    province: "",
    provinceCode: "",
    region: "",
    regionCode: "",
    ...getPartyImportAddressRoleFlags(role),
  };
}

function getPartyImportAddressRoleFlags(role: PartyImportAddressRole) {
  return {
    isBilling: role === BillingAddressRole,
    isDefault: role === DefaultAddressRole,
    isDelivery: role === DeliveryAddressRole,
    isHome: role === HomeAddressRole,
  };
}

type PartyImportAddressRole = "billing" | "default" | "delivery" | "home";

const AddressLine1Property = "addressLine1";
const AddressLine2Property = "addressLine2";
const BarangayProperty = "barangay";
const BillingAddressRole: PartyImportAddressRole = "billing";
const CityMunicipalityProperty = "cityMunicipality";
const DefaultAddressRole: PartyImportAddressRole = "default";
const DeliveryAddressRole: PartyImportAddressRole = "delivery";
const HomeAddressRole: PartyImportAddressRole = "home";
const ProvinceProperty = "province";

const PartyImportAddressRoleLabels = {
  billing: "Billing Address",
  default: "Address",
  delivery: "Delivery Address",
  home: "Home Address",
} as const;

const PartyImportAddressColumnMap = {
  addressLine1: { property: AddressLine1Property, role: DefaultAddressRole },
  addressLine2: { property: AddressLine2Property, role: DefaultAddressRole },
  barangay: { property: BarangayProperty, role: DefaultAddressRole },
  cityMunicipality: { property: CityMunicipalityProperty, role: DefaultAddressRole },
  province: { property: ProvinceProperty, role: DefaultAddressRole },
  homeAddressLine1: { property: AddressLine1Property, role: HomeAddressRole },
  homeAddressLine2: { property: AddressLine2Property, role: HomeAddressRole },
  homeBarangay: { property: BarangayProperty, role: HomeAddressRole },
  homeCityMunicipality: { property: CityMunicipalityProperty, role: HomeAddressRole },
  homeProvince: { property: ProvinceProperty, role: HomeAddressRole },
  billingAddressLine1: { property: AddressLine1Property, role: BillingAddressRole },
  billingAddressLine2: { property: AddressLine2Property, role: BillingAddressRole },
  billingBarangay: { property: BarangayProperty, role: BillingAddressRole },
  billingCityMunicipality: { property: CityMunicipalityProperty, role: BillingAddressRole },
  billingProvince: { property: ProvinceProperty, role: BillingAddressRole },
  deliveryAddressLine1: { property: AddressLine1Property, role: DeliveryAddressRole },
  deliveryAddressLine2: { property: AddressLine2Property, role: DeliveryAddressRole },
  deliveryBarangay: { property: BarangayProperty, role: DeliveryAddressRole },
  deliveryCityMunicipality: { property: CityMunicipalityProperty, role: DeliveryAddressRole },
  deliveryProvince: { property: ProvinceProperty, role: DeliveryAddressRole },
} as const satisfies Record<
  string,
  {
    property: keyof Pick<PartyAddress, "addressLine1" | "addressLine2" | "barangay" | "cityMunicipality" | "province">;
    role: PartyImportAddressRole;
  }
>;

type PartyImportAddressColumnId = keyof typeof PartyImportAddressColumnMap;

const PartyImportAddressColumns = new Set<PartyImportAddressColumnId>(
  Object.keys(PartyImportAddressColumnMap) as PartyImportAddressColumnId[],
);
