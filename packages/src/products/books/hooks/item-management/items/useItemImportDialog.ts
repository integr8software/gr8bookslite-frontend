"use client";

import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchItemReferenceOptions,
  importItems as importItemBatch,
  itemSaveError,
} from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementApi";
import { fetchItemCategoryOptions } from "@gr8books/frontend/products/books/services/item-management/item-category/ItemCategoryApi";
import { ItemCategoryActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/item-category/ItemCategoryConstants";
import { ItemActiveStatus, ItemDefaultStatus, ItemInactiveStatus } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import toast from "react-hot-toast";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import {
  ItemImportBasicColumns,
  ItemImportColumns,
  ItemImportColumnWidths,
  ItemImportPageSize,
} from "@gr8books/frontend/products/books/constants/item-management/items/ItemImportConstants";
import {
  downloadItemImportTemplate,
  parseItemImportRows,
  readItemImportFile,
} from "@gr8books/frontend/products/books/data/item-management/items/ItemImportData";

import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import {
  getItemNumberSetup,
  getNextItemCodePreview,
} from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementNumbering";
import { ItemManagementQueryKeys } from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementQueryKeys";
import type {
  ItemImportRow,
  ItemImportColumnId,
  ItemImportMode,
} from "@gr8books/frontend/products/books/types/item-management/items/ItemImportTypes";
import { validateItemImportRows } from "@gr8books/frontend/products/books/validations/item-management/items/ItemImportValidation";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import { reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { getItemTaxClassificationOptions } from "@gr8books/frontend/products/books/data/item-management/items/ItemTaxClassificationData";
import { useTaxDefinitionOptions } from "@gr8books/frontend/shared/hooks/tax/useTaxDefinitionOptions";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useItemImportDialog(existing: ItemRecord[], canImport: boolean) {
  const audit = useModuleImportAudit("items");
  const queryClient = useQueryClient();

  const branchId = useAppStore((state) => state.activeBranchId);
  const companyId = useAppStore((state) => state.activeCompanyId);
  const numbering = useTransactionNumberSetupStore();
  const taxDefinitions = useTaxDefinitionOptions();
  const taxOptions = useMemo(() => getItemTaxClassificationOptions(taxDefinitions.taxes), [taxDefinitions.taxes]);
  const references = useQuery({
    queryKey: ItemManagementQueryKeys.importReferences(companyId),
    queryFn: async () => ({ ...(await fetchItemReferenceOptions()), categories: await fetchItemCategoryOptions() }),
    enabled: companyId !== null,
  });
  const [rows, setRows] = useState<ItemImportRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [progress, setProgress] = useState<{ imported: number; total: number } | null>(null);
  const [page, setPage] = useState(1);
  const [uploaderMode, setUploaderMode] = useState<"basic" | "detailed">("detailed");
  const [columnOrder, setColumnOrder] = useState<ItemImportColumnId[]>(ItemImportColumns.map((column) => column.id));
  const [visibleColumnIds, setVisibleColumnIds] = useState<ItemImportColumnId[]>(ItemImportColumns.map((column) => column.id));
  const [columnWidths, setColumnWidths] = useState(ItemImportColumnWidths);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<ItemImportMode>("all-rows");
  const busy = useRef(false);
  const availableColumns = uploaderMode === "basic" ? ItemImportBasicColumns : ItemImportColumns;
  const availableColumnIds = new Set<string>(availableColumns.map((column) => column.id));
  const columns = columnOrder
    .filter((id) => availableColumnIds.has(id) && visibleColumnIds.includes(id))
    .map((id) => ItemImportColumns.find((column) => column.id === id)!);
  const columnOptions = columnOrder.filter((id) => availableColumnIds.has(id)).map((id) => {
    const column = ItemImportColumns.find((item) => item.id === id)!;
    return { ...column, isHideable: id !== "name", isVisible: visibleColumnIds.includes(id) };
  });
  const autoCode = Boolean(getNextItemCodePreview(getItemNumberSetup(numbering.setups, branchId)));
  const errors = useMemo(
    () =>
      validateItemImportRows(rows, existing, autoCode, new Set(taxOptions.map((tax) => tax.value))).map(
        (errors, index) => {
          const row = rows[index];
          if (!references.data) errors.primaryCategory = "Category and UOM references are unavailable. Try reopening the uploader.";
          else {
            if (!references.data.categories.some((category) => category.id === row.primaryCategory && category.status === ItemCategoryActiveStatus))
              errors.primaryCategory = "Enter an active category ID.";
            if (!references.data.units.some((unit) => unit.value === row.uom)) errors.uom = "Enter an active UOM ID.";
          }
          return errors;
        },
      ),
    [rows, existing, autoCode, references.data, taxOptions],
  );
  const validCount = errors.filter((value) => Object.keys(value).length === 0).length;
  const selectedValidCount = rows.filter((row, index) => selectedRowIds.has(row.id) && !Object.keys(errors[index]).length).length;
  const totalPages = Math.max(1, Math.ceil(rows.length / ItemImportPageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = rows.slice((currentPage - 1) * ItemImportPageSize, currentPage * ItemImportPageSize);
  const importTableWidth = ModuleImportFixedColumnsWidth + columns.reduce((total, column) => total + columnWidths[column.id], 0);
  const isBusy = isParsing || Boolean(progress);

  function toggleColumnVisibility(id: string, isVisible: boolean) {
    if (busy.current || id === "name" || !availableColumnIds.has(id)) return;
    setVisibleColumnIds((current) =>
      isVisible
        ? columnOrder.filter((columnId) => columnId === id || current.includes(columnId))
        : current.filter((columnId) => columnId !== id),
    );
  }
  function moveColumn(fromId: string, toId: string) {
    if (busy.current || fromId === toId) return;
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
    if (busy.current) return;
    setColumnOrder(ItemImportColumns.map((column) => column.id));
    setVisibleColumnIds(ItemImportColumns.map((column) => column.id));
  }

  function reset() {
    if (busy.current) return;
    setRows([]);
    setError(null);
    setPage(1);
    setSelectedRowIds(new Set());
    setIsSelectionMenuOpen(false);
    setIsImportMenuOpen(false);
    setImportMode("all-rows");
  }
  function append(parsed: ReturnType<typeof parseItemImportRows>) {
    setRows((current) => [...current, ...parsed.map((values) => ({ ...values, id: crypto.randomUUID() }))]);
    setError(parsed.length ? null : "No item details were found.");
  }
  function paste(text: string) {
    if (!busy.current) append(parseItemImportRows(parseClipboardRows(text), columns));
  }
  async function upload(file?: File) {
    if (!file || busy.current) return;
    busy.current = true;
    setIsParsing(true);
    setError(null);
    try {
      append(await readItemImportFile(file, columns));
      audit.setFileName(file.name);
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Could not read the file."));
    } finally {
      busy.current = false;
      setIsParsing(false);
    }
  }
  async function downloadTemplate() {
    try {
      await downloadItemImportTemplate(columns, "items-import-template.xlsx", {
        primaryCategory: (references.data?.categories ?? []).filter((category) => category.status === ItemCategoryActiveStatus).map((category) => category.id),
        uom: (references.data?.units ?? []).map((unit) => String(unit.value)),
        taxTreatment: taxOptions.map((tax) => tax.value),
      }, [
        ...(references.data?.categories ?? []).filter((category) => category.status === ItemCategoryActiveStatus).map((category) => ({ field: "Category", id: category.id, name: category.name })),
        ...(references.data?.units ?? []).map((unit) => ({ field: "UOM", id: String(unit.value), name: unit.name })),
      ]);
    } catch {
      setError("Could not download the template. Please try again.");
    }
  }
  function update(id: string, field: ItemImportColumnId, value: string) {
    if (busy.current) return;
    setRows((current) => current.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  }
  function addBlankRow() {
    if (busy.current) return;
    append([{ code: "", name: "", itemType: "", uom: "", primaryCategory: "", cost: "0", wholesalePrice: "0", wholesaleQuantity: "1", promoPrice: "0", discount: "0", taxTreatment: "", description: "", status: ItemDefaultStatus }]);
    setPage(Math.ceil((rows.length + 1) / ItemImportPageSize));
  }
  function toggleSelected(id: string, checked: boolean) {
    if (busy.current) return;
    setSelectedRowIds((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }
  function selectRows(scope: "all" | "page") {
    if (busy.current) return;
    setSelectedRowIds(new Set((scope === "all" ? rows : visibleRows).map((row) => row.id)));
    setIsSelectionMenuOpen(false);
  }
  function clearSelection() {
    if (!busy.current) {
      setSelectedRowIds(new Set());
      setIsSelectionMenuOpen(false);
    }
  }
  function removeSelected() {
    if (busy.current) return;
    setRows((current) => current.filter((row) => !selectedRowIds.has(row.id)));
    setSelectedRowIds(new Set());
  }
  function moveRow(sourceId: string, targetId: string, position: "before" | "after") {
    if (!busy.current) setRows((current) => reorderModuleImportRows(current, sourceId, targetId, position));
  }
  function pasteCell(id: string, field: ItemImportColumnId, text: string) {
    if (busy.current) return;
    const pasted = parseClipboardRows(text);
    const startRow = rows.findIndex((row) => row.id === id);
    const startColumn = columns.findIndex((column) => column.id === field);
    if (startRow < 0 || startColumn < 0) return;
    setRows((current) => {
      const next = [...current];
      pasted.forEach((cells, offset) => {
        const index = startRow + offset;
        const row = {
          ...(next[index] ?? {
            id: crypto.randomUUID(),
            code: "",
            name: "",
            itemType: "",
            uom: "",
            primaryCategory: "",
            cost: "0",
            wholesalePrice: "0",
            wholesaleQuantity: "1",
            promoPrice: "0",
            discount: "0",
            taxTreatment: "",
            description: "",
            status: ItemDefaultStatus,
          }),
        };
        cells.forEach((value, columnOffset) => {
          const target = columns[startColumn + columnOffset]?.id;
          if (target)
            Object.assign(row, {
              [target]:
                target === "status" && /^(active|inactive)$/i.test(value.trim())
                  ? value.trim().toLowerCase() === "active"
                    ? ItemActiveStatus
                    : ItemInactiveStatus
                  : value,
            });
        });
        next[index] = row;
      });
      return next;
    });
  }
  async function importItems(mode: ItemImportMode) {
    if (busy.current || !canImport || !validCount) return;
    if (mode === "all-rows" && validCount !== rows.length) {
      setError("Correct invalid rows or choose Import all valid rows.");
      return;
    }
    const queue = rows.filter(
      (row, index) => !Object.keys(errors[index]).length && (mode !== "selected-valid" || selectedRowIds.has(row.id)),
    );
    if (!queue.length) return;
    busy.current = true;
    setError(null);
    setIsImportMenuOpen(false);
    const imported = new Set<string>();
    let failureReason: string | undefined;

    setProgress({ imported: 0, total: queue.length });
    try {
      for (let offset = 0; offset < queue.length; offset += 500) {
        const batch = queue.slice(offset, offset + 500);
        const result = await importItemBatch(batch, branchId ?? undefined);
        batch.slice(0, result.importedCount).forEach((row) => imported.add(row.id));
        setProgress({ imported: imported.size, total: queue.length });
        if (result.failure) {
          failureReason = result.failure.message;
          const failed = batch[result.failure.row - 1];
          const rowNumber = rows.findIndex((row) => row.id === failed?.id) + 1;
          setError(
            `${imported.size} of ${queue.length} items imported. Row ${rowNumber}: ${result.failure.message} Remaining rows are available for correction and retry.`,
          );
          break;
        }
      }
    } catch (cause) {
      failureReason = itemSaveError(cause);
      setError(
        `${imported.size} of ${queue.length} items imported. ${itemSaveError(cause)} Remaining rows are available for correction and retry.`,
      );
    } finally {
      await audit.record({ mode, rows: queue, importedCount: imported.size, failureReason });
      setRows((current) => current.filter((row) => !imported.has(row.id)));
      setSelectedRowIds((current) => new Set([...current].filter((id) => !imported.has(id))));
      try {
        if (imported.size) {
          toast.success(`${imported.size} item${imported.size === 1 ? "" : "s"} imported.`);
          await queryClient.invalidateQueries({ queryKey: ItemManagementQueryKeys.items(companyId) });
          await queryClient.invalidateQueries({ queryKey: ItemManagementQueryKeys.transactionOptions(companyId) });
        }
      } finally {
        setProgress(null);
        busy.current = false;
      }
    }
  }
  return {
    rows,
    errors,
    error,
    isParsing,
    templateLoading: references.isLoading || taxDefinitions.isLoading,
    progress,
    validCount,
    selectedValidCount,
    currentPage,
    totalPages,
    visibleRows,
    setPage,
    reset,
    paste,
    upload,
    downloadTemplate,
    update,
    importItems,
    columns,
    columnOptions,
    toggleColumnVisibility,
    moveColumn,
    resetColumns,
    columnWidths,
    setColumnWidths,
    importTableWidth,
    uploaderMode,
    autoCode,
    setUploaderMode,
    selectedRowIds,
    isSelectionMenuOpen,
    setIsSelectionMenuOpen,
    isImportMenuOpen,
    setIsImportMenuOpen,
    importMode,
    setImportMode,
    isBusy,
    addBlankRow,
    toggleSelected,
    selectRows,
    clearSelection,
    removeSelected,
    moveRow,
    pasteCell,
  };
}
