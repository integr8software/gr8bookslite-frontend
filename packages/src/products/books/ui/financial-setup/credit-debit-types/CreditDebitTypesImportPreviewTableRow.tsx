import { ModuleImportPreviewRowCells } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportPreviewRowCells";
import {
  CreditDebitMemoKindOptions,
  CreditDebitTypesImportFieldOrder,
  CreditDebitTypesStatusOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import { creditDebitTypesImportRowHasErrors } from "@gr8books/frontend/products/books/data/financial-setup/credit-debit-types/CreditDebitTypesData";
import type {
  CreditDebitTypesImportAccount,
  CreditDebitTypesImportColumnId,
  CreditDebitTypesImportPreviewRow,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import {
  ModuleImportEditableCell,
  ModuleImportEditableSelect,
  ModuleImportRowNumberCell,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function CreditDebitTypesImportPreviewTableRow({
  accountOptions,
  fields,
  isSelected,
  onMoveRow,
  onPasteCell,
  onToggleSelected,
  onUpdateCell,
  row,
}: {
  accountOptions: CreditDebitTypesImportAccount[];
  fields: CreditDebitTypesImportColumnId[];
  isSelected: boolean;
  onMoveRow: (sourceRowId: string, targetRowId: string, position: "before" | "after") => void;
  onPasteCell: (rowId: string, field: CreditDebitTypesImportColumnId, text: string) => void;
  onToggleSelected: (rowId: string, isSelected: boolean) => void;
  onUpdateCell: (rowId: string, field: CreditDebitTypesImportColumnId, value: string) => void;
  row: CreditDebitTypesImportPreviewRow;
}) {
  const hasErrors = creditDebitTypesImportRowHasErrors(row);
  const stickyCellBackground = isSelected ? "bg-skyblue/10" : hasErrors ? "bg-coralpink/[0.025]" : "bg-white";
  const { values } = row;
  const matches = (account: CreditDebitTypesImportAccount, search: string) =>
    !search || account.accountCode.toLowerCase().includes(search.toLowerCase()) || account.accountTitle.toLowerCase().includes(search.toLowerCase());
  const codeSuggestions = accountOptions.filter((account) => matches(account, values.accountCode)).slice(0, 30).map((account) => ({ value: account.accountCode, label: account.accountTitle }));
  const titleSuggestions = accountOptions.filter((account) => matches(account, values.accountTitle)).slice(0, 30).map((account) => ({ value: account.accountTitle, label: account.accountCode }));
  const errorText = (field: CreditDebitTypesImportColumnId) =>
    row.cellErrors[field]?.length ? <p className="mt-1 text-xs text-coralpink">{row.cellErrors[field]?.join(" ")}</p> : null;
  const textCell = (field: CreditDebitTypesImportColumnId, suggestions?: { value: string; label: string }[]) => (
    <>
      <ModuleImportEditableCell
        value={values[field]}
        errors={row.cellErrors[field]}
        suggestions={suggestions}
        onChange={(value) => onUpdateCell(row.id, field, value)}
        onPaste={(text) => onPasteCell(row.id, field, text)}
      />
      {suggestions ? errorText(field) : null}
    </>
  );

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
        <ModuleImportPreviewRowCells defaultFieldOrder={CreditDebitTypesImportFieldOrder} fieldOrder={fields} backgroundClassName={stickyCellBackground}>
          <td className={joinClasses("module-import-first-data-column sticky z-10 px-3 py-2 align-middle", stickyCellBackground)}>{textCell("name")}</td>
          <td className="px-3 py-2 align-middle">
            <ModuleImportEditableSelect
              value={values.memoKind}
              errors={row.cellErrors.memoKind}
              options={CreditDebitMemoKindOptions}
              getOptionLabel={(kind) => `${kind} Memo`}
              onChange={(value) => onUpdateCell(row.id, "memoKind", value)}
              onPaste={(text) => onPasteCell(row.id, "memoKind", text)}
            />
          </td>
          <td className="px-3 py-2 align-middle">{textCell("description")}</td>
          <td className="px-3 py-2 align-middle">{textCell("accountCode", codeSuggestions)}</td>
          <td className="px-3 py-2 align-middle">{textCell("accountTitle", titleSuggestions)}</td>
          <td className="px-3 py-2 align-middle">
            <ModuleImportEditableSelect
              value={values.status}
              errors={row.cellErrors.status}
              options={CreditDebitTypesStatusOptions}
              onChange={(value) => onUpdateCell(row.id, "status", value)}
              onPaste={(text) => onPasteCell(row.id, "status", text)}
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
