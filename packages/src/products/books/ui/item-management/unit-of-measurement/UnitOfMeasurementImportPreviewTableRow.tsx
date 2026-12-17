"use client";

import { UnitOfMeasurementImportFieldOrder, UnitOfMeasurementQuantityModeOptions } from "@gr8books/frontend/products/books/constants/item-management/unit-of-measurement/UnitOfMeasurementConstants";
import { ModuleImportPreviewRowCells } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportPreviewRowCells";
import { unitOfMeasurementImportRowHasErrors } from "@gr8books/frontend/products/books/data/item-management/unit-of-measurement/UnitOfMeasurementData";
import type {
	UnitOfMeasurementImportColumnId,
	UnitOfMeasurementImportPreviewRow,
} from "@gr8books/frontend/products/books/types/item-management/unit-of-measurement/UnitOfMeasurementTypes";
import {
	ModuleImportEditableCell,
	ModuleImportEditableSelect,
	ModuleImportRowNumberCell,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function UnitOfMeasurementImportPreviewTableRow({
	fields,
	row,
	isSelected,
	onUpdateCell,
	onPasteCell,
	onMoveRow,
	onToggleSelected,
}: {
	fields: UnitOfMeasurementImportColumnId[];
	row: UnitOfMeasurementImportPreviewRow;
	isSelected: boolean;
	onUpdateCell: (
		rowId: string,
		field: UnitOfMeasurementImportColumnId,
		value: string,
	) => void;
	onPasteCell: (
		rowId: string,
		field: UnitOfMeasurementImportColumnId,
		text: string,
	) => void;
	onToggleSelected: (rowId: string, isSelected: boolean) => void;
	onMoveRow: (
		sourceRowId: string,
		targetRowId: string,
		position: "before" | "after",
	) => void;
}) {
	const stickyCellBackground = isSelected
		? "bg-skyblue/10"
		: unitOfMeasurementImportRowHasErrors(row)
			? "bg-coralpink/[0.025]"
			: "bg-white";

	return (
		<>
			<tr
				className={
					isSelected
						? "bg-skyblue/10"
						: unitOfMeasurementImportRowHasErrors(row)
							? "bg-coralpink/[0.025]"
							: undefined
				}
			>
				<td
					className={joinClasses(
						"module-import-selection-column sticky left-0 z-20 text-center",
						stickyCellBackground,
					)}
				>
					<div className="flex items-center justify-center">
						<input
							type="checkbox"
							checked={isSelected}
							onClick={(event) => event.stopPropagation()}
							onChange={(event) =>
								onToggleSelected(row.id, event.target.checked)
							}
							aria-label={`Select row ${row.rowNumber}`}
							className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
						/>
					</div>
				</td>
				<ModuleImportRowNumberCell
					rowId={row.id}
					rowNumber={row.rowNumber}
					onMoveRow={onMoveRow}
				/>
				<ModuleImportPreviewRowCells defaultFieldOrder={UnitOfMeasurementImportFieldOrder} fieldOrder={fields} backgroundClassName={stickyCellBackground}>
				<td
					className={joinClasses(
						"module-import-first-data-column sticky z-10 px-3 py-2 align-middle",
						stickyCellBackground,
					)}
				>
					<ModuleImportEditableCell
						value={row.record.name}
						errors={row.cellErrors.name}
						warnings={row.cellWarnings.name}
						onChange={(value) =>
							onUpdateCell(row.id, "name", value)
						}
						onPaste={(text) => onPasteCell(row.id, "name", text)}
					/>
				</td>
				<td className="px-3 py-2 align-middle">
					<ModuleImportEditableCell
						value={row.record.symbol}
						errors={row.cellErrors.symbol}
						warnings={row.cellWarnings.symbol}
						onChange={(value) =>
							onUpdateCell(row.id, "symbol", value)
						}
						onPaste={(text) => onPasteCell(row.id, "symbol", text)}
					/>
				</td>
				<td className="px-3 py-2 align-middle">
					<ModuleImportEditableSelect
						value={row.record.quantityMode}
						errors={row.cellErrors.quantityMode}
						warnings={row.cellWarnings.quantityMode}
						options={UnitOfMeasurementQuantityModeOptions.map(
							(option) => option.value,
						)}
						onChange={(value) =>
							onUpdateCell(row.id, "quantityMode", value)
						}
						onPaste={(text) =>
							onPasteCell(row.id, "quantityMode", text)
						}
					/>
				</td>
				</ModuleImportPreviewRowCells>
			</tr>
			{row.rowErrors.length > 0 ? (
				<tr
					className={
						isSelected ? "bg-skyblue/10" : "bg-coralpink/[0.025]"
					}
				>
					<td />
					<td />
					<td
						colSpan={fields.length}
						className="px-3 pb-3 text-xs font-semibold text-coralpink"
					>
						{row.rowErrors.join(" ")}
					</td>
				</tr>
			) : null}
		</>
	);
}
