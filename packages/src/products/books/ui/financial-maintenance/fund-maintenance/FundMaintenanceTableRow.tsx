import type { Row } from "@tanstack/react-table";
import { FundStatusLabels } from "@gr8books/frontend/products/books/constants/financial-maintenance/fund-maintenance/FundMaintenanceConstants";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTableActionButton, ModuleTableActions } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function FundMaintenanceTableRow({
  row,
  canEdit,
  onView,
  onEdit,
  onToggleStatus,
}: {
  row: Row<Fund>;
  canEdit: boolean;
  onView: (fund: Fund) => void;
  onEdit: (fund: Fund) => void;
  onToggleStatus: (fund: Fund) => void;
}) {
  const fund = row.original;
  // Only an active fund can be suspended and only a suspended fund reactivated.
  const canToggle = canEdit && (fund.status === "ACTIVE" || fund.status === "SUSPENDED");
  return (
    <tr className="module-table-row">
      {row.getVisibleCells().map((cell) => (
        <td key={cell.id} className={`px-4 py-3 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta) ?? ""}`}>
          {cell.column.id === "actions" ? (
            <ModuleTableActions className="w-full min-w-max flex-nowrap !justify-center">
              <ModuleTableActionButton variant="view" label={`View ${fund.fundName}`} onClick={() => onView(fund)} />
              {canEdit && fund.status !== "CLOSED" && (
                <ModuleTableActionButton variant="edit" label={`Edit ${fund.fundName}`} onClick={() => onEdit(fund)} />
              )}
              {canToggle && (
                <ModuleTableActionButton
                  variant={fund.status === "ACTIVE" ? "inactive" : "active"}
                  label={`${fund.status === "ACTIVE" ? "Suspend" : "Reactivate"} ${fund.fundName}`}
                  onClick={() => onToggleStatus(fund)}
                />
              )}
            </ModuleTableActions>
          ) : cell.column.id === "status" ? (
            <ModuleStatusBadge status={FundStatusLabels[fund.status]} />
          ) : cell.column.id === "authorizedAmount" || cell.column.id === "availableAmount" ? (
            formatCurrency(fund[cell.column.id] ?? 0, fund.currencyCode)
          ) : cell.column.id === "createdAt" || cell.column.id === "updatedAt" ? (
            formatDateTime(fund[cell.column.id] ?? undefined, { emptyValue: "", locale: "en-US" })
          ) : (
            <span className={`block truncate ${cell.column.id === "fundName" ? "font-medium" : ""}`} title={String(cell.getValue() ?? "")}>
              {String(cell.getValue() ?? "")}
            </span>
          )}
        </td>
      ))}
    </tr>
  );
}
