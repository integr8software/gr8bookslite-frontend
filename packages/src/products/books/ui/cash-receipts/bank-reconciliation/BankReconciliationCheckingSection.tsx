"use client";

import { useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { BankDepositApi } from "@gr8books/frontend/products/books/services/cash-receipts/bank-deposit/BankDepositApi";
import { BankReconciliationPersistenceApi } from "@gr8books/frontend/products/books/services/cash-receipts/bank-reconciliation/BankReconciliationPersistenceApi";
import { formatBankReconciliationAmount } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankReconciliationData";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { BankReconciliationQueryKeys } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationQueryKeys";

type Tab = "deposit-in-transit" | "outstanding-checks" | "cleared";
type Row = { id: string; date: string; party: string; refType: string; transNo: string; checkNo?: string; remarks: string; amount: number; status: string };
const tabs: Array<{ id: Tab; label: string }> = [
  { id: "deposit-in-transit", label: "Deposit in Transit" },
  { id: "outstanding-checks", label: "Outstanding Checks" },
  { id: "cleared", label: "Cleared Deposits & Outstanding Checks" },
];

export function BankReconciliationCheckingSection({ bankId, endingDate }: { bankId: string; endingDate: string }) {
  const queryClient = useQueryClient();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const branchUnitId = Number(branchId);
  const enabled = Boolean(companyId && branchId && bankId && endingDate);
  const [tab, setTab] = useState<Tab>("deposit-in-transit");
  const [search, setSearch] = useState("");
  const depositsQuery = useQuery({ queryKey: BankReconciliationQueryKeys.checkingDeposits(companyId, branchUnitId), queryFn: () => BankDepositApi.list(branchUnitId), enabled });
  const checksQuery = useQuery({ queryKey: BankReconciliationQueryKeys.checkingChecks(companyId, branchUnitId, bankId, endingDate), queryFn: () => BankReconciliationPersistenceApi.releasedChecks(branchUnitId, bankId, endingDate), enabled });
  const savedQuery = useQuery({ queryKey: BankReconciliationQueryKeys.checkingStatements(companyId, branchUnitId), queryFn: () => BankReconciliationPersistenceApi.list(branchUnitId), enabled: Boolean(companyId && branchId) });
  const relevantSaved = (savedQuery.data ?? []).filter((record) => record.bankAccountId === bankId && record.endingDate <= endingDate);
  const details = useQueries({ queries: relevantSaved.map((record) => ({ queryKey: BankReconciliationQueryKeys.checkingStatement(companyId, branchUnitId, record.id), queryFn: () => BankReconciliationPersistenceApi.one(record.id), enabled })) });

  const clearedDepositIds = new Set(details.flatMap((query) => (query.data?.lines ?? []).flatMap((line) => line.bankDepositId ? [line.bankDepositId] : [])));
  const depositRows: Row[] = (depositsQuery.data ?? []).filter((record) => record.status === "POSTED" && record.bankAccountId === bankId && record.depositDate <= endingDate && !clearedDepositIds.has(record.id)).map((record) => ({ id: record.id, date: record.depositDate, party: record.items.find((item) => item.partyName)?.partyName ?? record.bankName, refType: "BD", transNo: record.depositNo, remarks: record.depositSlipNo || record.remarks || "", amount: record.totalAmount, status: "Posted" }));
  const checkRows: Row[] = (checksQuery.data ?? []).map((check) => ({ id: check.id, date: check.checkDate || check.releasedAt.slice(0, 10), party: check.payee, refType: "DV", transNo: check.voucherNo, checkNo: check.checkNo, remarks: "Released check", amount: check.amount, status: "Released" }));
  const clearedRows: Row[] = details.flatMap((query) => (query.data?.lines ?? []).flatMap((line) => {
    if (!line.bankDepositId && !line.checkVoucherId) return [];
    return [{ id: line.id, date: line.date, party: line.checkVoucherNo ?? line.depositNo ?? line.description, refType: line.checkVoucherId ? "DV" : "BD", transNo: line.checkVoucherNo ?? line.depositNo ?? line.reference, checkNo: line.checkNo ?? undefined, remarks: line.description, amount: line.credit || line.debit, status: "Cleared" }];
  }));
  const rowsByTab: Record<Tab, Row[]> = { "deposit-in-transit": depositRows, "outstanding-checks": checkRows, cleared: clearedRows };
  const counts: Record<Tab, number> = { "deposit-in-transit": depositRows.length, "outstanding-checks": checkRows.length, cleared: clearedRows.length };
  const rows = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    return (rowsByTab[tab] ?? []).filter((row) => !normalized || [row.date, row.party, row.refType, row.transNo, row.checkNo, row.remarks, String(row.amount)].some((value) => value?.toLowerCase().includes(normalized)));
  }, [tab, search, depositRows, checkRows, clearedRows]);
  const loading = enabled && (depositsQuery.isFetching || checksQuery.isFetching || savedQuery.isFetching || details.some((query) => query.isFetching));
  const hasError = depositsQuery.isError || checksQuery.isError || savedQuery.isError || details.some((query) => query.isError);

  return (
    <TransactionSection number={6} title="Reconcile Checking">
      {!bankId || !branchId ? <p className="mb-3 text-sm text-darknavy/60">Select a bank and branch to view live deposits and released checks.</p> : <p className="mb-3 text-sm text-darknavy/60">Transactions below come from posted Bank Deposits, released DV checks, and saved SOA clearances.</p>}
      <div role="tablist" className="flex flex-wrap gap-2 border-b border-darknavy/10 pb-2">
        {tabs.map((item) => <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} onClick={() => setTab(item.id)} className={`rounded-t-md px-4 py-2 text-sm font-semibold ${tab === item.id ? "border-b-2 border-skyblue bg-offwhite/50 text-skyblue" : "text-darknavy/70 hover:bg-offwhite hover:text-darknavy"}`}>{item.label} ({counts[item.id]})</button>)}
      </div>
      <div className="my-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => document.getElementById("bank-recon-soa")?.scrollIntoView({ behavior: "smooth", block: "start" })} className="inline-flex h-9 items-center rounded-md bg-skyblue px-3 text-sm font-semibold text-white transition hover:bg-skyblue/90">Review in Bank Statement Match</button>
          <button
            type="button"
            onClick={() => void queryClient.invalidateQueries({ queryKey: BankReconciliationQueryKeys.all })}
            disabled={!enabled || loading}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-darknavy/15 bg-white px-3 text-sm font-semibold text-darknavy transition hover:border-skyblue/40 hover:bg-offwhite disabled:cursor-not-allowed disabled:opacity-50"
            title="Refresh live reconciliation data"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            Refresh
          </button>
        </div>
        <label className="relative min-w-[16rem]"><span className="sr-only">Search checking transactions</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search VCEName/TransNo/Amount" className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-3 pr-9 text-sm outline-none focus:border-skyblue/50" /><Search className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-darknavy/40" /></label>
      </div>
      {loading ? <p className="py-8 text-center text-sm text-darknavy/60">Loading live transactions…</p> : hasError ? <p role="alert" className="py-8 text-center text-sm font-semibold text-coralpink">Could not load live checking transactions.</p> : <div className="overflow-x-auto rounded-md border border-darknavy/10"><table className="w-full min-w-[850px] text-left text-sm text-darknavy"><thead className="bg-offwhite font-semibold text-darknavy"><tr><th className="px-3 py-2.5">AppDate</th><th className="px-3 py-2.5">VCEName</th><th className="px-3 py-2.5">RefType</th><th className="px-3 py-2.5">TransNo</th>{tab !== "deposit-in-transit" && <th className="px-3 py-2.5">CheckNo</th>}<th className="px-3 py-2.5">Remarks</th><th className="px-3 py-2.5 text-right">Amount</th><th className="px-3 py-2.5 text-center">Transacted</th></tr></thead><tbody className="divide-y divide-darknavy/10">{rows.length ? rows.map((row) => <tr key={row.id}><td className="whitespace-nowrap px-3 py-2.5">{row.date}</td><td className="px-3 py-2.5">{row.party}</td><td className="px-3 py-2.5">{row.refType}</td><td className="px-3 py-2.5 font-mono">{row.transNo}</td>{tab !== "deposit-in-transit" && <td className="px-3 py-2.5">{row.checkNo || "—"}</td>}<td className="px-3 py-2.5">{row.remarks || "—"}</td><td className="px-3 py-2.5 text-right tabular-nums">{formatBankReconciliationAmount(row.amount)}</td><td className="px-3 py-2.5 text-center">{row.status}</td></tr>) : <tr><td colSpan={tab === "deposit-in-transit" ? 7 : 8} className="py-8 text-center text-sm text-darknavy/50">No live transactions found.</td></tr>}</tbody></table></div>}
    </TransactionSection>
  );
}
