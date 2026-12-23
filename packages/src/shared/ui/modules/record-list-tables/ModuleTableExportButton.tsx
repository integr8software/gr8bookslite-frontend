"use client";

import {
	useEffect,
	useRef,
	useState,
	type ComponentPropsWithoutRef,
	type CSSProperties,
	type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { Table } from "@tanstack/react-table";
import { Check, Download, FileDown, FileSpreadsheet, FileText } from "lucide-react";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { createCsv } from "@gr8books/frontend/shared/utils/csv.util";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { createXlsxWorkbook } from "@gr8books/frontend/shared/services/export/ModuleTableExportExcel";
import { createSimplePdf } from "@gr8books/frontend/shared/services/export/ModuleTableExportPdf";
import {
	createExportFileName,
	createExportRows,
	getExportColumns,
} from "@gr8books/frontend/shared/utils/table-export.util";
import type {
	ModuleTableExportColumn,
	ModuleTableExportColumnScope,
	ModuleTableExportFormat,
	ModuleTableExportScope,
} from "@gr8books/frontend/shared/types/module/module-table/ModuleTableExportTypes";
import {
	joinClasses,
	moduleAccentClassNames,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export type {
	ModuleTableExportColumn,
	ModuleTableExportColumnScope,
	ModuleTableExportFormat,
	ModuleTableExportScope,
} from "@gr8books/frontend/shared/types/module/module-table/ModuleTableExportTypes";

type ModuleTableExportButtonProps<TData> = Omit<
	ComponentPropsWithoutRef<"div">,
	"children"
> & {
	allRows: TData[];
	columns: ModuleTableExportColumn<TData>[];
	fileName?: string;
	filteredRows?: TData[];
	isFiltered?: boolean;
	label?: string;
	/** Loads the rows to export when the table holds only part of the records. Return null to cancel. */
	loadRows?: (scope: ModuleTableExportScope) => Promise<TData[] | null>;
	table?: Table<TData>;
	title?: string;
};

const ExportFormats: Array<{
	format: ModuleTableExportFormat;
	icon: typeof FileText;
	label: string;
}> = [
	{ format: "csv", icon: FileText, label: "CSV" },
	{ format: "excel", icon: FileSpreadsheet, label: "Excel" },
	{ format: "pdf", icon: FileDown, label: "PDF" },
];

const ExportScopes: Array<{ label: string; scope: ModuleTableExportScope }> = [
	{ label: "All records", scope: "all" },
	{ label: "Based on filter", scope: "filtered" },
];

export function ModuleTableExportButton<TData>({
	allRows,
	className,
	columns,
	fileName = "table-export",
	filteredRows,
	isFiltered = false,
	label = "Export",
	loadRows,
	table,
	title = "Export",
	...props
}: ModuleTableExportButtonProps<TData>) {
	const [isOpen, setIsOpen] = useState(false);
	const [columnScope, setColumnScope] =
		useState<ModuleTableExportColumnScope>("visible");
	const [recordScope, setRecordScope] = useState<ModuleTableExportScope>("all");
	const containerRef = useRef<HTMLDivElement>(null);
	const menuRef = useRef<HTMLDivElement>(null);
	const portalElement =
		typeof document === "undefined" ? null : document.body;
	const [menuStyle, setMenuStyle] = useState<CSSProperties>({
		left: 0,
		position: "fixed",
		top: 0,
		visibility: "hidden",
		width: 288,
	});
	const safeFilteredRows = filteredRows ?? allRows;
	const hasRows = allRows.length > 0 || safeFilteredRows.length > 0;
	const canExportFiltered = isFiltered && safeFilteredRows.length > 0;
	const selectedRecordScope =
		recordScope === "filtered" && canExportFiltered ? "filtered" : "all";

	useEffect(() => {
		if (!isOpen) {
			return;
		}

		function updateMenuPosition() {
			const rect = containerRef.current?.getBoundingClientRect();

			if (!rect) {
				return;
			}

			const menuWidth = 288;
			const viewportPadding = 12;
			const preferredLeft = rect.right - menuWidth;
			const maxLeft = window.innerWidth - menuWidth - viewportPadding;

			setMenuStyle({
				left: Math.max(viewportPadding, Math.min(preferredLeft, maxLeft)),
				position: "fixed",
				top: rect.bottom + 8,
				visibility: "visible",
				width: menuWidth,
			});
		}

		function handlePointerDown(event: PointerEvent) {
			const target = event.target;

			if (
				target instanceof Node &&
				!containerRef.current?.contains(target) &&
				!menuRef.current?.contains(target)
			) {
				setIsOpen(false);
			}
		}

		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				setIsOpen(false);
			}
		}

		updateMenuPosition();
		document.addEventListener("pointerdown", handlePointerDown);
		document.addEventListener("keydown", handleKeyDown);
		window.addEventListener("resize", updateMenuPosition);
		window.addEventListener("scroll", updateMenuPosition, true);

		return () => {
			document.removeEventListener("pointerdown", handlePointerDown);
			document.removeEventListener("keydown", handleKeyDown);
			window.removeEventListener("resize", updateMenuPosition);
			window.removeEventListener("scroll", updateMenuPosition, true);
		};
	}, [isOpen]);

	async function handleExport(format: ModuleTableExportFormat) {
		const loadedRows = selectedRecordScope === "all" ? allRows : safeFilteredRows;
		const exportColumns = getExportColumns({
			columnScope,
			columns,
			table,
		});
		const exportFileName = createExportFileName({
			columnScope,
			fileName,
			recordScope: selectedRecordScope,
		});

		setIsOpen(false);

		const rows = loadRows ? await loadRows(selectedRecordScope) : loadedRows;
		if (!rows) return;
		const exportRows = createExportRows(rows, exportColumns);

		if (format === "csv") {
			downloadBlob(
				new Blob([createCsv(exportRows)], {
					type: "text/csv;charset=utf-8",
				}),
				`${exportFileName}.csv`,
			);
			return;
		}

		if (format === "excel") {
			const buffer = await createXlsxWorkbook(
				exportRows,
				title,
				exportColumns.flatMap((column, index) => (column.isNumeric ? [index] : [])),
			);

			downloadBlob(
				new Blob([buffer], {
					type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
				}),
				`${exportFileName}.xlsx`,
			);
			return;
		}

		downloadBlob(
			new Blob([createSimplePdf(title, exportRows)], {
				type: "application/pdf",
			}),
			`${exportFileName}.pdf`,
		);
	}

	return (
		<div
			ref={containerRef}
			className={joinClasses("relative min-w-0", isOpen && "z-70", className)}
			{...props}
		>
			<ModuleTooltip className="w-full" title={label} position="top">
				<button
					type="button"
					aria-expanded={isOpen}
					aria-haspopup="menu"
					aria-label={label}
					disabled={!hasRows || columns.length === 0}
					onClick={() => setIsOpen((current) => !current)}
					className={joinClasses(
						"inline-flex h-12 w-full items-center justify-center rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-semibold text-darknavy/70 shadow-sm shadow-darknavy/5 transition hover:text-darknavy focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white",
						moduleAccentClassNames.hoverBorder,
						moduleAccentClassNames.hoverSoftBackground,
						moduleAccentClassNames.focusRing,
					)}
				>
					<Download className="h-4 w-4" aria-hidden="true" />
				</button>
			</ModuleTooltip>

			{isOpen && portalElement
				? createPortal(
				<div
					ref={menuRef}
					role="menu"
					style={menuStyle}
					className="z-[80] overflow-hidden rounded-lg border border-darknavy/10 bg-white text-darknavy shadow-[0_18px_50px_rgba(33,39,56,0.18)]"
				>
					<div className="border-b border-darknavy/10 px-3 py-2">
						<span className="text-xs font-bold uppercase tracking-wide text-darknavy/55">
							Export
						</span>
					</div>
					<div className="grid gap-3 p-2">
						<ExportChoiceGroup title="Records">
							{ExportScopes.map((scope) => {
								const isDisabled =
									scope.scope === "filtered" && !canExportFiltered;

								return (
									<ExportChoiceButton
										key={scope.scope}
										disabled={isDisabled}
										isSelected={selectedRecordScope === scope.scope && !isDisabled}
										label={
											scope.scope === "filtered" && !isFiltered
												? "Based on filter"
												: scope.label
										}
										description={
											scope.scope === "filtered" && !isFiltered
												? "No filter applied"
												: undefined
										}
										onClick={() => setRecordScope(scope.scope)}
									/>
								);
							})}
						</ExportChoiceGroup>
						<ExportChoiceGroup title="Columns">
							<ExportChoiceButton
								isSelected={columnScope === "visible"}
								label="Current columns"
								description="Uses column order and visibility"
								onClick={() => setColumnScope("visible")}
							/>
							<ExportChoiceButton
								isSelected={columnScope === "all"}
								label="All columns"
								onClick={() => setColumnScope("all")}
							/>
						</ExportChoiceGroup>
						<div className="grid grid-cols-3 gap-1.5 rounded-md bg-darknavy/[0.025] p-2">
							{ExportFormats.map((format) => {
								const Icon = format.icon;

								return (
									<button
										key={format.format}
										type="button"
										role="menuitem"
										onClick={() => void handleExport(format.format)}
										className={joinClasses(
											"inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-2 text-xs font-semibold text-darknavy/70 transition hover:bg-skyblue/10 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2",
											moduleAccentClassNames.focusRing,
										)}
									>
										<Icon className="h-3.5 w-3.5" aria-hidden="true" />
										{format.label}
									</button>
								);
							})}
						</div>
					</div>
				</div>,
					portalElement,
				)
				: null}
		</div>
	);
}

