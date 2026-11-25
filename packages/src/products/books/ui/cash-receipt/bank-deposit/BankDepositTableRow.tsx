import Link from "next/link";
import type { ReactNode } from "react";
import type { Row } from "@tanstack/react-table";
import {
  BankDepositHref,
  BankDepositStatusLabels,
} from "@gr8books/frontend/products/books/constants/cash-receipt/bank-deposit/BankDepositConstants";
import type { BankDeposit } from "@gr8books/frontend/products/books/types/cash-receipt/bank-deposit/BankDepositTypes";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

export function BankDepositTableRow({ row }: { row: Row<BankDeposit> }) {
  const deposit = row.original;
  const cells: Record<string, ReactNode> = {
    transactionNo: (
      <Link href={`${BankDepositHref}/view/${deposit.id}`} className="font-semibold text-skyblue hover:underline">
        {deposit.transactionNo}
      </Link>
    ),
    depositDate: deposit.depositDate,
    bankAccount: (
      <div className="min-w-0">
        <p className="truncate font-medium" title={deposit.bankAccount.bankName}>
          {deposit.bankAccount.bankName}
        </p>
        <p className="truncate text-xs text-darknavy/60" title={deposit.bankAccount.accountNumber}>
          {deposit.bankAccount.accountNumber}
        </p>
      </div>
    ),
    depositSlipNo: (
      <span className="block truncate" title={deposit.depositSlipNo ?? undefined}>
        {deposit.depositSlipNo || "—"}
      </span>
    ),
    items: deposit.details.length,
    totalAmount: formatCurrency(deposit.totalAmount, deposit.currencyCode),
    status: <ModuleStatusBadge status={BankDepositStatusLabels[deposit.status]} />,
    actions: (
      <Link
        href={`${BankDepositHref}/${deposit.status === "DRAFT" ? "edit" : "view"}/${deposit.id}`}
        aria-label={`${deposit.status === "DRAFT" ? "Edit" : "View"} ${deposit.transactionNo}`}
        className="inline-flex h-8 items-center justify-center rounded-md border border-darknavy/10 px-3 font-semibold text-darknavy/75 hover:bg-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue"
      >
        {deposit.status === "DRAFT" ? "Edit" : "View"}
      </Link>
    ),
  };
  return (
    <tr className="module-table-row border-b border-darknavy/8 last:border-b-0">
      {row.getVisibleCells().map((cell) => (
        <td
          key={cell.id}
          className={
            cell.column.id === "totalAmount"
              ? "text-right font-semibold tabular-nums"
              : ["items", "status", "actions"].includes(cell.column.id)
                ? "text-center"
                : undefined
          }
        >
          {cells[cell.column.id]}
        </td>
      ))}
    </tr>
  );
}
