"use client";

import { ItemStatusOptions, ItemTypeOptions } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";

import type {
  ItemImportColumnId,
  ItemImportRow,
  ItemFormErrors,
} from "@gr8books/frontend/products/books/types/item-management/items/ItemImportTypes";
import {
  ModuleImportEditableCell,
  ModuleImportEditableSelect,
  ModuleImportRowNumberCell,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";

export function ItemImportPreviewTableRow({
  row,
  rowNumber,
  columns,
  errors,
  selected,
  disabled,
  onUpdate,
  onPaste,
  onToggle,
  onMove,
}: {
  row: ItemImportRow;
  rowNumber: number;
  columns: { id: ItemImportColumnId; label: string }[];
  errors: ItemFormErrors;
  selected: boolean;
  disabled: boolean;
  onUpdate: (id: string, field: ItemImportColumnId, value: string) => void;
  onPaste: (id: string, field: ItemImportColumnId, text: string) => void;
  onToggle: (id: string, checked: boolean) => void;
  onMove: (sourceId: string, targetId: string, position: "before" | "after") => void;
}) {
  const background = selected ? "bg-skyblue/10" : Object.keys(errors).length ? "bg-coralpink/[0.025]" : "bg-white";
  return (
    <>
      <tr className={background}>
        <td className={`module-import-selection-column sticky left-0 z-20 text-center ${background}`}>
          <input
            type="checkbox"
            checked={selected}
            disabled={disabled}
            onChange={(event) => onToggle(row.id, event.target.checked)}
            aria-label={`Select row ${rowNumber}`}
            className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
          />
        </td>
        <ModuleImportRowNumberCell rowId={row.id} rowNumber={rowNumber} disabled={disabled} onMoveRow={onMove} />
        {columns.map((column, index) => (
          <td
            key={column.id}
            className={`px-3 py-2 align-middle ${index === 0 ? `module-import-first-data-column sticky z-10 ${background}` : ""}`}
            style={index === 0 ? { left: ModuleImportFixedColumnsWidth } : undefined}
          >
            <fieldset disabled={disabled} aria-label={`Row ${rowNumber} ${column.label}`}>
              {column.id === "status" || column.id === "itemType" ? (
                <ModuleImportEditableSelect
                  value={row[column.id] ?? ""}
                  options={column.id === "status" ? ItemStatusOptions : ItemTypeOptions}
                  errors={errors[column.id] ? [errors[column.id]!] : undefined}
                  onChange={(value) => onUpdate(row.id, column.id, value)}
                  onPaste={(text) => onPaste(row.id, column.id, text)}
                />
              ) : (
                <ModuleImportEditableCell
                  value={row[column.id] ?? ""}
                  errors={errors[column.id] ? [errors[column.id]!] : undefined}
                  onChange={(value) => onUpdate(row.id, column.id, value)}
                  onPaste={(text) => onPaste(row.id, column.id, text)}
                />
              )}
            </fieldset>
          </td>
        ))}
      </tr>
      {Object.keys(errors).length > 0 ? (
        <tr className={background}>
          <td />
          <td />
          <td colSpan={columns.length} className="px-3 pb-3 text-xs font-semibold text-coralpink">
            {Object.values(errors).join(" ")}
          </td>
        </tr>
      ) : null}
    </>
  );
}
