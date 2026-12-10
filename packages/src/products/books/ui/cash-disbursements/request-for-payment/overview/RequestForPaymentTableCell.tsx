import type { ReactNode } from "react";
import type { RequestForPaymentRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { joinClasses, moduleAccentClassNames } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatTransactionDisplayDate, formatTransactionDisplayDateTime } from "@gr8books/frontend/shared/utils/date.util";

export function renderRequestForPaymentTableCell(
  columnId: string,
  record: RequestForPaymentRecord,
  renderActions: () => ReactNode,
) {
  if (columnId === "transactionNo") {
    return <span className={joinClasses("font-semibold", moduleAccentClassNames.iconText)}>{record.transactionNo}</span>;
  }
  if (columnId === "amount") {
    return <span className="font-semibold tabular-nums">{formatCurrency(record.amount)}</span>;
  }
  if (columnId === "dateNeeded") {
    return formatTransactionDisplayDateTime(record.dateNeeded, { hour12: true });
  }
  if (
    columnId === "documentDate" ||
    columnId === "createdAt" ||
    columnId === "updatedAt"
  ) {
    const val = record[columnId as "documentDate" | "createdAt" | "updatedAt"];
    return formatTransactionDisplayDate(val);
  }
  if (columnId === "status") {
    return (
      <div className="flex w-full justify-center">
        <ModuleStatusBadge status={record.status} />
      </div>
    );
  }
  if (columnId === "actions") {
    return renderActions();
  }
  return undefined;
}
