"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ArrowLeft, Landmark } from "lucide-react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { BankDepositHref } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-deposit/BankDepositConstants";
import { BankDepositApi } from "@gr8books/frontend/products/books/services/cash-receipts/bank-deposit/BankDepositApi";
import type { BankDepositBank, BankDepositRecord, BankDepositSource } from "@gr8books/frontend/products/books/types/cash-receipts/bank-deposit/BankDepositTypes";
import { BankDepositSchema } from "@gr8books/frontend/products/books/validations/cash-receipts/bank-deposit/BankDepositValidation";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { SalesDocumentSupportSections } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDocumentSupportSections";
import { TransactionFileAttachmentFields } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFileAttachmentFields";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";

const money = (amount: number, currency: string) => `${currency} ${amount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function BankDepositFormPage({ mode }: { mode: "add" | "view" }) {
  const params = useParams<{ recordId: string }>();
  const router = useRouter();
  const branchId = useAppStore((state) => state.activeBranchId);
  const [banks, setBanks] = useState<BankDepositBank[]>([]);
  const [available, setAvailable] = useState<BankDepositSource[]>([]);
  const [record, setRecord] = useState<BankDepositRecord | null>(null);
  const [draftAttachments, setDraftAttachments] = useState<TransactionAttachment[]>([]);
  const [attachmentsDirty, setAttachmentsDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [bankAccountId, setBankAccountId] = useState("");
  const [depositDate, setDepositDate] = useState(new Date().toISOString().slice(0, 10));
  const [depositSlipNo, setDepositSlipNo] = useState("");
  const [remarks, setRemarks] = useState("");
  const [attachments, setAttachments] = useState<TransactionAttachment[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [pendingAction, setPendingAction] = useState<"post" | "cancel" | null>(null);

  useEffect(() => {
    let live = true;
    if (mode === "add" && !branchId) { setLoading(false); return; }
    setLoading(true);
    const requests = mode === "add"
      ? Promise.all([BankDepositApi.banks(), BankDepositApi.available(Number(branchId))]).then(([bankRows, sources]) => { if (live) { setBanks(bankRows); setAvailable(sources); } })
      : BankDepositApi.one(params.recordId).then((row) => { if (live) { setRecord(row); setDraftAttachments(row.attachments); setAttachmentsDirty(false); } });
    requests.catch((cause) => { if (live) setError(getApiErrorMessage(cause, "Could not load bank deposit.")); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [branchId, mode, params.recordId]);

  const filtered = useMemo(() => available.filter((source) => [source.sourceNo, source.party].some((value) => value.toLowerCase().includes(query.trim().toLowerCase()))), [available, query]);
  const selectedSources = available.filter((source) => selected.includes(`${source.sourceType}:${source.sourceId}`));
  const total = selectedSources.reduce((sum, source) => sum + source.amount, 0);
  const currency = selectedSources[0]?.currencyCode ?? "";
  const chosenBank = banks.find((bank) => bank.id === bankAccountId);
  const currencyMismatch = selectedSources.some((source) => source.currencyCode !== currency)
    || Boolean(chosenBank?.currencyCode && currency && chosenBank.currencyCode !== currency);
  const exchangeRateMismatch = selectedSources.some((source) => source.exchangeRate !== selectedSources[0]?.exchangeRate);
  const compatibilityMessage = currencyMismatch
    ? "Selected receipts and the bank account must use the same currency. Adjust the selection before saving."
    : exchangeRateMismatch
      ? "Selected receipts must have the same exchange rate. Adjust the selection before saving."
      : "";

  function toggle(source: BankDepositSource) {
    const key = `${source.sourceType}:${source.sourceId}`;
    setSelected((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  }

  async function create() {
    if (!branchId) { setError("Select a branch first."); return; }
    const sources = selectedSources.map(({ sourceType, sourceId }) => ({ sourceType, sourceId }));
    const result = BankDepositSchema.safeParse({ bankAccountId, depositDate, depositSlipNo, remarks, sources });
    if (!result.success) { setError(result.error.issues[0]?.message ?? "Complete the deposit details."); return; }
    if (compatibilityMessage) { setError(compatibilityMessage); return; }
    setBusy(true); setError("");
    try {
      const created = await BankDepositApi.create({ branchUnitId: Number(branchId), ...result.data, attachments });
      toast.success("Bank deposit draft created.");
      router.push(`${BankDepositHref}/view/${created.id}`);
    } catch (cause) { setError(getApiErrorMessage(cause, "Could not create bank deposit.")); }
    finally { setBusy(false); }
  }

  async function changeStatus(action: "post" | "cancel") {
    if (!record) return;
    if (action === "post" && attachmentsDirty) { setError("Save the attachment changes before submitting the deposit."); setPendingAction(null); return; }
    setBusy(true); setError("");
    try {
      const next = action === "post" ? await BankDepositApi.post(record.id) : await BankDepositApi.cancel(record.id);
      setRecord(next); setPendingAction(null); toast.success(action === "cancel" ? "Bank deposit cancelled." : next.status === "FOR_APPROVAL" ? "Bank deposit submitted for approval." : "Bank deposit posted.");
    } catch (cause) { setError(getApiErrorMessage(cause, `Could not ${action} bank deposit.`)); }
    finally { setBusy(false); }
  }

  async function saveAttachments() {
    if (!record) return;
    setBusy(true); setError("");
    try {
      const updated = await BankDepositApi.updateAttachments(record.id, draftAttachments);
      setRecord(updated); setDraftAttachments(updated.attachments); setAttachmentsDirty(false);
      toast.success("Bank deposit attachments saved.");
    } catch (cause) { setError(getApiErrorMessage(cause, "Could not save bank deposit attachments.")); }
    finally { setBusy(false); }
  }

  return <section className="grid gap-5">
    <ModuleHeader variant="panel" titleAs="h1" title={mode === "add" ? "Add Bank Deposit" : record ? `View Bank Deposit | ${record.depositNo}` : "View Bank Deposit"}
      description={mode === "add" ? "Select posted cash receipts and a destination bank account." : "Review the deposit and its source receipts."}
      eyebrow={record?.depositNo ?? <><Landmark className="h-3.5 w-3.5" aria-hidden="true" /> Bank Deposit</>}
      actions={<><Link className={moduleHeaderActionClassNames.secondary} href={BankDepositHref}><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back</Link>
        {mode === "view" && record?.status === "DRAFT" && <><button type="button" disabled={busy} className={moduleHeaderActionClassNames.secondary} onClick={() => setPendingAction("cancel")}>Cancel Draft</button><button type="button" disabled={busy || attachmentsDirty} className={moduleHeaderActionClassNames.primary} onClick={() => setPendingAction("post")}>Submit Deposit</button></>}
      </>} />
    {loading && <div className="rounded-lg border bg-white p-6 text-sm">Loading bank deposit...</div>}
    {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
    {!loading && mode === "add" && <>
      <TransactionSection number={1} title="Deposit Information" collapsible><div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium">Deposit Date *<input type="date" required className="rounded-md border border-darknavy/15 p-2" value={depositDate} onChange={(event) => setDepositDate(event.target.value)} /></label>
        <label className="grid gap-1 text-sm font-medium">Bank / Account *<select required className="rounded-md border border-darknavy/15 p-2" value={bankAccountId} onChange={(event) => setBankAccountId(event.target.value)}><option value="">Select bank account</option>{banks.map((bank) => <option key={bank.id} value={bank.id}>{bank.bankName} · {bank.accountNumber}{bank.currencyCode ? ` (${bank.currencyCode})` : ""}</option>)}</select></label>
        <label className="grid gap-1 text-sm font-medium">Deposit Slip No.<input className="rounded-md border border-darknavy/15 p-2" maxLength={120} value={depositSlipNo} onChange={(event) => setDepositSlipNo(event.target.value)} /></label>
        <label className="grid gap-1 text-sm font-medium">Remarks<input className="rounded-md border border-darknavy/15 p-2" maxLength={500} value={remarks} onChange={(event) => setRemarks(event.target.value)} /></label>
      </div></TransactionSection>
      <TransactionSection number={2} title="Available Posted Receipts" collapsible flush className="overflow-hidden">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/10 p-3"><h2 className="font-semibold">Available Posted Receipts <span className="text-coralpink">*</span></h2><input aria-label="Search receipts" className="rounded-md border border-darknavy/15 px-3 py-2 text-sm" placeholder="Search receipt no. or payer" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[60rem] text-left text-sm"><thead className="bg-offwhite text-xs"><tr><th className="p-3">Select</th><th className="p-3">Receipt No.</th><th className="p-3">Date</th><th className="p-3">Payer</th><th className="p-3">Type</th><th className="p-3">Cash Account</th><th className="p-3 text-right">Available Amount</th></tr></thead><tbody>
          {filtered.map((source) => <tr key={`${source.sourceType}:${source.sourceId}`} className="border-t border-darknavy/8"><td className="p-3"><input type="checkbox" aria-label={`Select ${source.sourceNo}`} checked={selected.includes(`${source.sourceType}:${source.sourceId}`)} onChange={() => toggle(source)} /></td><td className="p-3 font-semibold text-skyblue">{source.sourceNo}</td><td className="p-3">{source.date}</td><td className="p-3">{source.party}</td><td className="p-3">{source.sourceType}</td><td className="p-3">{source.sourceAccountCode} · {source.sourceAccountTitle}</td><td className="p-3 text-right">{money(source.amount, source.currencyCode)}</td></tr>)}
          {!filtered.length && <tr><td colSpan={7} className="p-6 text-center text-darknavy/60">No eligible posted receipts found.</td></tr>}
        </tbody></table></div>
        <div className="border-t border-darknavy/10 p-4 text-sm">{selected.length} selected · <strong>{selectedSources.length ? money(total, currency) : "—"}</strong></div>
      </div></TransactionSection>
      <TransactionTotalsSummary number={3} title="Totals Summary" rows={[{ label: "Source receipts", value: selectedSources.length }, { label: "Currency", value: currency || "—" }]} totalLabel="Total Deposit" totalValue={selectedSources.length ? money(total, currency) : "—"} />
      <TransactionSection number={4} title="Proposed Accounting Entries" collapsible flush className="overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-offwhite text-xs"><tr><th className="p-3">Account Code</th><th className="p-3">Account Title</th><th className="p-3 text-right">Debit</th><th className="p-3 text-right">Credit</th></tr></thead>
          <tbody>{chosenBank && selectedSources.length > 0 && !compatibilityMessage && <>
            <tr className="border-t border-darknavy/8"><td className="p-3">{chosenBank.accountCode}</td><td className="p-3">{chosenBank.accountTitle}</td><td className="p-3 text-right tabular-nums">{money(total, currency)}</td><td className="p-3 text-right">—</td></tr>
            {selectedSources.map((source) => <tr key={`${source.sourceType}:${source.sourceId}`} className="border-t border-darknavy/8"><td className="p-3">{source.sourceAccountCode}</td><td className="p-3">{source.sourceAccountTitle} <span className="text-darknavy/60">· {source.sourceNo}</span></td><td className="p-3 text-right">—</td><td className="p-3 text-right tabular-nums">{money(source.amount, currency)}</td></tr>)}
          </>}
          {(!chosenBank || !selectedSources.length || compatibilityMessage) && <tr><td colSpan={4} className="p-6 text-center text-darknavy/60">Select a bank account and compatible receipts to preview the entries.</td></tr>}</tbody>
          {chosenBank && selectedSources.length > 0 && !compatibilityMessage && <tfoot><tr className="border-t border-darknavy/15 bg-offwhite/50 font-semibold"><td colSpan={2} className="p-3">Total</td><td className="p-3 text-right tabular-nums">{money(total, currency)}</td><td className="p-3 text-right tabular-nums">{money(total, currency)}</td></tr></tfoot>}
        </table></div>
      </TransactionSection>
      {compatibilityMessage && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{compatibilityMessage}</div>}
      <SalesDocumentSupportSections moduleCode="BD" moduleName="Bank Deposit" apiPath="/cash-receipts/bank-deposit" status="Draft" number={5}
        attachments={<TransactionFileAttachmentFields attachments={attachments} inputId="bank-deposit-attachments" inputName="bankDepositAttachments" isReadonly={false} compact preserveDataUrl maxFileSizeBytes={2_000_000} maxTotalFileSizeBytes={5_000_000} uploadTitle="Upload Deposit Slip or Supporting Document" onAttachmentsChange={setAttachments} />} />
      <div className="flex justify-end"><button type="button" disabled={busy || Boolean(compatibilityMessage)} className={moduleHeaderActionClassNames.primary} onClick={create}>{busy ? "Saving..." : "Save Draft"}</button></div>
    </>}
    {!loading && mode === "view" && record && <>
      <TransactionSection number={1} title="Deposit Information" collapsible>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ReadOnlyField label="Deposit No." value={record.depositNo} />
          <ReadOnlyField label="Deposit Date" value={record.depositDate} />
          <ReadOnlyField label="Status" value={record.status === "POSTED" ? "Posted" : record.status === "FOR_APPROVAL" ? "For Approval" : record.status === "DISAPPROVED" ? "Disapproved" : record.status === "CANCELLED" ? "Cancelled" : "Draft"} />
          <ReadOnlyField label="Bank" value={record.bankName} />
          <ReadOnlyField label="Bank Account No." value={record.bankAccountNo} />
          <ReadOnlyField label="Deposit Slip No." value={record.depositSlipNo} />
          <ReadOnlyField label="Bank GL Account" value={`${record.bankAccountCode} · ${record.bankAccountTitle}`} />
          <ReadOnlyField label="Currency" value={record.currencyCode} />
          <ReadOnlyField label="Remarks" value={record.remarks} />
        </div>
      </TransactionSection>
      <TransactionSection number={2} title="Source Receipts" collapsible flush className="overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-offwhite text-xs"><tr><th className="p-3">Receipt No.</th><th className="p-3">Type</th><th className="p-3">Cash Account</th><th className="p-3 text-right">Amount</th></tr></thead>
          <tbody>{record.items.map((item) => <tr key={`${item.sourceType}:${item.sourceId}`} className="border-t border-darknavy/8">
            <td className="p-3 font-semibold text-skyblue"><Link href={`/books/cash-receipts/${item.sourceType === "OR" ? "official-receipt" : "collection-receipt"}/view/${item.sourceId}`} className="hover:underline">{item.sourceNo}</Link></td>
            <td className="p-3">{item.sourceType === "OR" ? "Official Receipt" : "Collection Receipt"}</td>
            <td className="p-3">{item.sourceAccountCode} · {item.sourceAccountTitle}</td>
            <td className="p-3 text-right tabular-nums">{money(item.amount, record.currencyCode)}</td>
          </tr>)}</tbody>
          <tfoot><tr className="border-t border-darknavy/15 bg-offwhite/50 font-semibold"><td colSpan={3} className="p-3">Total Deposited</td><td className="p-3 text-right tabular-nums">{money(record.totalAmount, record.currencyCode)}</td></tr></tfoot>
        </table></div>
      </TransactionSection>
      <TransactionTotalsSummary number={3} title="Totals Summary" rows={[{ label: "Source receipts", value: record.items.length }, { label: "Currency", value: record.currencyCode }]} totalLabel="Total Deposit" totalValue={money(record.totalAmount, record.currencyCode)} />
      <TransactionSection number={4} title={record.status === "DRAFT" ? "Proposed Accounting Entries" : "Accounting Entries"} collapsible flush className="overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-offwhite text-xs"><tr><th className="p-3">Account Code</th><th className="p-3">Account Title</th><th className="p-3 text-right">Debit</th><th className="p-3 text-right">Credit</th></tr></thead>
          <tbody><tr className="border-t border-darknavy/8"><td className="p-3">{record.bankAccountCode}</td><td className="p-3">{record.bankAccountTitle}</td><td className="p-3 text-right tabular-nums">{money(record.totalAmount, record.currencyCode)}</td><td className="p-3 text-right">—</td></tr>
            {record.items.map((item) => <tr key={`${item.sourceType}:${item.sourceId}`} className="border-t border-darknavy/8"><td className="p-3">{item.sourceAccountCode}</td><td className="p-3">{item.sourceAccountTitle} <span className="text-darknavy/60">· {item.sourceNo}</span></td><td className="p-3 text-right">—</td><td className="p-3 text-right tabular-nums">{money(item.amount, record.currencyCode)}</td></tr>)}
          </tbody><tfoot><tr className="border-t border-darknavy/15 bg-offwhite/50 font-semibold"><td colSpan={2} className="p-3">Total</td><td className="p-3 text-right tabular-nums">{money(record.totalAmount, record.currencyCode)}</td><td className="p-3 text-right tabular-nums">{money(record.totalAmount, record.currencyCode)}</td></tr></tfoot>
        </table></div>
      </TransactionSection>
      <SalesDocumentSupportSections moduleCode="BD" moduleName="Bank Deposit" apiPath="/cash-receipts/bank-deposit" recordId={record.id} status={record.status === "FOR_APPROVAL" ? "For Approval" : record.status} number={5}
        attachments={<div className="grid gap-3"><TransactionFileAttachmentFields attachments={record.status === "DRAFT" ? draftAttachments : record.attachments} inputId="bank-deposit-view-attachments" inputName="bankDepositViewAttachments" isReadonly={record.status !== "DRAFT"} compact preserveDataUrl maxFileSizeBytes={2_000_000} maxTotalFileSizeBytes={5_000_000} uploadTitle="Upload Deposit Slip or Supporting Document" onAttachmentsChange={(next) => { setDraftAttachments(next); setAttachmentsDirty(true); }} />
          {record.status === "DRAFT" && attachmentsDirty && <button type="button" disabled={busy} className={moduleHeaderActionClassNames.secondary} onClick={saveAttachments}>{busy ? "Saving..." : "Save Attachments"}</button>}</div>} />
    </>}
    <AppDialog isOpen={pendingAction !== null} isPending={busy} title={pendingAction === "post" ? "Submit Bank Deposit?" : "Cancel Bank Deposit?"}
      description={pendingAction === "post" ? "An applicable approval rule will route this deposit for approval. Otherwise, it will post now." : "This will cancel the draft deposit."}
      confirmLabel={pendingAction === "post" ? "Submit Deposit" : "Cancel Draft"} tone={pendingAction === "post" ? "question" : "danger"}
      onCancel={() => setPendingAction(null)} onConfirm={async () => { if (pendingAction) await changeStatus(pendingAction); }} />
  </section>;
}

function ReadOnlyField({ label, value }: { label: string; value: string | null }) {
  return <div className="min-w-0"><div className="mb-1 text-xs font-medium text-darknavy/65">{label}</div><div className="flex min-h-10 items-center break-words rounded-md border border-darknavy/15 bg-darknavy/5 px-3 py-2 text-sm font-medium text-darknavy">{value || "—"}</div></div>;
}
