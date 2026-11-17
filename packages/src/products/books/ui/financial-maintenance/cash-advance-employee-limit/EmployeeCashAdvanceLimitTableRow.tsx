import type { Row } from "@tanstack/react-table";
import { Check } from "lucide-react";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function EmployeeCashAdvanceLimitTableRow({
  row,
  canEdit,
  value,
  isDirty,
  isSaving,
  onValueChange,
  onDiscard,
  onSave,
}: {
  row: Row<EmployeeCashAdvanceLimit>;
  canEdit: boolean;
  value: string;
  isDirty: boolean;
  isSaving: boolean;
  onValueChange: (value: string) => void;
  onDiscard: () => void;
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
              disabled={isSaving || !canEdit}
              onValueChange={onValueChange}
            />
          ) : cell.column.id === "actions" && canEdit ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                aria-label={`Discard changes to ${row.original.name}'s Cash Advance limit`}
                className={`${moduleHeaderActionClassNames.secondary} disabled:cursor-default disabled:opacity-50`}
                disabled={!isDirty || isSaving}
                onClick={onDiscard}
              >
                Discard
              </button>
              <button
                type="button"
                aria-label={
                  isSaving
                    ? `Saving ${row.original.name}'s Cash Advance limit`
                    : isDirty
                      ? `Save ${row.original.name}'s Cash Advance limit`
                      : `${row.original.name}'s Cash Advance limit is saved`
                }
                className={`${
                  isDirty || isSaving
                    ? `${moduleHeaderActionClassNames.primary} module-settings-save-button`
                    : `${moduleHeaderActionClassNames.secondary} module-settings-saved-button`
                } disabled:cursor-default`}
                disabled={!isDirty || isSaving}
                onClick={onSave}
              >
                {!isDirty && !isSaving && <Check className="h-4 w-4" aria-hidden="true" />}
                {isSaving ? "Saving..." : isDirty ? "Save" : "Saved"}
              </button>
            </div>
          ) : cell.column.id === "actions" ? null : (
            <span className="block truncate" title={String(cell.getValue() ?? "")}>
              {String(cell.getValue() ?? "")}
            </span>
          )}
        </td>
      ))}
    </tr>
  );
}
