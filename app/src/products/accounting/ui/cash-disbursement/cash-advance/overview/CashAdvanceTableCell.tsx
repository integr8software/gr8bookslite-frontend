import type { ReactNode } from "react";
import { formatCashAdvanceAmount } from "@/app/src/products/accounting/data/cash-disbursement/cash-advance/CashAdvanceData";
import type { CashAdvanceRecord } from "@/app/src/products/accounting/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { ModuleStatusBadge } from "@/app/src/shared/ui/modules/feedback/ModuleStatusBadge";
import { formatDate } from "@/app/src/shared/utils/date.util";

export function renderCashAdvanceTableCell(
  columnId: string,
  record: CashAdvanceRecord,
  renderActions: () => ReactNode,
) {
  switch (columnId) {
    case "transNo":
      return <span className="font-semibold text-skyblue">{record.transNo}</span>;
    case "documentDate":
      return formatDate(record.documentDate);
    case "partyName":
      return record.partyName;
    case "partyCode":
      return record.partyCode;
    case "accountCode":
      return record.accountCode || "";
    case "accountTitle":
      return record.accountTitle || "";
    case "currency":
      return record.currency ?? record.formValues?.currency ?? "PHP";
    case "exchangeRate":
      return record.exchangeRate ?? record.formValues?.exchangeRate ?? "1.00";
    case "remarks":
      return <span className="line-clamp-2 text-sm text-darknavy/80">{record.remarks || ""}</span>;
    case "amount":
      return <span className="font-semibold text-darknavy">{formatCashAdvanceAmount(record.amount)}</span>;
    case "createdBy":
      return record.createdBy ?? "";
    case "createdAt":
      return formatDate(record.createdAt);
    case "updatedBy":
      return record.updatedBy ?? "";
    case "updatedAt":
      return formatDate(record.updatedAt);
    case "status":
      return <div className="flex w-full justify-center"><ModuleStatusBadge status={record.displayStatus ?? record.status} /></div>;
    case "actions":
      return renderActions();
    default:
      return null;
  }
}
