import type { Row } from "@tanstack/react-table";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function EmployeeCashAdvanceLimitTableRow({
  row,
  value,
  isDirty,
  isSaving,
  onValueChange,
  onSave,
}: {
  row: Row<EmployeeCashAdvanceLimit>;
  value: string;
  isDirty: boolean;
  isSaving: boolean;
  onValueChange: (value: string) => void;
  onSave: () => void;
}) {
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <td
          key={cell.id}
          className={`px-4 py-3 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}
        >
          {cell.column.id === "limit" ? (
            <MoneyNumberField
              aria-label={`${row.original.name} Cash Advance limit`}
              className={`${ModuleInputDefaultClassName} text-right`}
              value={value}
              showZero={value.trim() !== ""}
              placeholder="No limit set"
              disabled={isSaving}
              onValueChange={onValueChange}
            />
          ) : cell.column.id === "actions" ? (
            <button
              type="button"
              aria-label={`Save ${row.original.name}'s Cash Advance limit`}
              className={moduleHeaderActionClassNames.primary}
              disabled={!isDirty || isSaving}
              onClick={onSave}
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
          ) : (
            <span className="block truncate" title={String(cell.getValue() ?? "")}>
              {String(cell.getValue() ?? "")}
            </span>
          )}
        </td>
      ))}
    </tr>
  );
}
