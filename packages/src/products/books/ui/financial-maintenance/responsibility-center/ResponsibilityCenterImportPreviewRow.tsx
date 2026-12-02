"use client";

import { ResponsibilityCenterStatusOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/responsibility-center/ResponsibilityCenterConstants";
import { responsibilityCenterImportRowHasErrors } from "@gr8books/frontend/products/books/data/financial-maintenance/responsibility-center/ResponsibilityCenterImportData";
import type { ResponsibilityCenterImportField, ResponsibilityCenterImportRow } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import { ModuleImportEditableCell, ModuleImportEditableSelect, ModuleImportRowNumberCell } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function ResponsibilityCenterImportPreviewRow({ row, fields, selected, onUpdate, onPasteCell, onToggle, onMoveRow }: {
  row: ResponsibilityCenterImportRow;
  fields: readonly ResponsibilityCenterImportField[];
  selected: boolean;
  onUpdate: (rowId: string, field: ResponsibilityCenterImportField, value: string) => void;
  onPasteCell: (rowId: string, field: ResponsibilityCenterImportField, text: string) => void;
  onToggle: (rowId: string, selected: boolean) => void;
  onMoveRow: (sourceRowId: string, targetRowId: string, position: "before" | "after") => void;
}) {
  const background = selected ? "bg-skyblue/10" : responsibilityCenterImportRowHasErrors(row) ? "bg-coralpink/[0.025]" : "bg-white";
  return <>
    <tr className={background}>
      <td className={joinClasses("module-import-selection-column sticky left-0 z-20 text-center", background)}>
        <input type="checkbox" checked={selected} onChange={(event) => onToggle(row.id, event.target.checked)} aria-label={`Select row ${row.rowNumber}`} className="h-4 w-4 rounded border-darknavy/20 text-skyblue" />
      </td>
      <ModuleImportRowNumberCell rowId={row.id} rowNumber={row.rowNumber} onMoveRow={onMoveRow} />
      {fields.map((field, index) => <td key={field} className={joinClasses("px-3 py-2 align-middle", index === 0 && "module-import-first-data-column sticky z-10", index === 0 && background)}>
        {field === "status" ? <ModuleImportEditableSelect
          value={row.values.status}
          errors={row.cellErrors.status}
          options={ResponsibilityCenterStatusOptions}
          onChange={(value) => onUpdate(row.id, field, value)}
          onPaste={(text) => onPasteCell(row.id, field, text)}
        /> : <ModuleImportEditableCell
          value={row.values[field]}
          errors={row.cellErrors[field]}
          onChange={(value) => onUpdate(row.id, field, value)}
          onPaste={(text) => onPasteCell(row.id, field, text)}
        />}
      </td>)}
    </tr>
    {row.rowErrors.length > 0 ? <tr className={background}><td /><td /><td colSpan={fields.length} className="px-3 pb-3 text-xs font-semibold text-coralpink">{row.rowErrors.join(" ")}</td></tr> : null}
  </>;
}
