import {
  CreditDebitMemoKindOptions,
  CreditDebitTypesStatusOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import type {
  CreditDebitTypesImportColumnId,
  CreditDebitTypesImportPreviewRow,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import type { PostingAccountLookupOption } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsLookupTypes";
import { creditDebitTypesImportRowHasErrors } from "@gr8books/frontend/products/books/validations/financial-setup/credit-debit-types/CreditDebitTypesImportValidation";
import {
  ModuleImportEditableCell,
  ModuleImportEditableSelect,
  ModuleImportRowNumberCell,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function CreditDebitTypesImportPreviewTableRow({
  fields,
  accountOptions,
  isSelected,
  onMoveRow,
  onPasteCell,
  onToggleSelected,
  onUpdateCell,
  row,
}: {
  fields: CreditDebitTypesImportColumnId[];
  accountOptions: PostingAccountLookupOption[];
  isSelected: boolean;
  onMoveRow: (source: string, target: string, position: "before" | "after") => void;
  onPasteCell: (id: string, field: CreditDebitTypesImportColumnId, text: string) => void;
  onToggleSelected: (id: string, checked: boolean) => void;
  onUpdateCell: (id: string, field: CreditDebitTypesImportColumnId, value: string) => void;
  row: CreditDebitTypesImportPreviewRow;
}) {
  const hasErrors = creditDebitTypesImportRowHasErrors(row);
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
          const options =
            field === "memoKind" ? CreditDebitMemoKindOptions : field === "status" ? CreditDebitTypesStatusOptions : undefined;
          const suggestions =
            field === "accountCode" || field === "accountTitle"
              ? accountOptions
                  .filter(
                    (account) =>
                      !values[field] ||
                      [account.accountCode, account.accountTitle].some((part) => part.toLowerCase().includes(values[field].toLowerCase())),
                  )
                  .slice(0, 30)
                  .map((account) => ({
                    value: field === "accountCode" ? account.accountCode : account.accountTitle,
                    label: field === "accountCode" ? account.accountTitle : account.accountCode,
                  }))
              : undefined;
          return (
            <td
              key={field}
              className={joinClasses("px-3 py-2 align-middle", index === 0 && `module-import-first-data-column sticky z-10 ${background}`)}
            >
              {options ? (
                <ModuleImportEditableSelect
                  value={values[field]}
                  options={options}
                  errors={row.cellErrors[field]}
                  onChange={onChange}
                  onPaste={onPaste}
                />
              ) : (
                <ModuleImportEditableCell
                  commitOnBlur={field === "accountCode" || field === "accountTitle"}
                  value={values[field]}
                  errors={row.cellErrors[field]}
                  suggestions={suggestions}
                  onChange={onChange}
                  onPaste={onPaste}
                />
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
