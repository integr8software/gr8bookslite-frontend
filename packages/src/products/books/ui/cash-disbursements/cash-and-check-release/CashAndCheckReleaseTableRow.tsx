import Link from "next/link";
import { flexRender, type Row } from "@tanstack/react-table";
import { CashAndCheckReleaseDateColumns } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-and-check-release/CashAndCheckReleaseConstants";
import {
  DisbursementVoucherCheckStatusBadgeClassNames,
  DisbursementVoucherCheckStatusLabels,
  type DisbursementVoucherCheckAction,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCheckReleaseData";
import { MODULE_ROUTE_MAP } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import { CashAndCheckReleaseRecordActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-and-check-release/CashAndCheckReleaseRecordActions";
import type { CashAndCheckReleaseRecordDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate, formatTransactionDisplayDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function CashAndCheckReleaseTableRow({
  row,
  canUpdate,
  onAction,
}: {
  row: Row<CashAndCheckReleaseRecordDto>;
  canUpdate: boolean;
  onAction: (record: CashAndCheckReleaseRecordDto, action: DisbursementVoucherCheckAction) => void;
}) {
  const record = row.original;
  return (
    <tr className="module-table-row border-b border-darknavy/8 text-darknavy last:border-b-0">
      {row.getVisibleCells().map((cell) => {
        const id = cell.column.id;
        const value = cell.getValue();
        return (
          <td key={cell.id} className={joinClasses("px-4 py-4 align-middle text-sm text-darknavy", getColumnMetaClassName(cell.column.columnDef.meta))}>
            {id === "actions" ? (
              <CashAndCheckReleaseRecordActions record={record} canUpdate={canUpdate} onAction={onAction} />
            ) : id === "amount" ? (
              <span className="font-semibold tabular-nums">{formatCurrency(record.amount)}</span>
            ) : CashAndCheckReleaseDateColumns.has(id) ? (
              <span>{value ? (id === "checkDate" ? formatTransactionDisplayDate(String(value)) : formatTransactionDisplayDateTime(String(value), { hour12: true })) : "—"}</span>
            ) : id === "checkNo" ? (
              <span className="font-semibold tabular-nums">{record.checkNo || "—"}</span>
            ) : id === "voucherType" ? (
              <span className="font-semibold">{record.voucherType === "CV" ? "Cash" : "Check"}</span>
            ) : id === "voucherNo" ? (
              <Link href={`${MODULE_ROUTE_MAP[record.voucherType]}/view/${record.voucherId}`} className="font-semibold text-skyblue hover:underline">
                {record.voucherNo}
              </Link>
            ) : id === "releaseStatus" ? (
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${DisbursementVoucherCheckStatusBadgeClassNames[record.releaseStatus]}`}>
                {DisbursementVoucherCheckStatusLabels[record.releaseStatus]}
              </span>
            ) : (
              (flexRender(cell.column.columnDef.cell, cell.getContext()) ?? <span>{String(value || "—")}</span>)
            )}
          </td>
        );
      })}
    </tr>
  );
}
