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
    case "status": {
      const status = record.displayStatus ?? record.status;
      const details = [
        record.liquidationProgress && record.liquidationProgress !== "Not Started"
          ? `Liquidation: ${record.liquidationProgress}` : null,
        record.displayStatus !== "Reconciliation Required" && (record.status === "Closed" || record.liquidationProgress === "Fully Liquidated")
          ? record.status === "Closed" ? "Closure: Closed" : "Closure: Pending — open View to close" : null,
        record.settlementOutstanding && record.settlementStatus && record.settlementStatus !== "Settled" && record.settlementStatus !== "Not Ready"
          ? `${record.settlementStatus}: ${record.currency ?? "PHP"} ${formatCashAdvanceAmount(Number(record.settlementOutstanding))}` : null,
      ].filter(Boolean).join("\n");
      return <div className="flex w-full justify-center">
        {details ? (
          <ModuleTooltip position="top" title={status} description={details} contentClassName="whitespace-pre-line">
            <span tabIndex={0} className="inline-flex rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skyblue">
              <ModuleStatusBadge status={status} />
            </span>
          </ModuleTooltip>
        ) : <ModuleStatusBadge status={status} />}
      </div>;
    }
    case "actions":
      return renderActions();
    default:
      return null;
  }
}
