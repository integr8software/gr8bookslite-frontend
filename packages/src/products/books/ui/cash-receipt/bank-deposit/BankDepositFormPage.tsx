"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ArrowLeft, Check, RefreshCw, Save } from "lucide-react";
import {
  BankDepositHref,
  BankDepositSourceRoutes,
  BankDepositSourceTypeLabels,
} from "@gr8books/frontend/products/books/constants/cash-receipt/bank-deposit/BankDepositConstants";
import {
  cancelBankDeposit,
  createBankDeposit,
  fetchBankDeposit,
  fetchEligibleBankDepositSources,
  postBankDeposit,
  updateBankDeposit,
} from "@gr8books/frontend/products/books/services/cash-receipt/bank-deposit/BankDepositApi";
import { fetchBanks } from "@gr8books/frontend/products/books/services/financial-maintenance/bank-masterfile/BankMasterfileApi";
import type {
  BankDeposit,
  BankDepositFormValues,
  BankDepositSource,
  BankDepositSourceWarning,
} from "@gr8books/frontend/products/books/types/cash-receipt/bank-deposit/BankDepositTypes";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

function formatMoney(amount: number, currencyCode: string) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: currencyCode || "PHP" }).format(amount);
}
function localToday() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}
type Mode = "add" | "edit" | "view";

