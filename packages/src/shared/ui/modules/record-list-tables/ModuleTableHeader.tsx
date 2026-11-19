"use client";

import { useState, type DragEvent, type RefObject, type MouseEvent, type TouchEvent } from "react";
import { flexRender, type ColumnSizingState, type Header, type Table } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, GripVertical } from "lucide-react";
import {
	getColumnClassName,
	isColumnHeaderCentered,
	joinClasses,
	moduleAccentClassNames,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

type HeaderDropIndicator = {
	columnId: string;
	position: "after" | "before";
};

type ModuleTableHeaderProps<TData> = {
	enableColumnReorder?: boolean;
	enableColumnResizing?: boolean;
	displayColumnSizing?: ColumnSizingState;
	isLoading?: boolean;
	stickyTop?: number;
	scrollContainerRef?: RefObject<HTMLDivElement | null>;
	table: Table<TData>;
};

export function ModuleTableHeader<TData>({
	enableColumnReorder = true,
	enableColumnResizing = false,
	displayColumnSizing,
	isLoading = false,
	stickyTop,
	scrollContainerRef,
	table,
}: ModuleTableHeaderProps<TData>) {
	const [draggedColumnId, setDraggedColumnId] = useState<string | null>(null);
	const [dropIndicator, setDropIndicator] =
		useState<HeaderDropIndicator | null>(null);

	function startResize(header: Header<TData, unknown>, event: MouseEvent<HTMLDivElement> | TouchEvent<HTMLDivElement>) {
		if (displayColumnSizing) {
			const columnSizing = { ...table.getState().columnSizing, ...displayColumnSizing };
			table.setColumnSizing(columnSizing);
			// TanStack reads the starting sizes synchronously, before React commits the preference update.
			table.setOptions((options) => ({ ...options, state: { ...options.state, columnSizing } }));
		}
		header.getResizeHandler()(event);
	}

	function moveColumn(
		sourceColumnId: string,
		targetColumnId: string,
		position: HeaderDropIndicator["position"] = "before",
	) {
		if (sourceColumnId === targetColumnId) {
			return;
		}

		const orderedColumnIds = table.getAllLeafColumns().map((column) => column.id);
		const sourceIndex = orderedColumnIds.indexOf(sourceColumnId);
		const targetIndex = orderedColumnIds.indexOf(targetColumnId);

		if (sourceIndex < 0 || targetIndex < 0) {
			return;
		}

		const nextColumnOrder = [...orderedColumnIds];
		const [sourceColumn] = nextColumnOrder.splice(sourceIndex, 1);
		const nextTargetIndex = nextColumnOrder.indexOf(targetColumnId);

		if (nextTargetIndex < 0) {
			return;
		}

		nextColumnOrder.splice(
			position === "after" ? nextTargetIndex + 1 : nextTargetIndex,
			0,
			sourceColumn,
		);
		table.setColumnOrder(nextColumnOrder);
	}

	function updateDropIndicator(
		event: DragEvent<HTMLTableCellElement>,
		columnId: string,
	) {
		if (!draggedColumnId || draggedColumnId === columnId) {
			setDropIndicator(null);
			return;
		}

		const rect = event.currentTarget.getBoundingClientRect();
		const position = event.clientX > rect.left + rect.width / 2 ? "after" : "before";

		setDropIndicator((current) =>
			current?.columnId === columnId && current.position === position
				? current
				: { columnId, position },
		);
	}

	function scrollDuringColumnDrag(event: DragEvent<HTMLElement>) {
		if (!draggedColumnId) {
			return;
		}

		const scrollContainer = scrollContainerRef?.current;

		if (!scrollContainer) {
			return;
		}

		const rect = scrollContainer.getBoundingClientRect();
		const edgeThreshold = 96;
		const maxStep = 28;
		const leftDistance = event.clientX - rect.left;
		const rightDistance = rect.right - event.clientX;
		const topDistance = event.clientY - rect.top;
		const bottomDistance = rect.bottom - event.clientY;
		let deltaX = 0;
		let deltaY = 0;

		if (leftDistance < edgeThreshold) {
			deltaX = -getAutoScrollStep(edgeThreshold - leftDistance, edgeThreshold, maxStep);
		} else if (rightDistance < edgeThreshold) {
			deltaX = getAutoScrollStep(edgeThreshold - rightDistance, edgeThreshold, maxStep);
		}

		if (topDistance < edgeThreshold) {
			deltaY = -getAutoScrollStep(edgeThreshold - topDistance, edgeThreshold, maxStep);
		} else if (bottomDistance < edgeThreshold) {
			deltaY = getAutoScrollStep(edgeThreshold - bottomDistance, edgeThreshold, maxStep);
		}

		if (deltaX !== 0 || deltaY !== 0) {
			scrollContainer.scrollBy({ left: deltaX, top: deltaY });
		}
	}

	return (
		<thead
			aria-busy={isLoading}
			className="module-table-header sticky top-0 z-50 bg-slate-50 text-xs font-bold text-darknavy/80"
			style={stickyTop === undefined ? undefined : { top: stickyTop }}
		>
			{table.getHeaderGroups().map((headerGroup) => (
				<tr key={headerGroup.id} className="border-b border-darknavy/10">
					{headerGroup.headers.map((header) => (
						<th
							key={header.id}
							colSpan={header.colSpan}
							onDragEnd={() => {
								setDraggedColumnId(null);
								setDropIndicator(null);
							}}
							onDragOver={(event) => {
								if (enableColumnReorder && !header.isPlaceholder && draggedColumnId) {
									event.preventDefault();
									event.dataTransfer.dropEffect = "move";
									scrollDuringColumnDrag(event);

									if (draggedColumnId !== header.column.id) {
										updateDropIndicator(event, header.column.id);
									} else {
										setDropIndicator(null);
									}
								}
							}}
							onDrop={(event) => {
								event.preventDefault();

								if (enableColumnReorder && draggedColumnId && !header.isPlaceholder) {
									moveColumn(
										draggedColumnId,
										header.column.id,
										dropIndicator?.columnId === header.column.id
											? dropIndicator.position
											: "before",
									);
								}

								setDraggedColumnId(null);
								setDropIndicator(null);
							}}
							className={joinClasses(
								"group relative overflow-hidden bg-slate-50 whitespace-nowrap px-5 py-2 first:pl-6 last:pr-6",
								isCenteredHeader(header) ? "text-center" : "text-left",
								draggedColumnId === header.column.id &&
									"bg-skyblue/10 opacity-75",
								getColumnClassName(header),
							)}
						>
							{dropIndicator?.columnId === header.column.id ? (
								<span
									aria-hidden="true"
									className={joinClasses(
										"pointer-events-none absolute bottom-2 top-2 z-20 w-1 rounded-full bg-skyblue shadow-[0_0_0_3px_rgba(33,39,56,0.16)]",
										dropIndicator.position === "before"
											? "left-1"
											: "right-1",
									)}
								/>
							) : null}
							{header.isPlaceholder ? null : isLoading ? (
								<div
									className={joinClasses(
										"flex h-6 min-w-0 animate-pulse items-center",
										isCenteredHeader(header) ? "justify-center" : undefined,
									)}
								>
									<span className="sr-only">Loading column</span>
									<span aria-hidden="true" className="h-4 w-full rounded-full bg-darknavy/10" />
								</div>
							) : (
								<div
									className={joinClasses(
										"flex min-w-0 items-center gap-1.5",
										isCenteredHeader(header)
											? "justify-center"
											: undefined,
									)}
								>
									{enableColumnReorder ? (
										<span
											draggable
											onDragStart={(event) => {
												event.dataTransfer.effectAllowed = "move";
												event.dataTransfer.setData("text/plain", header.column.id);
												setDraggedColumnId(header.column.id);
												setDropIndicator(null);
											}}
											className="inline-flex h-6 w-5 shrink-0 cursor-grab items-center justify-center rounded bg-darknavy/5 text-darknavy/65 transition hover:bg-skyblue/10 hover:text-darknavy active:cursor-grabbing group-hover:text-darknavy"
											title="Drag column"
										>
											<GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
										</span>
									) : null}
									{header.column.getCanSort() ? (
										<ModuleTableSortButton
											header={header}
											align={isCenteredHeader(header) ? "center" : "left"}
										/>
									) : (
										<span
											title={getHeaderTitle(header)}
											className={joinClasses(
												"block min-w-0 max-w-full truncate",
												isCenteredHeader(header) ? "text-center" : "text-left",
											)}
										>
											{flexRender(
												header.column.columnDef.header,
												header.getContext(),
											)}
										</span>
									)}
								</div>
							)}
							{enableColumnResizing && !isLoading && !header.isPlaceholder && header.column.getCanResize() && (
								<div
									role="separator"
									aria-orientation="vertical"
									aria-label={`Resize ${getHeaderTitle(header) ?? header.column.id}`}
									aria-valuenow={displayColumnSizing?.[header.column.id] ?? header.column.getSize()}
									tabIndex={0}
									title="Drag to resize. Double-click to reset width."
									onMouseDown={(event) => startResize(header, event)}
									onTouchStart={(event) => startResize(header, event)}
									onDoubleClick={() => header.column.resetSize()}
									onClick={(event) => event.stopPropagation()}
									onKeyDown={(event) => {
										if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
										event.preventDefault();
										event.stopPropagation();
										const minSize = header.column.columnDef.minSize ?? 20;
										const maxSize = header.column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER;
										const currentWidth = displayColumnSizing?.[header.column.id] ?? header.column.getSize();
										const width = Math.max(minSize, Math.min(maxSize, currentWidth + (event.key === "ArrowRight" ? 10 : -10)));
										table.setColumnSizing((current) => ({ ...current, ...displayColumnSizing, [header.column.id]: width }));
									}}
									className="absolute inset-y-0 right-0 z-10 w-2 cursor-col-resize touch-none select-none border-r-2 border-darknavy/15 hover:border-skyblue focus-visible:border-skyblue focus-visible:outline-none"
								/>
							)}
						</th>
					))}
				</tr>
			))}
		</thead>
	);
}

function getAutoScrollStep(
	overlap: number,
	edgeThreshold: number,
	maxStep: number,
) {
	const ratio = Math.max(0, Math.min(1, overlap / edgeThreshold));

	return Math.max(4, Math.round(maxStep * ratio));
}

function isCenteredHeader<TData>(header: Header<TData, unknown>) {
	return isColumnHeaderCentered(header);
}

function ModuleTableSortButton<TData>({
	align,
	header,
}: {
	align: "center" | "left";
	header: Header<TData, unknown>;
}) {
	const sortDirection = header.column.getIsSorted();
	const SortIcon =
		sortDirection === "asc"
			? ArrowUp
			: sortDirection === "desc"
				? ArrowDown
				: ArrowUpDown;
	const sortLabel =
		sortDirection === "asc"
			? "Sorted ascending"
			: sortDirection === "desc"
				? "Sorted descending"
				: "Sort column";

	return (
		<button
			type="button"
			onClick={header.column.getToggleSortingHandler()}
			aria-label={sortLabel}
			title={getHeaderTitle(header)}
			className={joinClasses(
				"inline-flex min-w-0 max-w-full items-center gap-2 overflow-hidden rounded-md transition hover:text-darknavy focus-visible:outline-none focus-visible:ring-2",
				align === "center" ? "justify-center text-center" : "text-left",
				moduleAccentClassNames.focusRing,
			)}
		>
			<span
				className={joinClasses(
					"min-w-0 truncate",
					align === "center" ? "text-center" : "text-left",
				)}
			>
				{flexRender(header.column.columnDef.header, header.getContext())}
			</span>
			<SortIcon
				className={joinClasses(
					"h-3.5 w-3.5 shrink-0",
					sortDirection
						? moduleAccentClassNames.iconText
						: "text-darknavy/45",
				)}
				aria-hidden="true"
			/>
		</button>
	);
}

function getHeaderTitle<TData>(header: Header<TData, unknown>) {
	const value = header.column.columnDef.header;

	if (typeof value === "string" || typeof value === "number") {
		return String(value);
	}

	return undefined;
}
