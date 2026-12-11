import type { ReactNode } from "react";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import type { CashAdvanceRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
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
      // Persistent indicator for approvers: submitted above a limit under the allow-with-warning policy.
      const overLimitBadge = record.limitEvaluation?.flagged ? (
        <ModuleTooltip position="top" title="Over limit" description="Submitted above a Cash Advance limit. Open the record to review the exception before approving.">
          <span tabIndex={0} className="inline-flex rounded-full border border-amber-500/50 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
            Over limit
          </span>
        </ModuleTooltip>
      ) : null;
      return <div className="flex w-full flex-wrap items-center justify-center gap-1">
        {overLimitBadge}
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
