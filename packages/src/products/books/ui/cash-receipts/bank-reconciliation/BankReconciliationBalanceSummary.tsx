"use client";

import { useMemo } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { BankDepositApi } from "@gr8books/frontend/products/books/services/cash-receipts/bank-deposit/BankDepositApi";
import { BankReconciliationPersistenceApi } from "@gr8books/frontend/products/books/services/cash-receipts/bank-reconciliation/BankReconciliationPersistenceApi";
import { formatBankReconciliationAmount } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankReconciliationData";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { BankReconciliationQueryKeys } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationQueryKeys";

type Props = {
  bankId: string;
  endingDate: string;
  bankBalance: number;
  isBankBalanceEntered: boolean;
  onBankBalanceChange: (value: number) => void;
};

export function BankReconciliationBalanceSummary({ bankId, endingDate, bankBalance, isBankBalanceEntered, onBankBalanceChange }: Props) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const branchUnitId = Number(branchId);
  const enabled = Boolean(companyId && branchId && bankId && endingDate);

  const bookBalance = useQuery({
    queryKey: BankReconciliationQueryKeys.summaryBookBalance(companyId, branchUnitId, bankId, endingDate),
    queryFn: () => BankReconciliationPersistenceApi.bookBalance(branchUnitId, bankId, endingDate),
    enabled,
  });
  const deposits = useQuery({
    queryKey: BankReconciliationQueryKeys.summaryPostedDeposits(companyId, branchUnitId, bankId),
    queryFn: () => BankDepositApi.list(branchUnitId),
    enabled,
  });
  const checks = useQuery({
    queryKey: BankReconciliationQueryKeys.summaryReleasedChecks(companyId, branchUnitId, bankId, endingDate),
    queryFn: () => BankReconciliationPersistenceApi.releasedChecks(branchUnitId, bankId, endingDate),
    enabled,
  });
  const saved = useQuery({
    queryKey: BankReconciliationQueryKeys.summarySavedStatements(companyId, branchUnitId),
    queryFn: () => BankReconciliationPersistenceApi.list(branchUnitId),
    enabled: Boolean(companyId && branchId),
  });
  const relevantStatements = (saved.data ?? []).filter((record) => record.bankAccountId === bankId && record.endingDate <= endingDate);
  const details = useQueries({
    queries: relevantStatements.map((record) => ({
      queryKey: BankReconciliationQueryKeys.summaryStatement(companyId, branchUnitId, record.id),
      queryFn: () => BankReconciliationPersistenceApi.one(record.id),
      enabled: Boolean(companyId && branchId && bankId && endingDate),
    })),
  });

  const clearedDepositIds = useMemo(() => new Set(details.flatMap((query) => (query.data?.lines ?? []).flatMap((line) => line.bankDepositId ? [line.bankDepositId] : []))), [details]);
  const outstandingCheck = (checks.data ?? []).reduce((sum, check) => sum + check.amount, 0);
  const depositInTransit = (deposits.data ?? [])
    .filter((deposit) => deposit.status === "POSTED" && deposit.bankAccountId === bankId && deposit.depositDate <= endingDate && !clearedDepositIds.has(deposit.id))
    .reduce((sum, deposit) => sum + deposit.totalAmount, 0);
  const liveBookBalance = bookBalance.data?.bookBalance ?? null;
  const adjustedBankBalance = bankBalance - outstandingCheck + depositInTransit;
  const variance = liveBookBalance === null ? null : adjustedBankBalance - liveBookBalance;

  const loading = enabled && (bookBalance.isPending || deposits.isPending || checks.isPending || saved.isPending || details.some((query) => query.isPending));
  const error = bookBalance.isError || deposits.isError || checks.isError || saved.isError || details.some((query) => query.isError);
  const hasLiveTransactions = (deposits.data?.some((deposit) => deposit.status === "POSTED" && deposit.bankAccountId === bankId && deposit.depositDate <= endingDate) ?? false) || (checks.data?.length ?? 0) > 0;

  return (
    <TransactionSection number={2} title="Balance Summary">
      <p className="mb-3 text-xs text-darknavy/60">Book balance, uncleared deposits, and released checks come from live Books records. Enter the ending balance shown on the bank statement.</p>
      {!bankId || !branchId ? <p className="text-sm text-darknavy/60">Select a bank and branch to load live reconciliation balances.</p> : error ? <p role="alert" className="mb-3 text-xs font-semibold text-coralpink">Some live balance data could not be loaded. Refresh the page and try again.</p> : loading ? <p className="mb-3 text-xs text-darknavy/60">Loading live reconciliation balances…</p> : null}
      {enabled && !loading && !error && !hasLiveTransactions ? <BankReconciliationBalanceEmptyState /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-xs font-semibold text-darknavy">Bank Balance from Statement
          <input type="number" min="0" step="0.01" value={bankBalance || ""} onChange={(event) => onBankBalanceChange(Number(event.target.value || 0))} disabled={!bankId || !branchId} placeholder="Enter statement ending balance" className="h-10 rounded-md border border-darknavy/15 bg-white px-3 text-right text-sm tabular-nums outline-none focus:border-skyblue/50 disabled:bg-offwhite" />
        </label>
        <SummaryValue label="Book Balance" value={liveBookBalance} />
        <SummaryValue label="Adjusted Book Balance" value={liveBookBalance} />
        <SummaryValue label="Outstanding Checks" value={checks.data ? outstandingCheck : null} />
        <SummaryValue label="Deposit in Transit" value={deposits.data && saved.data && details.every((query) => query.isSuccess) ? depositInTransit : null} />
        <SummaryValue label="Adjusted Bank Balance" value={isBankBalanceEntered && checks.data && deposits.data && saved.data && details.every((query) => query.isSuccess) ? adjustedBankBalance : null} />
        <SummaryValue label="Variance" value={isBankBalanceEntered ? variance : null} emphasize />
      </div>
      {bankId && branchId && !isBankBalanceEntered ? <p className="mt-2 text-xs text-darknavy/55">Enter the statement ending balance to calculate adjusted bank balance and variance.</p> : null}
      {enabled && !loading && !error && bookBalance.data === undefined ? <p className="mt-2 text-xs text-darknavy/55">No posted journal balance is available for this bank through the selected BR date.</p> : null}
    </TransactionSection>
  );
}

function BankReconciliationBalanceEmptyState() {
  return (
    <div role="status" className="mb-3 rounded-md border border-darknavy/10 bg-offwhite px-3 py-3 text-xs text-darknavy/60">
      <p className="font-semibold text-darknavy">No live reconciliation transactions</p>
      <p className="mt-1">No posted deposits or released checks were found for this bank and BR date. The live book balance is still shown when available.</p>
    </div>
  );
}

function SummaryValue({ label, value, emphasize = false }: { label: string; value: number | null; emphasize?: boolean }) {
  return <div className="grid gap-1 text-xs font-semibold text-darknavy"><span>{label}</span><output className={`flex h-10 items-center justify-end rounded-md border border-darknavy/10 bg-offwhite px-3 text-sm tabular-nums ${emphasize ? "font-bold" : "font-medium"} ${emphasize && value !== null ? (value === 0 ? "text-emerald-700" : "text-coralpink") : ""}`}>{value === null ? "—" : formatBankReconciliationAmount(value)}</output></div>;
}
