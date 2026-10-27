import { useCallback, useMemo, useState } from "react";
import {
	createBlankCanvassFormItem,
	createCanvassFormId,
	formatCanvassFormAmount,
	getCanvassFormTotal,
	normalizeCanvassFormItem,
} from "@gr8books/frontend/products/books/data/purchasing/canvass-form/CanvassFormData";
import type {
	CanvassFormAccountingEntry,
	CanvassFormItem,
} from "@gr8books/frontend/products/books/types/purchasing/canvass-form/CanvassFormTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { ServiceMaintenanceOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
	ModuleDataEntry,
	type ModuleDataEntryClearAction,
	type ModuleDataEntryColumn,
	type ModuleDataEntryColumnOption,
	type ModuleDataEntryExportOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { createCanvassFormLineColumns } from "@gr8books/frontend/products/books/ui/purchasing/canvass-form/entries/CanvassFormLineColumns";

type CanvassFormEntrySectionProps = {
	accountingRows: CanvassFormAccountingEntry[];
	error?: string;
	itemDescriptionOptions: ItemRecord[];
	isReadonly: boolean;
	purchaseType: string;
	rows: CanvassFormItem[];
	serviceDescriptionOptions: ServiceMaintenanceOptionResponseDto[];
	supplierOptions: AppAdvancedDropdownOption[];
	onAccountingRowsChange: (rows: CanvassFormAccountingEntry[]) => void;
	onRowsChange: (rows: CanvassFormItem[]) => void;
};

export function CanvassFormEntrySection({
	error,
	itemDescriptionOptions,
	isReadonly,
	onRowsChange,
	purchaseType,
	rows,
	serviceDescriptionOptions,
	supplierOptions,
}: CanvassFormEntrySectionProps) {
	const columnSetKey = ["goods", "assets"].includes(purchaseType.toLowerCase()) ? "goods-assets" : "services";
	const [visibleColumnIdsBySet, setVisibleColumnIdsBySet] = useState<Record<string, string[]>>({
		"goods-assets": ["itemCode", "description", "uom", "quantity", "supplierQuotations"],
		services: ["description", "quantity", "supplierQuotations", "selectedSupplier"],
	});
	const visibleColumnIds = visibleColumnIdsBySet[columnSetKey] ?? [];
	const updateEntry = useCallback(
		(rowId: string, updates: Partial<CanvassFormItem>) => {
			onRowsChange(
				rows.map((row) =>
					row.id === rowId
						? normalizeCanvassFormItem({ ...row, ...updates })
						: row,
				),
			);
		},
		[onRowsChange, rows],
	);
	const total = useMemo(() => getCanvassFormTotal({ items: rows }), [rows]);
	const columns = useMemo<ModuleDataEntryColumn<CanvassFormItem>[]>(
		() => createCanvassFormLineColumns(isReadonly, updateEntry, purchaseType, itemDescriptionOptions, serviceDescriptionOptions, supplierOptions),
		[isReadonly, itemDescriptionOptions, purchaseType, serviceDescriptionOptions, supplierOptions, updateEntry],
	);
	const visibleColumns = useMemo(
		() => columns.filter((column) => visibleColumnIds.includes(column.id)),
		[columns, visibleColumnIds],
	);
	const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
		() =>
			columns.map((column) => ({
				id: column.id,
				isHideable: !getRequiredCanvassColumnIds(columnSetKey).includes(column.id),
				isVisible: visibleColumnIds.includes(column.id),
				label: column.header,
				width: column.width,
				widthMode: column.widthMode,
			})),
		[columns, columnSetKey, visibleColumnIds],
	);

	function toggleColumnVisibility(columnId: string, isVisible: boolean) {
		if (!isVisible && getRequiredCanvassColumnIds(columnSetKey).includes(columnId)) return;
		setVisibleColumnIdsBySet((current) => {
			const visible = current[columnSetKey] ?? [];
			return {
				...current,
				[columnSetKey]: isVisible
					? visible.includes(columnId)
						? visible
						: [...visible, columnId]
					: visible.filter((id) => id !== columnId),
			};
		});
	}

	function addRows(count: number) {
		onRowsChange([
			...rows,
			...Array.from({ length: count }, () => createBlankCanvassFormItem()),
		]);
	}

	function clearRows(action: ModuleDataEntryClearAction) {
		if (action === "all") {
			onRowsChange([createBlankCanvassFormItem()]);
			return;
		}
		const nextRows = rows.filter((row) => !shouldClearEntry(row, action, purchaseType));
		onRowsChange(nextRows.length ? nextRows : [createBlankCanvassFormItem()]);
	}

	function duplicateRow(rowId: string) {
		const rowIndex = rows.findIndex((row) => row.id === rowId);
		const row = rows[rowIndex];
		if (!row) return;
		const nextRows = [...rows];
		nextRows.splice(rowIndex + 1, 0, { ...row, id: createCanvassFormId("item") });
		onRowsChange(nextRows);
	}

	function insertRow(rowId: string, position: "above" | "below") {
		const rowIndex = rows.findIndex((row) => row.id === rowId);
		if (rowIndex < 0) return;
		const nextRows = [...rows];
		nextRows.splice(
			position === "above" ? rowIndex : rowIndex + 1,
			0,
			createBlankCanvassFormItem(),
		);
		onRowsChange(nextRows);
	}

	function moveRow(fromRowId: string, toRowId: string) {
		const fromIndex = rows.findIndex((row) => row.id === fromRowId);
		const toIndex = rows.findIndex((row) => row.id === toRowId);
		if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
		const nextRows = [...rows];
		const [movedRow] = nextRows.splice(fromIndex, 1);
		if (!movedRow) return;
		nextRows.splice(toIndex, 0, movedRow);
		onRowsChange(nextRows);
	}

	function removeRow(rowId: string) {
		const nextRows = rows.filter((row) => row.id !== rowId);
		onRowsChange(nextRows.length ? nextRows : [createBlankCanvassFormItem()]);
	}

	return (
		<ModuleDataEntry
			isSquare
			columns={visibleColumns}
			columnOptions={columnOptions}
			description=""
			emptyRowLabel="canvass line"
			error={error}
			exportOptions={[
				...EntryExportOptions,
			]}
			footerDetails={
				<div className="w-full text-right text-sm font-semibold text-darknavy">
					{formatCanvassFormAmount(total)}
				</div>
			}
			isDraggable
			isReadonly={isReadonly}
			rows={rows}
			title="Canvass Details"
			onAddRows={addRows}
			onAutoColumnWidth={() => undefined}
			onClearRows={clearRows}
			onDuplicateRow={duplicateRow}
			onFitColumnWidth={() => undefined}
			onImport={() => undefined}
			onInsertRow={insertRow}
			onMoveRow={moveRow}
			onRemoveRow={removeRow}
			onToggleColumnVisibility={toggleColumnVisibility}
			onUpdateColumnHeader={() => undefined}
			onUpdateColumnWidth={() => undefined}
		/>
	);
}

