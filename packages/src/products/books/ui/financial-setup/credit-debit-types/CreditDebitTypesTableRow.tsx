import type { Row } from "@tanstack/react-table";
import type { ComponentProps } from "react";
import type { CreditDebitTypesRecord } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { CreditDebitTypesRecordActions } from "@gr8books/frontend/products/books/ui/financial-setup/credit-debit-types/CreditDebitTypesRecordActions";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { getColumnMetaClassName } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function CreditDebitTypesTableRow({ row, ...actions }: { row: Row<CreditDebitTypesRecord> } & Omit<ComponentProps<typeof CreditDebitTypesRecordActions>, "record">) {
  return <tr className="module-table-row">{row.getVisibleCells().map(cell => <td key={cell.id} className={`px-4 py-4 align-middle text-sm text-darknavy ${getColumnMetaClassName(cell.column.columnDef.meta)}`}>
    {cell.column.id === "actions" ? <CreditDebitTypesRecordActions record={row.original} {...actions} /> : cell.column.id === "status" ? <ModuleStatusBadge status={row.original.status} /> : <span className={cell.column.id === "memoType" ? "font-medium" : "text-darknavy/75"}>{String(cell.getValue() ?? "")}</span>}
  </td>)}</tr>;
}
