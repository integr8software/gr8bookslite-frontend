import { ModuleImportPreviewRowCells } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportPreviewRowCells";
import { CollectionTypeImportFieldOrder } from "@gr8books/frontend/products/books/constants/financial-maintenance/collection-type/CollectionTypeConstants";
import { CollectionTypeTypeOptions } from "@gr8books/frontend/products/books/constants/financial-maintenance/collection-type/CollectionTypeConstants";
import {
  CollectionTypeImportRowHasErrors,
  getCollectionTypeTypeLabel,
} from "@gr8books/frontend/products/books/data/financial-maintenance/collection-type/CollectionTypeData";
import type {
  CollectionTypeImportColumnId,
  CollectionTypeImportPreviewRow,
} from "@gr8books/frontend/products/books/types/financial-maintenance/collection-type/CollectionTypeTypes";
import {
  ModuleImportEditableCell,
  ModuleImportEditableSelect,
  ModuleImportRowNumberCell,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function CollectionTypeImportPreviewTableRow({
  fields,
  isSelected,
  onMoveRow,
  onPasteCell,
  onToggleSelected,
  onUpdateCell,
  row,
}: {
  fields: CollectionTypeImportColumnId[];
  isSelected: boolean;
  onMoveRow: (sourceRowId: string, targetRowId: string, position: "before" | "after") => void;
  onPasteCell: (rowId: string, field: CollectionTypeImportColumnId, text: string) => void;
  onToggleSelected: (rowId: string, isSelected: boolean) => void;
  onUpdateCell: (rowId: string, field: CollectionTypeImportColumnId, value: string) => void;
  row: CollectionTypeImportPreviewRow;
}) {
  const hasErrors = CollectionTypeImportRowHasErrors(row);
  const stickyCellBackground = isSelected ? "bg-skyblue/10" : hasErrors ? "bg-coralpink/[0.025]" : "bg-white";
  const typeOptions = CollectionTypeTypeOptions.map((option) => option.value);

  return (
    <>
      <tr className={isSelected ? "bg-skyblue/10" : hasErrors ? "bg-coralpink/[0.025]" : undefined}>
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
        <ModuleImportPreviewRowCells defaultFieldOrder={CollectionTypeImportFieldOrder} fieldOrder={fields} backgroundClassName={stickyCellBackground}>
        <td className={joinClasses("module-import-first-data-column sticky z-10 px-3 py-2 align-middle", stickyCellBackground)}>
          <ModuleImportEditableCell
            value={row.collectionType.collectionTypeName}
            errors={row.cellErrors.collectionTypeName}
            onChange={(value) => onUpdateCell(row.id, "collectionTypeName", value)}
            onPaste={(text) => onPasteCell(row.id, "collectionTypeName", text)}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <ModuleImportEditableCell
            value={row.collectionType.description}
            errors={row.cellErrors.description}
            onChange={(value) => onUpdateCell(row.id, "description", value)}
            onPaste={(text) => onPasteCell(row.id, "description", text)}
          />
        </td>
        <td className="px-3 py-2 align-middle">
          <label className="sr-only">{getCollectionTypeTypeLabel(row.collectionType.type)}</label>
          <ModuleImportEditableSelect
            value={row.collectionType.type}
            errors={row.cellErrors.type}
            options={typeOptions}
            getOptionLabel={getCollectionTypeTypeLabel}
            onChange={(value) => onUpdateCell(row.id, "type", value)}
            onPaste={(text) => onPasteCell(row.id, "type", text)}
          />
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
