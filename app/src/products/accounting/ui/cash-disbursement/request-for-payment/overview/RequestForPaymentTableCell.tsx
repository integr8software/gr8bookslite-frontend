import type { ReactNode } from "react";
import type { RequestForPaymentRecord } from "@/app/src/products/accounting/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { ModuleStatusBadge } from "@/app/src/shared/ui/modules/feedback/ModuleStatusBadge";
import { joinClasses, moduleAccentClassNames } from "@/app/src/shared/ui/modules/record-list-tables/utils";
import { formatCurrency } from "@/app/src/shared/utils/currency.util";
import { formatDate } from "@/app/src/shared/utils/date.util";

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
  if (
    columnId === "documentDate" ||
    columnId === "dateNeeded" ||
    columnId === "createdAt" ||
    columnId === "updatedAt"
  ) {
    const val = record[columnId as "documentDate" | "dateNeeded" | "createdAt" | "updatedAt"];
    return formatDate(val, { emptyValue: "" });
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
