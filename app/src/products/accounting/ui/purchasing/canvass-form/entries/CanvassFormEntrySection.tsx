import { useCallback, useMemo } from "react";
import {
	createBlankCanvassFormItem,
	createCanvassFormId,
	formatCanvassFormAmount,
	getCanvassFormTotal,
	normalizeCanvassFormItem,
} from "@/app/src/products/accounting/data/purchasing/canvass-form/CanvassFormData";
import type {
	CanvassFormAccountingEntry,
	CanvassFormItem,
} from "@/app/src/products/accounting/types/purchasing/canvass-form/CanvassFormTypes";
import type { ItemRecord } from "@/app/src/products/accounting/types/item-management/items/ItemManagementTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { ServiceMaintenanceOptionResponseDto } from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import {
	ModuleDataEntry,
	type ModuleDataEntryClearAction,
	type ModuleDataEntryColumn,
	type ModuleDataEntryColumnOption,
	type ModuleDataEntryExportOption,
} from "@/app/src/products/accounting/ui/editable-entry-tables/ModuleDataEntry";
import { createCanvassFormLineColumns } from "@/app/src/products/accounting/ui/purchasing/canvass-form/entries/CanvassFormLineColumns";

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
	const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
		() =>
			columns.map((column) => ({
				id: column.id,
				isHideable: !["itemCode", "description", "quantity"].includes(column.id),
				isVisible: true,
				label: column.header,
				width: column.width,
				widthMode: column.widthMode,
			})),
		[columns],
	);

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
			columns={columns}
			columnOptions={columnOptions}
			description=""
			emptyRowLabel="canvass line"
			error={error}
			exportOptions={[
				...EntryExportOptions,
			]}
			footerDetails={
				<div className="text-sm font-semibold text-darknavy">
					Total Cost: {formatCanvassFormAmount(total)}
				</div>
			}
			isDraggable
			isReadonly={isReadonly}
			rows={rows}
			summaryCells={{ computedTotalCost: formatCanvassFormAmount(total) }}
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
			onToggleColumnVisibility={() => undefined}
			onUpdateColumnHeader={() => undefined}
			onUpdateColumnWidth={() => undefined}
		/>
	);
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
