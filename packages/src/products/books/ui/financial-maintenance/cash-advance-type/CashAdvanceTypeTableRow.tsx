import type { Row } from "@tanstack/react-table";
import type { CashAdvanceType } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-type/CashAdvanceTypeApi";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { formatMoneyNumberDisplayValue } from "@gr8books/frontend/shared/utils/money.util";
import { formatCashAdvanceTypeDueDateBasis } from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-type/CashAdvanceTypeConstants";

export function CashAdvanceTypeTableRow({
  row,
  canEdit,
  onView,
  onEdit,
  onToggleStatus,
}: {
  row: Row<CashAdvanceType>;
  canEdit: boolean;
  onView: (type: CashAdvanceType) => void;
  onEdit: (type: CashAdvanceType) => void;
  onToggleStatus: (type: CashAdvanceType) => void;
}) {
  const type = row.original;
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <td
          key={cell.id}
          className={`px-4 py-3 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}
        >
          {cell.column.id === "actions" ? (
            <ModuleTableActions className="w-full min-w-max flex-nowrap !justify-center">
              <ModuleTableActionButton variant="view" label={`View ${type.name}`} onClick={() => onView(type)} />
              {canEdit && <ModuleTableActionButton variant="edit" label={`Edit ${type.name}`} onClick={() => onEdit(type)} />}
              {canEdit && <ModuleTableActionButton
                variant={type.status === "ACTIVE" ? "inactive" : "active"}
                label={`${type.status === "ACTIVE" ? "Deactivate" : "Activate"} ${type.name}`}
                onClick={() => onToggleStatus(type)}
              />}
            </ModuleTableActions>
          ) : cell.column.id === "status" ? (
            <ModuleStatusBadge status={type.status === "ACTIVE" ? "Active" : "Inactive"} />
          ) : cell.column.id === "dueDateBasis" ? (
            // Blank when the type inherits the Module Settings default.
            type.dueDateBasis ? formatCashAdvanceTypeDueDateBasis(type.dueDateBasis) : ""
          ) : cell.column.id === "limit" ? (
            formatMoneyNumberDisplayValue(type.limit)
          ) : cell.column.id === "createdAt" || cell.column.id === "updatedAt" ? (
            formatDateTime(type[cell.column.id], { emptyValue: "", locale: "en-US" })
          ) : (
            <span className={`block truncate ${cell.column.id === "name" ? "font-medium" : ""}`} title={String(cell.getValue() ?? "")}>
              {String(cell.getValue() ?? "")}
            </span>
          )}
        </td>
      ))}
    </tr>
  );
}
