"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import { BankDepositHref } from "@gr8books/frontend/products/books/constants/cash-receipt/bank-deposit/BankDepositConstants";
import { fetchBankDeposits } from "@gr8books/frontend/products/books/services/cash-receipt/bank-deposit/BankDepositApi";
import type { BankDeposit } from "@gr8books/frontend/products/books/types/cash-receipt/bank-deposit/BankDepositTypes";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

function formatMoney(amount: number, currencyCode: string) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: currencyCode || "PHP" }).format(amount);
}

export function BankDepositListPage() {
  const branchValue = useAppStore((state) => state.activeBranchId);
  const [deposits, setDeposits] = useState<BankDeposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  async function refresh() {
    const currentRequest = ++requestId.current;
    if (branchValue === null) {
      setDeposits([]);
      setLoading(false);
      setError("Select an active branch to view bank deposits.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await fetchBankDeposits(branchValue);
      if (currentRequest === requestId.current) setDeposits(result);
    } catch (reason) {
      if (currentRequest === requestId.current) {
        setError(reason instanceof Error ? reason.message : "Could not load bank deposits.");
      }
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, [branchValue]);

  return (
    <section className="grid gap-4">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Bank Deposit"
        description="Record cash and check receipts deposited to a company bank account."
        eyebrow="Cash Receipt"
        actions={
          <>
            <button type="button" onClick={() => void refresh()} className={moduleHeaderActionClassNames.secondary} disabled={loading}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Refresh
            </button>
            {branchValue !== null && (
              <Link href={`${BankDepositHref}/add`} className={moduleHeaderActionClassNames.primary}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                New Deposit
              </Link>
            )}
          </>
        }
      />
      {error && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <div className="overflow-x-auto rounded-lg border border-darknavy/10 bg-white">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-offwhite text-xs uppercase tracking-wide text-darknavy/60">
            <tr>
              {["Deposit No.", "Deposit Date", "Bank Account", "Slip / Reference", "Items", "Total", "Status", ""].map((label) => (
                <th key={label} className="px-4 py-3 font-semibold">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-darknavy/60">
                  Loading deposits…
                </td>
              </tr>
            ) : deposits.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center">
                  <Search className="mx-auto mb-2 h-5 w-5 text-darknavy/35" aria-hidden="true" />
                  <p className="font-medium text-darknavy">No bank deposits yet</p>
                  <p className="mt-1 text-darknavy/60">Create a deposit from eligible posted cash or check receipts.</p>
                </td>
              </tr>
            ) : (
              deposits.map((deposit) => (
                <tr key={deposit.id} className="border-t border-darknavy/8">
                  <td className="px-4 py-3 font-semibold text-skyblue">{deposit.transactionNo}</td>
                  <td className="px-4 py-3">{deposit.depositDate}</td>
                  <td className="px-4 py-3">
                    {deposit.bankAccount.bankName} · {deposit.bankAccount.accountNumber}
                  </td>
                  <td className="px-4 py-3">{deposit.depositSlipNo || "—"}</td>
                  <td className="px-4 py-3">{deposit.details.length}</td>
                  <td className="px-4 py-3 font-semibold">{formatMoney(deposit.totalAmount, deposit.currencyCode)}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-skyblue/10 px-2.5 py-1 text-xs font-semibold text-skyblue">{deposit.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      className="font-semibold text-skyblue hover:underline"
                      href={`${BankDepositHref}/${deposit.status === "DRAFT" ? "edit" : "view"}/${deposit.id}`}
                    >
                      {deposit.status === "DRAFT" ? "Continue" : "View"}
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
