import type { Row } from "@tanstack/react-table";
import { Check, UserPen, X } from "lucide-react";
import type { EmployeeCashAdvanceLimitEditing } from "@gr8books/frontend/products/books/hooks/financial-maintenance/cash-advance-employee-limit/useEmployeeCashAdvanceLimitEditing";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import {
  ModuleTableActionButton,
  ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatMoneyNumberDisplayValue } from "@gr8books/frontend/shared/utils/money.util";

export function EmployeeCashAdvanceLimitTableRow({
  row,
  canEdit,
  canEditEmployee,
  onEditEmployee,
  editing,
}: {
  row: Row<EmployeeCashAdvanceLimit>;
  canEdit: boolean;
  canEditEmployee: boolean;
  onEditEmployee: (employee: EmployeeCashAdvanceLimit) => void;
  editing: EmployeeCashAdvanceLimitEditing;
}) {
  const employee = row.original;
  const isSelected = editing.selectedIds.has(employee.id);
  const isEditing = canEdit && editing.isEditing(employee.id);
  const isSaving = editing.savingIds.has(employee.id);
  const error = editing.rowErrors[employee.id];
  const editText = editing.editingTexts[employee.id] ?? "";

  return (
    <tr className={joinClasses("module-table-row", isSelected ? "bg-skyblue/10" : isEditing ? "bg-citron/10" : undefined)}>
      {row.getVisibleCells().map((cell) => (
        <td
          key={cell.id}
          className={`px-4 py-2 align-middle text-sm text-darknavy ${cell.column.id === "limit" ? "text-left" : ""} ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}
        >
          {cell.column.id === "select" ? (
            <input
              type="checkbox"
              checked={isSelected}
              disabled={editing.isApplying}
              onChange={(event) => editing.toggleSelected(employee.id, event.target.checked)}
              aria-label={`Select ${employee.name}`}
              className="mx-auto my-0 block h-4 w-4 accent-darknavy"
            />
          ) : cell.column.id === "limit" ? (
            isEditing ? (
              <div className="grid justify-items-start gap-1">
                <MoneyNumberField
                  autoFocus
                  aria-label={`Cash Advance limit for ${employee.name}`}
                  aria-invalid={Boolean(error)}
                  value={editText}
                  showZero={editText.trim() !== ""}
                  disabled={isSaving}
                  placeholder="No limit set"
                  onValueChange={(value) => editing.setEditText(employee.id, value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void editing.saveRow(employee);
                    } else if (event.key === "Escape") {
                      editing.cancelEdit(employee.id);
                    }
                  }}
                  className={joinClasses(
                    "h-9 w-full max-w-48 rounded-md border bg-white px-3 text-right text-sm text-darknavy outline-none transition placeholder:text-darknavy/40 focus:ring-2",
                    error
                      ? "border-coralpink/60 focus:ring-coralpink/15"
                      : "border-darknavy/25 focus:border-darknavy focus:ring-darknavy/10",
                  )}
                />
                {error ? <span className="text-xs text-coralpink">{error}</span> : null}
              </div>
            ) : (
              <span>{employee.limit === null ? "No limit set" : formatMoneyNumberDisplayValue(employee.limit)}</span>
            )
          ) : cell.column.id === "actions" ? (
            <ModuleTableActions className="w-full flex-nowrap !justify-center">
              {isEditing ? (
                <>
                  <ModuleTooltip position="top" title="Save">
                    <ModuleTableActionButton
                      variant="active"
                      icon={Check}
                      isLoading={isSaving}
                      disabled={isSaving}
                      label={`Save ${employee.name}'s limit`}
                      onClick={() => void editing.saveRow(employee)}
                    />
                  </ModuleTooltip>
                  <ModuleTooltip position="top" title="Discard">
                    <ModuleTableActionButton
                      variant="cancel"
                      icon={X}
                      disabled={isSaving}
                      label={`Discard changes to ${employee.name}'s limit`}
                      onClick={() => editing.cancelEdit(employee.id)}
                    />
                  </ModuleTooltip>
                </>
              ) : (
                <>
                  {canEdit && (
                    <ModuleTooltip position="top" title="Edit Limit">
                      <ModuleTableActionButton
                        variant="edit"
                        disabled={editing.isApplying}
                        label={`Edit ${employee.name}'s limit`}
                        onClick={() => editing.startEdit(employee)}
                      />
                    </ModuleTooltip>
                  )}
                  {canEditEmployee && (
                    <ModuleTooltip align="end" position="top" title="Edit Employee">
                      <ModuleTableActionButton
                        variant="neutral"
                        icon={UserPen}
                        label={`Edit employee ${employee.name}`}
                        onClick={() => onEditEmployee(employee)}
                      />
                    </ModuleTooltip>
                  )}
                </>
              )}
            </ModuleTableActions>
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