function getRequiredCanvassColumnIds(columnSetKey: string) {
	return columnSetKey === "goods-assets"
		? ["itemCode", "description", "uom", "quantity", "supplierQuotations"]
		: ["description", "quantity", "supplierQuotations", "selectedSupplier"];
}

const EntryExportOptions = [
	{ id: "csv", label: "CSV", onSelect: () => undefined },
	{ id: "excel", label: "Excel", onSelect: () => undefined },
	{ id: "pdf", label: "PDF", onSelect: () => undefined },
] satisfies ModuleDataEntryExportOption[];

function shouldClearEntry(
	entry: CanvassFormItem,
	action: Exclude<ModuleDataEntryClearAction, "all">,
	purchaseType: string,
) {
	const hasData = Boolean(
		entry.itemCode.trim() ||
			entry.prNo.trim() ||
			entry.barcode.trim() ||
			entry.description.trim() ||
			entry.supplierName1.trim() ||
			entry.supplierName2.trim() ||
			entry.supplierName3.trim() ||
			entry.supplierName4.trim() ||
			entry.vatExclusive.trim() ||
			entry.vatInclusive.trim() ||
			Number(entry.minimumOrderQuantity) ||
			Number(entry.quantity),
	);
	const isServices = purchaseType.toLowerCase() === "services";
	const isComplete = isServices
		? Boolean(entry.description.trim())
		: Boolean(entry.itemCode.trim() && entry.description.trim() && entry.uom.trim());

	if (action === "with-data") return hasData;
	if (action === "incomplete") return hasData && !isComplete;
	return !hasData;
}
