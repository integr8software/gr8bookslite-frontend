import type { ReactNode } from "react";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import type { CashAdvanceRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";

export function renderCashAdvanceTableCell(
  columnId: string,
  record: CashAdvanceRecord,
  renderActions: () => ReactNode,
) {
  switch (columnId) {
    case "transNo":
      return <span className="font-semibold text-skyblue">{record.transNo}</span>;
    case "documentDate":
      return formatTransactionDisplayDate(record.documentDate);
    case "partyName":
      return record.partyName;
    case "partyCode":
      return record.partyCode;
    case "accountTitle":
      return record.accountTitle || "";
    case "currency":
      return record.currency ?? record.formValues?.currency ?? "PHP";
    case "exchangeRate":
      return record.exchangeRate ?? record.formValues?.exchangeRate ?? "1.00";
    case "remarks": {
      const remarks = record.remarks.trim();
      const content = <span className="line-clamp-3 whitespace-pre-line leading-5">{remarks || "-"}</span>;
      return remarks ? (
        <ModuleTooltip align="start" className="min-w-0 max-w-full" contentClassName="max-w-sm whitespace-pre-line"
          position="top" title="Remarks" description={remarks}>
          {content}
        </ModuleTooltip>
      ) : content;
    }
    case "amount":
      return <span className="font-semibold text-darknavy">{formatCashAdvanceAmount(record.amount)}</span>;
    case "createdBy":
      return record.createdBy ?? "";
    case "createdAt":
      return formatTransactionDisplayDate(record.createdAt);
    case "updatedBy":
      return record.updatedBy ?? "";
    case "updatedAt":
      return formatTransactionDisplayDate(record.updatedAt);
    case "status":
      return <div className="flex w-full justify-center"><ModuleStatusBadge status={record.displayStatus ?? record.status} /></div>;
    case "actions":
      return renderActions();
    default:
      return null;
  }
}
