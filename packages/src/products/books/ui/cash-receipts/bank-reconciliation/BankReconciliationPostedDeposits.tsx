"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { BankDepositApi } from "@gr8books/frontend/products/books/services/cash-receipts/bank-deposit/BankDepositApi";
import { formatBankReconciliationAmount } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankReconciliationData";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { BankReconciliationQueryKeys } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationQueryKeys";

type Props = {
  bankId: string;
  endingDate: string;
  number: number;
};

export function BankReconciliationPostedDeposits({ bankId, endingDate, number }: Props) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const branchUnitId = Number(activeBranchId);
  const depositsQuery = useQuery({
    queryKey: BankReconciliationQueryKeys.postedDeposits(activeCompanyId, branchUnitId),
    queryFn: () => BankDepositApi.list(branchUnitId),
    enabled: Boolean(activeCompanyId && activeBranchId && bankId),
  });
  const deposits = (depositsQuery.data ?? []).filter(
    (deposit) =>
      deposit.status === "POSTED" &&
      deposit.bankAccountId === bankId &&
      deposit.depositDate <= endingDate,
  );

  return (
    <TransactionSection number={number} title="Posted Bank Deposits">
      <p className="text-sm text-darknavy/60">
        Live deposits for the selected bank and BR date. Saved SOA clearance is shown in the statement section below.
      </p>
      {!bankId ? (
        <p className="mt-4 text-xs text-darknavy/60">Select a bank to see posted deposits.</p>
      ) : !activeBranchId ? (
        <p className="mt-4 text-xs text-darknavy/60">Select a branch to see posted deposits.</p>
      ) : depositsQuery.isPending ? (
        <p className="mt-4 text-xs text-darknavy/60">Loading posted deposits...</p>
      ) : depositsQuery.isError ? (
        <p className="mt-4 text-xs font-semibold text-coralpink">Could not load posted deposits. Refresh this page to try again.</p>
      ) : deposits.length === 0 ? (
        <p className="mt-4 text-xs text-darknavy/60">No posted deposits for this bank on or before the BR date.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-md border border-darknavy/10">
          <table className="w-full min-w-[620px] text-left text-sm text-darknavy">
            <thead className="bg-offwhite text-xs font-semibold">
              <tr>
                <th className="px-3 py-2">Deposit No.</th>
                <th className="px-3 py-2">Deposit Date</th>
                <th className="px-3 py-2">Deposit Slip No.</th>
                <th className="px-3 py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {deposits.map((deposit) => (
                <tr key={deposit.id} className="border-t border-darknavy/10">
                  <td className="px-3 py-2 font-semibold">
                    <Link className="text-skyblue hover:underline" href={`/books/cash-receipts/bank-deposit/view/${deposit.id}`}>
                      {deposit.depositNo}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{deposit.depositDate}</td>
                  <td className="px-3 py-2">{deposit.depositSlipNo || "—"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {deposit.currencyCode} {formatBankReconciliationAmount(deposit.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </TransactionSection>
  );
}
