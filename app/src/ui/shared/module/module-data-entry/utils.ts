import type { CSSProperties } from "react";
import type {
	ModuleDataEntryColumn,
	ModuleDataEntrySelection,
} from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";

export type ModuleDataEntryDisplayColumn<TRow> = ModuleDataEntryColumn<TRow> & {
	displayWidth?: number;
};

export const ModuleDataEntryRowNumberColumnWidth = 80;

export function getStickyColumnLeftOffset<TRow>(columns: ModuleDataEntryDisplayColumn<TRow>[], index: number) {
	let offset = ModuleDataEntryRowNumberColumnWidth;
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

export function parseClipboardRows(text: string) {
	const normalizedText = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

	return normalizedText.includes("\t")
		? normalizedText
				.split("\n")
				.map((line) => line.split("\t").map((cell) => cell.trim()))
				.filter((row) => row.some((cell) => cell !== ""))
		: parseClipboardCsvRows(normalizedText);
}

export function isTabularPaste(text: string) {
	return text.includes("\t") || /\r|\n/.test(text);
}

function parseClipboardCsvRows(text: string) {
	const rows: string[][] = [];
	let cell = "";
	let row: string[] = [];
	let isQuoted = false;

	for (let index = 0; index < text.length; index += 1) {
		const char = text[index];
		const nextChar = text[index + 1];

		if (char === '"' && isQuoted && nextChar === '"') {
			cell += '"';
			index += 1;
			continue;
		}

		if (char === '"') {
			isQuoted = !isQuoted;
			continue;
		}

		if (char === "," && !isQuoted) {
			row.push(cell.trim());
			cell = "";
			continue;
		}

		if (char === "\n" && !isQuoted) {
			row.push(cell.trim());
			rows.push(row);
			row = [];
			cell = "";
			continue;
		}

		cell += char;
	}

	row.push(cell.trim());
	rows.push(row);

	return rows.filter((currentRow) =>
		currentRow.some((currentCell) => currentCell !== ""),
	);
}

const MinimumDataEntryColumnWidth = 112;

export function clampColumnWidth(width: number, minimumWidth = MinimumDataEntryColumnWidth) {
	return Math.min(
		800,
		Math.max(
			minimumWidth,
			Math.round(width || minimumWidth),
		),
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
