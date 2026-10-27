import type { CSSProperties } from "react";
import { clampColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";
import type {
	ModuleDataEntryColumn,
	ModuleDataEntrySelection,
} from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export type ModuleDataEntryDisplayColumn<TRow> = ModuleDataEntryColumn<TRow> & {
	displayWidth?: number;
};

export const ModuleDataEntryRowNumberColumnWidth = 80;

export function getStickyColumnLeftOffset<TRow>(columns: ModuleDataEntryDisplayColumn<TRow>[], index: number, rowNumberColumnWidth = ModuleDataEntryRowNumberColumnWidth) {
	let offset = rowNumberColumnWidth;
	for (let columnIndex = 0; columnIndex < index; columnIndex += 1) {
		const column = columns[columnIndex];
		if (column?.stickyLeft) offset += getColumnDisplayWidth(column) ?? 0;
	}
	return offset;
}

export const moduleDataEntryRowHeaderClassName =
	"app-theme-field-readonly w-[5rem] min-w-[5rem] max-w-[5rem] border px-2 py-0 text-center text-xs font-semibold";

export const moduleDataEntryCellClassName =
	"app-theme-field border p-0 align-middle";

export function clampIndex(index: number, length: number) {
	if (length <= 0) {
		return 0;
	}

	return Math.min(length - 1, Math.max(0, index));
}

export function isCellEditorElement(target: HTMLElement) {
	return (
		target instanceof HTMLInputElement ||
		target instanceof HTMLSelectElement ||
		target instanceof HTMLTextAreaElement ||
		target.isContentEditable
	);
}

export function isPlusKey(key: string, code?: string) {
	return key === "+" || key === "=" || code === "NumpadAdd";
}

export function isMinusKey(key: string, code?: string) {
	return (
		key === "-" ||
		key === "_" ||
		code === "Minus" ||
		code === "NumpadSubtract"
	);
}

export function isCellSelected(
	selection: ModuleDataEntrySelection | null,
	rowId: string,
	columnId: string,
) {
	if (!selection) {
		return false;
	}

	if (selection.type === "all") {
		return true;
	}

	if (selection.type === "row") {
		return selection.rowId === rowId;
	}

	if (selection.type === "column") {
		return selection.columnId === columnId;
	}

	return selection.rowId === rowId && selection.columnId === columnId;
}

export function isRowSelected(
	selection: ModuleDataEntrySelection | null,
	rowId: string,
) {
	return (
		selection?.type === "all" ||
		(selection?.type === "row" && selection.rowId === rowId)
	);
}

export function isColumnSelected(
	selection: ModuleDataEntrySelection | null,
	columnId: string,
) {
	return (
		selection?.type === "all" ||
		(selection?.type === "column" && selection.columnId === columnId)
	);
}

export function createColumnWidthStyle(
	width?: number,
	preserveWidth = false,
): CSSProperties | undefined {
	if (!width) {
		return undefined;
	}

	const pixelWidth = `${preserveWidth ? width : clampColumnWidth(width)}px`;

	return {
		maxWidth: pixelWidth,
		minWidth: pixelWidth,
		width: pixelWidth,
	};
}

export function getColumnDisplayWidth<TRow>(
	column: ModuleDataEntryDisplayColumn<TRow>,
) {
	return column.displayWidth ?? column.width;
}

export function isDropAfter<TItemId extends string | null>(
	draggedId: TItemId,
	targetId: string,
	orderedIds: string[],
) {
	if (!draggedId) {
		return false;
	}

	return orderedIds.indexOf(draggedId) < orderedIds.indexOf(targetId);
}

export function formatEntryCountLabel(count: number, label: string) {
	const normalizedLabel = label.trim() || "row";
	const displayLabel =
		count === 1 ? normalizedLabel : pluralizeEntryLabel(normalizedLabel);

	return `${count} ${toTitleCase(displayLabel)}`;
}

function pluralizeEntryLabel(label: string) {
	if (label.endsWith("y")) {
		return `${label.slice(0, -1)}ies`;
	}

	if (label.endsWith("s")) {
		return label;
	}

	return `${label}s`;
}

function toTitleCase(value: string) {
	return value
		.split(/(\s+)/)
		.map((word) =>
			/^\s+$/.test(word)
				? word
				: word.slice(0, 1).toUpperCase() + word.slice(1),
		)
		.join("");
}
