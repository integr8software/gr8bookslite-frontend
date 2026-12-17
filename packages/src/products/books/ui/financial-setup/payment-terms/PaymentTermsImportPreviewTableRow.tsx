"use client";

import { ModuleImportPreviewRowCells } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportPreviewRowCells";
import { TermImportFieldOrder } from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";

import { PaymentTermsDatemodeOptions } from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";
import type {
  TermImportColumnId,
  TermImportPreviewRow,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import { rowHasErrors } from "@gr8books/frontend/products/books/data/financial-setup/payment-terms/PaymentTermsData";
import {
  ModuleImportEditableCell,
  ModuleImportEditableSelect,
  ModuleImportRowNumberCell,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function TermImportPreviewTableRow({
  fields,
  row,
  isSelected,
  onUpdateCell,
  onPasteCell,
  onMoveRow,
  onToggleSelected,
}: {
  fields: TermImportColumnId[];
  row: TermImportPreviewRow;
  isSelected: boolean;
  onUpdateCell: (rowId: string, field: TermImportColumnId, value: string) => void;
  onPasteCell: (rowId: string, field: TermImportColumnId, text: string) => void;
  onToggleSelected: (rowId: string, isSelected: boolean) => void;
  onMoveRow: (sourceRowId: string, targetRowId: string, position: "before" | "after") => void;
}) {
  const stickyCellBackground = isSelected ? "bg-skyblue/10" : rowHasErrors(row) ? "bg-coralpink/[0.025]" : "bg-white";

  return (
    <>
      <tr className={isSelected ? "bg-skyblue/10" : rowHasErrors(row) ? "bg-coralpink/[0.025]" : undefined}>
        <td className={joinClasses("module-import-selection-column sticky left-0 z-20 text-center", stickyCellBackground)}>
          <div className="flex items-center justify-center">
            <input
              type="checkbox"
              checked={isSelected}
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => onToggleSelected(row.id, event.target.checked)}
              aria-label={`Select row ${row.rowNumber}`}
              className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
            />
          </div>
        </td>
        <ModuleImportRowNumberCell rowId={row.id} rowNumber={row.rowNumber} onMoveRow={onMoveRow} />
        <ModuleImportPreviewRowCells defaultFieldOrder={TermImportFieldOrder} fieldOrder={fields} backgroundClassName={stickyCellBackground}>
        <td className={joinClasses("module-import-first-data-column sticky z-10 px-3 py-2 align-middle", stickyCellBackground)}>
          <ModuleImportEditableCell
            value={row.term.name}
            errors={row.cellErrors.name}
            warnings={row.cellWarnings.name}
            onChange={(value) => onUpdateCell(row.id, "name", value)}
            onPaste={(text) => onPasteCell(row.id, "name", text)}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableSelect
            value={row.term.datemode}
            errors={row.cellErrors.datemode}
            warnings={row.cellWarnings.datemode}
            options={PaymentTermsDatemodeOptions}
            onChange={(value) => onUpdateCell(row.id, "datemode", value)}
            onPaste={(text) => onPasteCell(row.id, "datemode", text)}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableCell
            type="number"
            value={row.term.period}
            errors={row.cellErrors.period}
            warnings={row.cellWarnings.period}
            onChange={(value) => onUpdateCell(row.id, "period", value)}
            onPaste={(text) => onPasteCell(row.id, "period", text)}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableCell value={row.term.description} errors={row.cellErrors.description} onChange={(value) => onUpdateCell(row.id, "description", value)} onPaste={(text) => onPasteCell(row.id, "description", text)} />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableSelect value={row.term.status} errors={row.cellErrors.status} options={["Active", "Inactive"]} onChange={(value) => onUpdateCell(row.id, "status", value)} onPaste={(text) => onPasteCell(row.id, "status", text)} />
        </td>
        </ModuleImportPreviewRowCells>
      </tr>
      {row.rowErrors.length > 0 ? (
        <tr className={isSelected ? "bg-skyblue/10" : "bg-coralpink/[0.025]"}>
          <td />
          <td />
          <td colSpan={fields.length} className="px-3 pb-3 text-xs font-semibold text-coralpink">
            {row.rowErrors.join(" ")}
          </td>
        </tr>
      ) : null}
    </>
  );
}