export function BankDepositFormPage({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useParams<{ recordId?: string }>();
  const id = params?.recordId;
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const [banks, setBanks] = useState<Awaited<ReturnType<typeof fetchBanks>>["banks"]>([]);
  const [eligibleSources, setEligibleSources] = useState<BankDepositSource[]>([]);
  const [sourceWarnings, setSourceWarnings] = useState<BankDepositSourceWarning[]>([]);
  const [record, setRecord] = useState<BankDeposit | null>(null);
  const [bankAccountId, setBankAccountId] = useState("");
  const [depositDate, setDepositDate] = useState(localToday);
  const [depositSlipNo, setDepositSlipNo] = useState("");
  const [remarks, setRemarks] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const readOnly = mode === "view";
  const branchUnitId = record?.branchUnitId ?? activeBranchId;

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      setLoadFailed(false);
      try {
        const existing = id ? await fetchBankDeposit(id) : null;
        const sourceBranchId = existing?.branchUnitId ?? activeBranchId;
        if (sourceBranchId === null) {
          if (active) setError("Select an active branch before creating a bank deposit.");
          return;
        }
        const [bankResult, sourceResult] = await Promise.all([
          fetchBanks(),
          fetchEligibleBankDepositSources(sourceBranchId),
        ]);
        if (!active) return;
        const activeBanks = bankResult.banks.filter((bank) => bank.status === "Active");
        setBanks(activeBanks);
        setEligibleSources(sourceResult.sources);
        setSourceWarnings(sourceResult.warnings);
        if (existing) {
          setRecord(existing);
          setBankAccountId(existing.bankAccount.id);
          setDepositDate(existing.depositDate);
          setDepositSlipNo(existing.depositSlipNo ?? "");
          setRemarks(existing.remarks ?? "");
          setSelected(new Set(existing.details.map(sourceKey)));
        } else if (activeBanks.length) setBankAccountId(activeBanks.find((bank) => bank.isDefault)?.id ?? activeBanks[0].id);
      } catch (reason) {
        if (active) {
          setLoadFailed(true);
          setError(reason instanceof Error ? reason.message : "Could not load bank deposit data.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [id, activeBranchId, reloadKey]);

  const allSources = useMemo(() => {
    const rows = new Map<string, BankDepositSource>();
    for (const source of eligibleSources) rows.set(sourceKey(source), source);
    for (const source of record?.details ?? []) rows.set(sourceKey(source), source);
    return [...rows.values()];
  }, [eligibleSources, record]);
  const selectedSources = allSources.filter((source) => selected.has(sourceKey(source)));
  const selectedBank = banks.find((bank) => bank.id === bankAccountId);
  const selectedCurrency = selectedBank?.currencyCode?.toUpperCase() || selectedSources[0]?.currencyCode || record?.currencyCode || "PHP";
  const total = selectedSources.reduce((sum, source) => sum + source.amount, 0);
  const canSaveDraft = branchUnitId !== null && Boolean(bankAccountId && depositDate && selectedSources.length);

  function toggleSource(source: BankDepositSource) {
    const key = sourceKey(source);
    setSelected((current) => {
      const next = new Set(current);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  async function saveDraft() {
    if (branchUnitId === null || !bankAccountId || !depositDate || selected.size === 0) {
      setError("Piliin ang bank account, deposit date, at kahit isang cash o check receipt.");
      return;
    }
    setSaving(true);
    setError("");
    const values: BankDepositFormValues = {
      branchUnitId,
      bankAccountId,
      depositDate,
      depositSlipNo,
      remarks,
      sources: selectedSources.map(({ sourceType, sourceDetailId }) => ({ sourceType, sourceDetailId })),
    };
    try {
      const saved = mode === "edit" && id ? await updateBankDeposit(id, values) : await createBankDeposit(values);
      toast.success("Bank deposit draft saved.");
      router.push(`${BankDepositHref}/edit/${saved.id}`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save bank deposit.");
    } finally {
      setSaving(false);
    }
  }

  async function post() {
    if (!record) return;
    setSaving(true);
    setError("");
    try {
      const posted = await postBankDeposit(record.id);
      setRecord(posted);
      toast.success("Bank deposit posted.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not post bank deposit.");
    } finally {
      setSaving(false);
    }
  }

  async function cancel() {
    if (!record) return;
    setSaving(true);
    setError("");
    try {
      await cancelBankDeposit(record.id);
      toast.success("Draft bank deposit cancelled.");
      router.push(BankDepositHref);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not cancel bank deposit.");
    } finally {
      setSaving(false);
    }
  }

  if (loading)
    return <p className="rounded-lg border border-darknavy/10 bg-white p-10 text-center text-sm text-darknavy/60">Loading bank deposit…</p>;
  if (mode !== "add" && !record && !error)
    return <p className="rounded-lg border border-darknavy/10 bg-white p-10 text-center text-sm">Bank Deposit not found.</p>;

  const title =
    mode === "add" ? "New Bank Deposit" : `${mode === "edit" ? "Edit" : "View"} Bank Deposit${record ? ` · ${record.transactionNo}` : ""}`;
  return (
    <section className="grid gap-4">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title={title}
        description="Select posted cash and check receipt items to record their deposit into a company bank account."
        eyebrow="Cash Receipt · Bank Deposit"
        actions={
          <>
            <Link href={BankDepositHref} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Deposits
            </Link>
            {mode === "edit" && record && (
              <Link href={`${BankDepositHref}/view/${record.id}`} className={moduleHeaderActionClassNames.secondary}>
                Review / Post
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
      <section className={`grid gap-4 rounded-lg border border-darknavy/10 bg-white p-4 md:grid-cols-2 ${record ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>
        <label className="grid gap-1.5 text-sm font-medium text-darknavy">
          Bank Account
          <select
            required
            disabled={readOnly || saving}
            value={bankAccountId}
            onChange={(event) => setBankAccountId(event.target.value)}
            className="h-10 rounded-md border border-darknavy/15 bg-white px-3"
          >
            <option value="">Select bank account</option>
            {banks.map((bank) => (
              <option key={bank.id} value={bank.id}>
                {bank.bankName} · {bank.accountNumber}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-darknavy">
          Deposit Date
          <input
            required
            disabled={readOnly || saving}
            type="date"
            value={depositDate}
            onChange={(event) => setDepositDate(event.target.value)}
            className="h-10 rounded-md border border-darknavy/15 px-3"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-darknavy">
          Deposit Slip / Reference
          <input
            disabled={readOnly || saving}
            maxLength={120}
            value={depositSlipNo}
            onChange={(event) => setDepositSlipNo(event.target.value)}
            className="h-10 rounded-md border border-darknavy/15 px-3"
            placeholder="Optional bank reference"
          />
        </label>
        {record && (
          <label className="grid gap-1.5 text-sm font-medium text-darknavy">
            Status
            <input readOnly value={record.status} className="h-10 rounded-md border border-darknavy/10 bg-offwhite px-3" />
          </label>
        )}
        <label className={`grid gap-1.5 text-sm font-medium text-darknavy md:col-span-2 ${record ? "xl:col-span-4" : "xl:col-span-3"}`}>
          Remarks
          <textarea
            disabled={readOnly || saving}
            maxLength={500}
            value={remarks}
            onChange={(event) => setRemarks(event.target.value)}
            className="min-h-20 rounded-md border border-darknavy/15 p-3"
          />
        </label>
      </section>
      <section className="overflow-hidden rounded-lg border border-darknavy/10 bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/8 px-4 py-3">
          <div>
            <h2 className="font-semibold text-darknavy">Receipt Items</h2>
            <p className="text-xs text-darknavy/60">
              Only posted cash and check receipt lines not reserved by another deposit are available. One currency per deposit.
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-darknavy/60">Deposit Total</p>
            <p className="text-lg font-bold text-darknavy">{formatMoney(total, selectedCurrency)}</p>
          </div>
        </header>
        {!readOnly && sourceWarnings.length > 0 && (
          <div role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <p className="font-semibold">Check receipts need complete check details</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {sourceWarnings.map((source) => (
                <li key={`${source.sourceType}:${source.sourceDetailId}`}>
                  <Link href={`${BankDepositSourceRoutes[source.sourceType]}/view/${source.sourceTransactionId}`} className="font-semibold underline">
                    {source.sourceTransactionNo}
                  </Link>
                  {" — Check number is missing. Review the posted source receipt before depositing this check."}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="module-table-header text-xs font-semibold text-darknavy/75">
              <tr>
                {["", "Source", "Receipt No.", "Receipt Date", "Customer", "Payment", "Check No.", "Amount"].map((label, index) => (
                  <th key={index} scope="col" className={`px-3 py-3 ${label === "Amount" ? "text-right" : ""}`}>
                    {label || <span className="sr-only">Select receipt</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allSources.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center">
                    <p className="font-medium text-darknavy">
                      {loadFailed ? "Receipt items could not be loaded" : "No eligible receipt items in this branch"}
                    </p>
                    <p className="mt-1 text-sm text-darknavy/60">
                      {loadFailed
                        ? "Check the message above, then try refreshing the receipt items."
                        : sourceWarnings.length > 0
                          ? "The check receipts listed above need complete check details before they can be selected."
                          : "Post a cash or check receipt, then return here to add it to a bank deposit."}
                    </p>
                    {!readOnly && (
                      <button
                        type="button"
                        onClick={() => setReloadKey((current) => current + 1)}
                        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-skyblue hover:underline"
                      >
                        <RefreshCw className="h-4 w-4" aria-hidden="true" />
                        Refresh receipt items
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                allSources.map((source) => {
                  const key = sourceKey(source);
                  const isSelected = selected.has(key);
                  const isAvailable = eligibleSources.some((item) => sourceKey(item) === key);
                  const incompatibleCurrency = Boolean(
                    (selectedBank?.currencyCode || selectedSources[0]?.currencyCode) && source.currencyCode !== selectedCurrency,
                  );
                  return (
                    <tr key={key} className={`border-t border-darknavy/8 transition-colors ${isSelected ? "bg-skyblue/5" : "hover:bg-offwhite"}`}>
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Select ${source.sourceTransactionNo}`}
                          disabled={readOnly || saving || (!isAvailable && !isSelected) || (incompatibleCurrency && !isSelected)}
                          checked={isSelected}
                          onChange={() => toggleSource(source)}
                        />
                      </td>
                      <td className="px-3 py-3">{BankDepositSourceTypeLabels[source.sourceType]}</td>
                      <td className="px-3 py-3 font-medium">
                        <Link
                          className="text-skyblue hover:underline"
                          href={`${BankDepositSourceRoutes[source.sourceType]}/view/${source.sourceTransactionId}`}
                        >
                          {source.sourceTransactionNo}
                        </Link>
                      </td>
                      <td className="px-3 py-3">{source.sourceDocumentDate}</td>
                      <td className="px-3 py-3">{source.partyName}</td>
                      <td className="px-3 py-3">
                        {source.paymentMethod} · {source.currencyCode}
                      </td>
                      <td className="px-3 py-3">{source.checkNo || "—"}</td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums">{formatMoney(source.amount, source.currencyCode)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
      {!readOnly && (
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={saving || !canSaveDraft}
            onClick={() => void saveDraft()}
            className={`${moduleHeaderActionClassNames.secondary} disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white`}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? "Saving…" : "Save as Draft"}
          </button>
          {mode === "edit" && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void cancel()}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-amber-200 px-4 text-sm font-semibold text-amber-700"
            >
              Cancel Draft
            </button>
          )}
        </div>
      )}
      {readOnly && record?.status === "DRAFT" && (
        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void cancel()}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-amber-200 px-4 text-sm font-semibold text-amber-700"
          >
            Cancel Draft
          </button>
          <button type="button" disabled={saving} onClick={() => void post()} className={moduleHeaderActionClassNames.primary}>
            <Check className="h-4 w-4" aria-hidden="true" />
            {saving ? "Posting…" : "Post Deposit"}
          </button>
        </div>
      )}
    </section>
  );
}

function sourceKey(source: Pick<BankDepositSource, "sourceType" | "sourceDetailId">) {
  return `${source.sourceType}:${source.sourceDetailId}`;
}
