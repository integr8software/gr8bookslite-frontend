"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { formatBankReconciliationAmount } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankReconciliationData";
import { BankReconciliationPersistenceApi } from "@gr8books/frontend/products/books/services/cash-receipts/bank-reconciliation/BankReconciliationPersistenceApi";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { BankReconciliationQueryKeys } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationQueryKeys";

type Props = {
  bankId: string;
  endingDate: string;
  currentBookBalance?: number;
  onBookBalanceLoaded?: (bookBalance: number) => void;
  number: number;
};

export function BankReconciliationLedgerSources({ bankId, endingDate, currentBookBalance, onBookBalanceLoaded, number }: Props) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const branchUnitId = Number(branchId);
  const enabled = Boolean(companyId && branchId && bankId && endingDate);
  const balance = useQuery({
    queryKey: BankReconciliationQueryKeys.bookBalance(companyId, branchUnitId, bankId, endingDate),
    queryFn: () => BankReconciliationPersistenceApi.bookBalance(branchUnitId, bankId, endingDate),
    enabled,
  });
  const checks = useQuery({
    queryKey: BankReconciliationQueryKeys.releasedChecks(companyId, branchUnitId, bankId, endingDate),
    queryFn: () => BankReconciliationPersistenceApi.releasedChecks(branchUnitId, bankId, endingDate),
    enabled,
  });

  useEffect(() => {
    if (balance.data && onBookBalanceLoaded && currentBookBalance !== balance.data.bookBalance) {
      onBookBalanceLoaded(balance.data.bookBalance);
    }
  }, [balance.data, currentBookBalance, onBookBalanceLoaded]);

  return (
    <TransactionSection number={number} title="Posted Ledger and Released Checks">
      <p className="text-sm text-darknavy/60">
        Live accounting sources for the selected bank, branch, and BR date. Check candidates appear for review in the SOA section; only a manually confirmed check match changes its release status.
      </p>
      {!enabled ? <p className="mt-4 text-xs text-darknavy/60">Select a bank and branch to load ledger sources.</p> : <>
        <div className="mt-4 rounded-md border border-darknavy/10 bg-offwhite px-4 py-3">
          <div className="text-xs font-semibold text-darknavy/60">Book Balance from Posted Journals</div>
          {balance.isPending ? <p className="mt-1 text-xs text-darknavy/60">Loading book balance...</p>
            : balance.isError ? <p role="alert" className="mt-1 text-xs font-semibold text-coralpink">Could not load the posted ledger balance.</p>
            : <p className="mt-1 text-lg font-bold tabular-nums text-darknavy">{balance.data.currencyCode || ""} {formatBankReconciliationAmount(balance.data.bookBalance)}</p>}
          {balance.data && <p className="mt-1 text-[11px] text-darknavy/60">Debits {formatBankReconciliationAmount(balance.data.totalDebit)} − credits {formatBankReconciliationAmount(balance.data.totalCredit)} through {endingDate}.</p>}
        </div>
        <h3 className="mt-5 text-xs font-bold text-darknavy">Released DV Checks</h3>
        {checks.isPending ? <p className="mt-2 text-xs text-darknavy/60">Loading released checks...</p>
          : checks.isError ? <p role="alert" className="mt-2 text-xs font-semibold text-coralpink">Could not load released checks.</p>
          : !checks.data.length ? <p className="mt-2 text-xs text-darknavy/60">No released checks for this bank through the BR date.</p>
          : <div className="mt-3 overflow-x-auto rounded-md border border-darknavy/10">
              <table className="w-full min-w-[690px] text-left text-xs text-darknavy">
                <thead className="bg-offwhite text-[11px] font-semibold"><tr>
                  <th className="px-3 py-2">DV No.</th><th className="px-3 py-2">Check No.</th><th className="px-3 py-2">Check Date</th>
                  <th className="px-3 py-2">Payee</th><th className="px-3 py-2 text-right">Amount</th>
                </tr></thead>
                <tbody>{checks.data.map((check) => <tr key={check.id} className="border-t border-darknavy/10">
                  <td className="px-3 py-2"><Link className="font-semibold text-skyblue hover:underline" href={`/books/cash-disbursements/disbursement-voucher/view/${check.voucherId}`}>{check.voucherNo}</Link></td>
                  <td className="px-3 py-2">{check.checkNo}</td><td className="px-3 py-2">{check.checkDate || "—"}</td>
                  <td className="px-3 py-2">{check.payee}</td><td className="px-3 py-2 text-right tabular-nums">{formatBankReconciliationAmount(check.amount)}</td>
                </tr>)}</tbody>
              </table>
            </div>}
      </>}
    </TransactionSection>
  );
}
