import type { Row } from "@tanstack/react-table";
import type { ComponentProps } from "react";
import type { CreditDebitMaintenanceRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceTypes";
import { CreditDebitMaintenanceRecordActions } from "@gr8books/frontend/products/books/ui/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceRecordActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function CreditDebitMaintenanceTableRow({ row, ...actions }: { row: Row<CreditDebitMaintenanceRecord> } & Omit<ComponentProps<typeof CreditDebitMaintenanceRecordActions>, "record">) {
  return <tr className="module-table-row">{row.getVisibleCells().map(cell => <td key={cell.id} className={`px-4 py-4 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta)}`}>
    {cell.column.id === "actions" ? <CreditDebitMaintenanceRecordActions record={row.original} {...actions} /> : cell.column.id === "status" ? <ModuleStatusBadge status={row.original.status} /> : <span className={cell.column.id === "memoType" ? "font-medium" : "text-darknavy/75"}>{String(cell.getValue() ?? "")}</span>}
  </td>)}</tr>;
}