function ExportChoiceGroup({
	children,
	title,
}: {
	children: ReactNode;
	title: string;
}) {
	return (
		<div className="rounded-md bg-darknavy/[0.025] p-2">
			<div className="mb-1.5 text-xs font-semibold text-darknavy/55">
				{title}
			</div>
			<div className="grid gap-1">{children}</div>
		</div>
	);
}

function ExportChoiceButton({
	description,
	disabled,
	isSelected,
	label,
	onClick,
}: {
	description?: string;
	disabled?: boolean;
	isSelected: boolean;
	label: string;
	onClick: () => void;
}) {
	return (
		<button
			type="button"
			disabled={disabled}
			onClick={onClick}
			className={joinClasses(
				"flex min-h-9 items-center gap-2 rounded-md px-2 text-left text-xs font-semibold text-darknavy/70 transition hover:bg-skyblue/10 hover:text-darknavy focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent",
				moduleAccentClassNames.focusRing,
			)}
		>
			<span
				className={joinClasses(
					"inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border",
					isSelected
						? "border-skyblue bg-skyblue text-white"
						: "border-darknavy/15 bg-white text-transparent",
				)}
			>
				<Check className="h-3 w-3" aria-hidden="true" />
			</span>
			<span className="min-w-0">
				<span className="block truncate">{label}</span>
				{description ? (
					<span className="block truncate text-[0.68rem] font-medium text-darknavy/45">
						{description}
					</span>
				) : null}
			</span>
		</button>
	);
}
