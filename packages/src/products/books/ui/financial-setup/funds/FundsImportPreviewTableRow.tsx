import type {
  FundImportLookups,
  FundsImportColumnId,
  FundsImportPreviewRow,
} from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsImportTypes";
import { formatFundImportOption } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundsImportLookupData";
import { fundsImportRowHasErrors } from "@gr8books/frontend/products/books/validations/financial-setup/funds/FundsImportValidation";
import {
  ModuleImportEditableCell,
  ModuleImportEditableSelect,
  ModuleImportRowNumberCell,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function FundsImportPreviewTableRow({
  fields,
  lookups,
  isSelected,
  onMoveRow,
  onPasteCell,
  onToggleSelected,
  onUpdateCell,
  row,
}: {
  fields: FundsImportColumnId[];
  lookups: FundImportLookups;
  isSelected: boolean;
  onMoveRow: (source: string, target: string, position: "before" | "after") => void;
  onPasteCell: (id: string, field: FundsImportColumnId, text: string) => void;
  onToggleSelected: (id: string, checked: boolean) => void;
  onUpdateCell: (id: string, field: FundsImportColumnId, value: string) => void;
  row: FundsImportPreviewRow;
}) {
  const hasErrors = fundsImportRowHasErrors(row);
  const background = isSelected ? "bg-skyblue/10" : hasErrors ? "bg-coralpink/[0.025]" : "bg-white";
  const values = row.values;
  return (
    <>
      <tr className={background} data-invalid={hasErrors ? "true" : undefined}>
        <td className={joinClasses("module-import-selection-column sticky left-0 z-20 text-center", background)}>
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(event) => onToggleSelected(row.id, event.target.checked)}
            aria-label={`Select row ${row.rowNumber}`}
            className="h-4 w-4 rounded border-darknavy/20 text-skyblue"
          />
        </td>
        <ModuleImportRowNumberCell rowId={row.id} rowNumber={row.rowNumber} onMoveRow={onMoveRow} />
        {fields.map((field, index) => {
          const onChange = (value: string) => onUpdateCell(row.id, field, value);
          const onPaste = (text: string) => onPasteCell(row.id, field, text);
          const options = field === "classification" ? ["PETTY_CASH", "REVOLVING_FUND"] : field === "accountingMethod" ? ["IMPREST", "FLUCTUATING"] : undefined;
          const candidates = row.lookupSuggestions?.[field];
          const suggestions = (candidates ?? lookups[field])?.slice(0, 50).map((option) => ({
            value: formatFundImportOption(option), label: option.name,
          }));
          return (
            <td
              key={field}
              className={joinClasses("px-3 py-2 align-middle", index === 0 && `module-import-first-data-column sticky z-10 ${background}`)}
            >
              {options ? (
                <ModuleImportEditableSelect
                  value={values[field]}
                  options={options}
                  getOptionLabel={(option) => ({ PETTY_CASH: "Petty Cash Fund", REVOLVING_FUND: "Revolving Fund", IMPREST: "Imprest", FLUCTUATING: "Fluctuating" })[option] ?? option}
                  errors={row.cellErrors[field]}
                  onChange={onChange}
                  onPaste={onPaste}
                />
              ) : (
                <>
                  <ModuleImportEditableCell
                    commitOnBlur={Boolean(lookups[field])}
                    value={values[field]}
                    errors={row.cellErrors[field]}
                    suggestions={suggestions}
                    onChange={onChange}
                    onPaste={onPaste}
                  />
                  {candidates && candidates.length > 0 && (
                    <select
                      aria-label={`Suggestions for ${field} in row ${row.rowNumber}`}
                      className="mt-1 w-full rounded border border-darknavy/15 bg-white px-2 py-1 text-xs"
                      value=""
                      onChange={(event) => onChange(event.target.value)}
                    >
                      <option value="" disabled>Select matching record</option>
                      {candidates.map((option) => (
                        <option key={option.id} value={formatFundImportOption(option)}>{formatFundImportOption(option)}</option>
                      ))}
                    </select>
                  )}
                </>
              )}
            </td>
          );
        })}
      </tr>
      {row.rowErrors.length > 0 && (
        <tr className={background}>
          <td />
          <td />
          <td colSpan={fields.length} className="px-3 pb-3 text-xs font-semibold text-coralpink">
            {row.rowErrors.join(" ")}
          </td>
        </tr>
      )}
    </>
  );
}
