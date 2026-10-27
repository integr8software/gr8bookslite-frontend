import type { ReactNode } from "react";
import {
  formatCurrency,
  getDisbursementVoucherDisplayAmount,
  getDisbursementVoucherDisplayStatus,
} from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import type { DisbursementVoucherPreviewRow } from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";

export function renderDisbursementVoucherTableCell(
  columnId: string,
  row: DisbursementVoucherPreviewRow,
  renderActions: () => ReactNode,
) {
  switch (columnId) {
    case "voucherNo":
      return <span className="font-semibold text-skyblue">{row.voucher?.voucherNo ?? row.transaction.transactionNo}</span>;
    case "documentDate":
      return formatTransactionDisplayDate(row.voucher?.voucherDate ?? row.transaction.transactionDate);
    case "partyName":
      return row.voucher?.partyName || row.transaction.payee;
    case "partyCode":
      return row.voucher?.partyCode || "";
    case "paymentType":
      return row.voucher?.disbursementType || row.transaction.disbursementType || row.voucher?.paymentMethod || row.transaction.paymentMethod;
    case "remarks":
      return <span className="line-clamp-2 text-sm text-darknavy/80">{row.voucher?.remarks || row.transaction.purpose || ""}</span>;
    case "currency":
      return row.voucher?.currency ?? row.transaction.currency;
    case "exchangeRate":
      return row.voucher?.exchangeRate ?? row.transaction.exchangeRate ?? "";
    case "amount":
      return (
        <span className="font-semibold text-darknavy">
          {formatCurrency(getDisbursementVoucherDisplayAmount(row.voucher, row.transaction.amount))}
        </span>
      );
    case "status":
      return <div className="flex w-full justify-center"><ModuleStatusBadge status={getDisbursementVoucherDisplayStatus(row.voucher?.status ?? row.transaction.status)} /></div>;
    case "createdBy":
      return row.voucher?.createdBy ?? row.transaction.createdBy ?? "";
    case "createdAt":
      return formatTransactionDisplayDate(row.voucher?.createdAt ?? row.transaction.createdAt);
    case "updatedBy":
      return row.voucher?.updatedBy ?? row.transaction.updatedBy ?? "";
    case "updatedAt":
      return formatTransactionDisplayDate(row.voucher?.updatedAt ?? row.transaction.updatedAt);
    case "actions":
      return renderActions();
    default:
      return null;
  }
}
