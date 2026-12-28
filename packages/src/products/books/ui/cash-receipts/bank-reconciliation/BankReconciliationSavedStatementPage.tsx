"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Landmark } from "lucide-react";
import { BankReconciliationHref } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationConstants";
import { BankReconciliationPersistenceApi } from "@gr8books/frontend/products/books/services/cash-receipts/bank-reconciliation/BankReconciliationPersistenceApi";
import { formatBankReconciliationAmount } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankReconciliationData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { BankReconciliationQueryKeys } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationQueryKeys";

export function BankReconciliationSavedStatementPage() {
  const params = useParams<{ recordId: string }>();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const query = useQuery({
    queryKey: BankReconciliationQueryKeys.savedStatement(companyId, branchId, params.recordId),
    queryFn: () => BankReconciliationPersistenceApi.one(params.recordId),
    enabled: Boolean(companyId && branchId && params.recordId),
  });
  const record = query.data;
  const clearedCount = record?.lines.filter((line) => line.status === "CLEARED").length ?? 0;

  return <section className="grid gap-4">
    <ModuleHeader variant="panel" titleAs="h1" title={record?.statementFileName ?? "Saved Bank Statement"} description={record ? `${record.bankName} · Account ${record.accountNumber} · BR date ${record.endingDate}` : "Review the saved bank statement and its reconciliation results."} eyebrow={<><Landmark className="h-3.5 w-3.5" aria-hidden="true" />Bank Reconciliation</>} actions={<Link href={BankReconciliationHref} className={moduleHeaderActionClassNames.secondary}><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to Statements</Link>} />
    {query.isPending ? <div className="rounded-lg border border-darknavy/10 bg-white p-6 text-sm text-darknavy/60">Loading saved statement…</div>
      : query.isError ? <div role="alert" className="rounded-lg border border-coralpink/25 bg-white p-6 text-sm text-darknavy">Could not load this saved bank statement. Try again or return to the statement list.</div>
      : !record ? <div className="rounded-lg border border-darknavy/10 bg-white p-6 text-sm text-darknavy"><h2 className="font-semibold">Saved statement not found</h2><p className="mt-1 text-darknavy/60">This statement may have been removed or you may not have access to it.</p></div>
      : <>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Summary label="Statement ending balance" value={record.statementEndingBalance} />
          <Summary label="Statement lines" value={record.lines.length} />
          <Summary label="Cleared lines" value={clearedCount} />
          <Summary label="Unresolved lines" value={record.lines.length - clearedCount} />
        </div>
        <TransactionSection number={1} title="Statement Lines">
          <div className="overflow-x-auto rounded-md border border-darknavy/10">
            <table className="w-full min-w-[850px] text-left text-sm text-darknavy">
              <thead className="bg-offwhite text-xs font-semibold"><tr><th className="px-3 py-2.5">Row</th><th className="px-3 py-2.5">Date</th><th className="px-3 py-2.5">Reference</th><th className="px-3 py-2.5">Description</th><th className="px-3 py-2.5 text-right">Debit</th><th className="px-3 py-2.5 text-right">Credit</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5">Matched Source</th></tr></thead>
              <tbody className="divide-y divide-darknavy/10">{record.lines.length ? record.lines.map((line) => <tr key={line.id}>
                <td className="px-3 py-2.5">{line.row}</td><td className="whitespace-nowrap px-3 py-2.5">{line.date}</td><td className="px-3 py-2.5">{line.reference || "—"}</td><td className="max-w-sm px-3 py-2.5">{line.description || "—"}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{line.debit ? formatBankReconciliationAmount(line.debit) : "—"}</td><td className="px-3 py-2.5 text-right tabular-nums">{line.credit ? formatBankReconciliationAmount(line.credit) : "—"}</td>
                <td className="px-3 py-2.5"><span className={`rounded-full px-2 py-1 text-xs font-semibold ${line.status === "CLEARED" ? "bg-emerald-50 text-emerald-700" : "bg-offwhite text-darknavy/70"}`}>{line.status}</span></td>
                <td className="px-3 py-2.5">{line.depositNo ?? (line.checkVoucherNo ? `${line.checkVoucherNo}${line.checkNo ? ` · ${line.checkNo}` : ""}` : "—")}</td>
              </tr>) : <tr><td colSpan={8} className="py-8 text-center text-sm text-darknavy/55">This saved statement has no transaction lines.</td></tr>}</tbody>
            </table>
          </div>
          <details className="mt-4 text-xs text-darknavy/70"><summary className="cursor-pointer font-semibold">Audit history ({record.events.length})</summary><ul className="mt-2 grid gap-1">{record.events.map((event) => <li key={event.id}>{new Date(event.createdAt).toLocaleString()} · {event.action} · User {event.actorUserId}{event.lineId ? ` · line ${event.lineId}` : ""}</li>)}</ul></details>
        </TransactionSection>
      </>}
  </section>;
}

function Summary({ label, value }: { label: string; value: number }) {
  return <div className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm"><p className="text-xs font-semibold text-darknavy/60">{label}</p><p className="mt-1 text-lg font-bold tabular-nums text-darknavy">{label === "Statement ending balance" ? formatBankReconciliationAmount(value) : value}</p></div>;
}
