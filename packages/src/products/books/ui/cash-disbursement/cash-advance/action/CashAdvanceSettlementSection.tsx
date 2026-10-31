"use client";
import { useCashAdvanceSettlement } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceSettlement";
import type { LiquidationStatus, SettlementPurpose } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";

import Link from "next/link";
import { useMemo, useState } from "react";

import { CashVoucherAddLink, getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink, getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { CollectionReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/collection-receipt/CollectionReceiptConstants";
import { OfficialReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";

import { cancelCashAdvanceRelease, closeCashAdvanceSettlement, createCashAdvanceLiquidation, linkCashAdvanceSettlementDocument, reopenCashAdvanceForReconciliation, transitionCashAdvanceLiquidation, updateCashAdvanceLiquidation } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

type Line = { id: string; accountId: string; amount: string; entrySide: "DEBIT" | "CREDIT"; particulars: string; evidenceRef: string };
const blankLine = (id = "new-1"): Line => ({ id, accountId: "", amount: "", entrySide: "DEBIT", particulars: "", evidenceRef: "" });
const transitions: Partial<Record<LiquidationStatus, LiquidationStatus[]>> = {
  DRAFT: ["FOR_REVIEW"], FOR_REVIEW: ["FOR_APPROVAL", "RETURNED_FOR_CORRECTION"],
  FOR_APPROVAL: ["APPROVED", "RETURNED_FOR_CORRECTION", "REJECTED"],
  RETURNED_FOR_CORRECTION: ["DRAFT"], APPROVED: ["POSTED"], POSTED: ["REVERSED"],
};
const label = (status: string) => status.replaceAll("_", " ").toLowerCase().replace(/(^| )\w/g, (letter) => letter.toUpperCase());

export function CashAdvanceSettlementSection({ id, transactionNo }: { id: string; transactionNo: string }) {
  const { summary, accounts, mutation, run } = useCashAdvanceSettlement(id);
  const [lines, setLines] = useState<Line[]>([blankLine()]);
  const [isFinal, setIsFinal] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  const [documentType, setDocumentType] = useState<"CV" | "DV" | "AR" | "CR" | "OR">("CV");
  const [purpose, setPurpose] = useState<SettlementPurpose>("ADVANCE_RELEASE");
  const [documentId, setDocumentId] = useState("");
  const [cancelAmount, setCancelAmount] = useState("");
  const updateLine = (rowId: string, change: Partial<Line>) => setLines((current) => current.map((line) => line.id === rowId ? { ...line, ...change } : line));
  const accountOptions = accounts.data ?? [];
  const data = summary.data;
  const money = (value: string) => formatCurrency(Number(value), data?.currencyCode ?? "PHP");
  const canCreate = Boolean(data?.permissions.canCreate && !data.classificationWarning && data.requestStatus === "Approved" && data.lifecycle === "Open");
  const createReason = data?.classificationWarning ?? (!data?.permissions.canCreate ? "CA create permission required" : data.requestStatus !== "Approved" ? "Approve the request first" : data.lifecycle !== "Open" ? "CA is closed" : "");
  const canUpdate = Boolean(data?.permissions.canUpdate && !data.classificationWarning);
  const canWriteLines = canCreate || Boolean(editingBatchId && canUpdate);
  const canRelease = Boolean(data && Number(data.amounts.requested) - Number(data.amounts.releaseCancelled) - Number(data.amounts.released) > 0);
  const needsReimbursement = Boolean(data?.outcome === "For Reimbursement" && Number(data.amounts.reimbursementOutstanding) > 0);
  const needsRefund = Boolean(data?.outcome === "For Refund" && Number(data.amounts.advanceOutstanding) > 0);
  const pendingReimbursement = data?.documents.some((document) => document.purpose === "REIMBURSEMENT" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status));
  const pendingRefund = data?.documents.some((document) => document.purpose === "REFUND" && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status));
  const columns = useMemo<ModuleDataEntryColumn<Line>[]>(() => [
    { id: "side", header: "Side", widthClassName: "min-w-[90px]", renderCell: (row) =>
      <select aria-label="Entry side" disabled={!canWriteLines} className="w-full rounded border p-1" value={row.entrySide} onChange={(event) => updateLine(row.id, { entrySide: event.target.value as "DEBIT" | "CREDIT" })}>
        <option value="DEBIT">Debit</option><option value="CREDIT">Credit tax</option>
      </select> },
    { id: "account", header: "Expense / asset / tax account", widthClassName: "min-w-[220px]", renderCell: (row) =>
      <select aria-label="Posting account" disabled={!canWriteLines} className="w-full rounded border p-1" value={row.accountId} onChange={(event) => updateLine(row.id, { accountId: event.target.value })}>
        <option value="">Select account</option>
        {accountOptions.map((account) => <option key={account.accountId} value={account.accountId}>{account.accountCode} · {account.accountTitle}</option>)}
      </select> },
    { id: "amount", header: "Amount", widthClassName: "min-w-[130px]", renderCell: (row) =>
      <input aria-label="Expense amount" disabled={!canWriteLines} type="number" min="0.01" step="0.01" className="w-full rounded border p-1" value={row.amount} onChange={(event) => updateLine(row.id, { amount: event.target.value })} /> },
    { id: "evidence", header: "Evidence reference", widthClassName: "min-w-[170px]", renderCell: (row) =>
      <input aria-label="Evidence reference" disabled={!canWriteLines} className="w-full rounded border p-1" value={row.evidenceRef} onChange={(event) => updateLine(row.id, { evidenceRef: event.target.value })} /> },
    { id: "particulars", header: "Particulars", widthClassName: "min-w-[200px]", renderCell: (row) =>
      <input aria-label="Particulars" disabled={!canWriteLines} className="w-full rounded border p-1" value={row.particulars} onChange={(event) => updateLine(row.id, { particulars: event.target.value })} /> },
  ], [accountOptions, canWriteLines]);
  const sourceLink = (type: "CV" | "DV" | "AR" | "CR" | "OR", documentIdValue: string) =>
    type === "CV" ? getCashVoucherViewLink(documentIdValue) : type === "DV" ? getDisbursementVoucherViewLink(documentIdValue) : `${type === "CR" ? CollectionReceiptHref : type === "OR" ? OfficialReceiptHref : AcknowledgementReceiptHref}/view/${documentIdValue}`;
  const releaseQuery = new URLSearchParams({ sourceCaNo: transactionNo });
  return (
    <TransactionSection collapsible number={6} title="Liquidation & settlement" className="transaction-compact-fields transaction-square-compact-fields">
      <div className="space-y-5 p-4">
        {summary.isLoading ? <p>Loading settlement…</p> : summary.isError ? <p role="alert">Settlement is unavailable. Refresh to retry.</p> : data ? <>
          {data.classificationWarning && <p role="alert" className="rounded border border-amber-300 p-2 text-sm">{data.classificationWarning}</p>}
          {data.historicalWarning && <p role="alert" className="rounded border border-amber-300 p-2 text-sm">{data.historicalWarning}</p>}
          <div className="flex flex-wrap gap-2 text-sm"><span>Request: {data.requestStatus}</span><span>Release: {data.releaseStatus}</span><span>Liquidation: {data.liquidationProgress}</span><span>Settlement: {data.settlementStatus}</span><span>Lifecycle: {data.financialStatus}</span>{data.overdue && <span>Overdue</span>}</div>
          <p className="font-medium">{data.displayStatus}{data.outcome ? ` · ${data.outcome}` : ""}</p>
          <dl className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
            {([["requested", "Requested"], ["approved", "Approved"], ["released", "Released"], ["liquidated", "Liquidated"], ["refunded", "Refunded"], ["reimbursed", "Reimbursed"], ["advanceOutstanding", "Advance outstanding"], ["reimbursementOutstanding", "Reimbursement outstanding"]] as const).map(([key, title]) =>
              <div key={key} className="rounded border p-2"><dt>{title}</dt><dd className="font-semibold">{money(data.amounts[key])}</dd></div>)}
          </dl>
          {needsReimbursement ? (
            <div className="rounded border border-skyblue p-3 text-sm">
              <h3 className="font-semibold">Insufficient advance · reimburse the employee</h3>
              <p>Posted liquidation exceeds the released advance by {money(data.amounts.reimbursementOutstanding)}. Use Copy From to create a reimbursement DV or CV. The posted voucher updates this settlement automatically.</p>
            </div>
          ) : needsRefund ? (
            <div className="rounded border border-skyblue p-3 text-sm">
              <h3 className="font-semibold">Excess advance · collect the balance</h3>
              <p>The employee must return {money(data.amounts.advanceOutstanding)}. Use Copy From to create an AR, CR or OR refund. The posted receipt updates this settlement automatically.</p>
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2 text-sm">
            {data.permissions.canCreateCv && canUpdate && data.requestStatus === "Approved" && canRelease && data.lifecycle === "Open" ? <Link href={`${CashVoucherAddLink}?${releaseQuery}`} className="underline">Create release CV</Link> : <span title="Approval, open release balance, CA update and CV create permissions required" className="cursor-not-allowed text-slate-400">Create release CV</span>}
            {data.permissions.canCreateDv && canUpdate && data.requestStatus === "Approved" && canRelease && data.lifecycle === "Open" ? <Link href={`${DisbursementVoucherAddLink}?${releaseQuery}`} className="underline">Create release DV</Link> : <span title="Approval, open release balance, CA update and DV create permissions required" className="cursor-not-allowed text-slate-400">Create release DV</span>}
            {needsReimbursement && !pendingReimbursement && <>
              {data.permissions.canCreateDv && !data.classificationWarning ? <Link href={`${DisbursementVoucherAddLink}?${new URLSearchParams({ sourceCaNo: transactionNo, settlement: "reimbursement" })}`} className="underline">Create reimbursement DV</Link> : <span title="DV create permission required" className="cursor-not-allowed text-slate-400">Create reimbursement DV</span>}
              {data.permissions.canCreateCv && !data.classificationWarning ? <Link href={`${CashVoucherAddLink}?${new URLSearchParams({ sourceCaNo: transactionNo, settlement: "reimbursement" })}`} className="underline">Create reimbursement CV</Link> : <span title="CV create permission required" className="cursor-not-allowed text-slate-400">Create reimbursement CV</span>}
            </>}
            {needsReimbursement && pendingReimbursement && <span className="text-slate-600">Reimbursement document in progress</span>}
            {needsRefund && !pendingRefund && !data.classificationWarning && <>
              {data.permissions.canCreateAr && <Link href={`${AcknowledgementReceiptHref}/add?${new URLSearchParams({ sourceCaNo: transactionNo, settlement: "refund" })}`} className="underline">Create refund AR</Link>}
              {data.permissions.canCreateCr && <Link href={`${CollectionReceiptHref}/add?${new URLSearchParams({ sourceCaNo: transactionNo, settlement: "refund" })}`} className="underline">Create refund CR</Link>}
              {data.permissions.canCreateOr && <Link href={`${OfficialReceiptHref}/add?${new URLSearchParams({ sourceCaNo: transactionNo, settlement: "refund" })}`} className="underline">Create refund OR</Link>}
            </>}
            {needsRefund && pendingRefund && <span className="text-slate-600">Refund receipt in progress</span>}
          </div>
          <p className="text-xs text-slate-600">Copy From fills the CA reference, employee, amount and settlement account. Drafts and approvals do not move the balance. The link below also accepts a separately prepared posted document.</p>
          <div className="rounded border p-3">
            <h3 className="font-semibold">Linked cash documents</h3>
            {data.documents.length === 0 && <p className="mt-2 text-sm text-slate-600">No cash documents linked yet.</p>}
            <ul className="mt-2 space-y-1 text-sm">{data.documents.map((document) =>
              <li key={document.id}><Link className="underline" href={sourceLink(document.type, document.documentId)}>{document.type} {document.number ?? document.documentId}</Link> · {label(document.purpose)} · {money(document.amount)} · {document.effective ? "Posted" : document.status}</li>)}</ul>
            <div className="mt-3 flex flex-wrap gap-2">
              <select aria-label="Document purpose" className="rounded border p-2" value={purpose} onChange={(event) => {
                const next = event.target.value as SettlementPurpose; setPurpose(next); setDocumentType(next === "REFUND" ? "AR" : "CV");
              }}>
                <option value="ADVANCE_RELEASE">Advance release</option><option value="REIMBURSEMENT">Reimbursement</option><option value="REFUND">Refund receipt</option>
              </select>
              <select aria-label="Document type" className="rounded border p-2" value={documentType} onChange={(event) => setDocumentType(event.target.value as "CV" | "DV" | "AR" | "CR" | "OR")}>
                {(purpose === "REFUND" ? ["AR", "CR", "OR"] : ["CV", "DV"]).map((type) => <option key={type}>{type}</option>)}
              </select>
              <input aria-label="Posted document ID" className="rounded border p-2" placeholder="Posted document ID" value={documentId} onChange={(event) => setDocumentId(event.target.value)} />
              <button type="button" className="rounded bg-darknavy px-3 py-2 text-white disabled:opacity-50" disabled={!canUpdate || !documentId || mutation.isPending} title={!canUpdate ? "CA update permission required" : !documentId ? "Enter a posted document ID" : ""} onClick={() => run(() => linkCashAdvanceSettlementDocument(id, { documentType, documentId, purpose }))}>Link posted document</button>
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">Liquidation batches</h3>
            {data.batches.length === 0 && <p className="text-sm text-slate-600">No liquidation batches yet.</p>}
            {data.batches.map((batch) => <div key={batch.id} className="rounded border p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2"><span>#{batch.id} · {money(batch.amount)} · {label(batch.status)}{batch.isFinal ? " · Final" : " · Interim"}</span>
                {batch.status === "DRAFT" && <button type="button" className="rounded border px-2 py-1 disabled:opacity-50" disabled={!canUpdate || mutation.isPending} title={!canUpdate ? "CA update permission required" : ""} onClick={() => {
                  setEditingBatchId(batch.id); setIsFinal(batch.isFinal); setRemarks(batch.remarks ?? "");
                  setLines(batch.lines.map((line) => ({ id: line.id, accountId: line.accountId, amount: line.amount, entrySide: line.entrySide, particulars: line.particulars ?? "", evidenceRef: line.evidenceRef ?? "" })));
                }}>Edit draft</button>}
                {(transitions[batch.status] ?? []).map((next) => <button key={next} type="button" className="rounded border px-2 py-1 disabled:opacity-50" disabled={!canUpdate || mutation.isPending || (next === "APPROVED" && !batch.canApprove)} title={!canUpdate ? "CA update permission required" : next === "APPROVED" && !batch.canApprove ? "Preparer cannot approve their own liquidation" : ""} onClick={() => run(() => transitionCashAdvanceLiquidation(id, batch.id, next))}>{label(next)}</button>)}
              </div>
              <ul className="mt-1 text-slate-600">{batch.lines.map((line) => <li key={line.id}>{label(line.entrySide)} {money(line.amount)} · Account #{line.accountId} · {line.evidenceRef}</li>)}</ul>
            </div>)}
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">{editingBatchId ? `Edit liquidation #${editingBatchId}` : "New liquidation"}</h3>
            {accounts.isLoading ? <p role="status" className="text-sm">Loading posting accounts…</p> : accounts.isError ? <p role="alert" className="text-sm">Could not load posting accounts. <button type="button" className="underline" onClick={() => void accounts.refetch()}>Retry</button></p> : accountOptions.length === 0 ? <p className="text-sm text-slate-600">No posting accounts available.</p> : null}
            <ModuleDataEntry rowNumberColumnWidth={48} bordered rows={lines} columns={columns} title="Expense allocations" isReadonly={!canWriteLines} hideHeader={false}
              onAddRows={(count) => setLines((current) => [...current, ...Array.from({ length: count }, () => blankLine(crypto.randomUUID()))])}
              onDuplicateRow={(rowId) => setLines((current) => [...current, { ...current.find((line) => line.id === rowId)!, id: crypto.randomUUID() }])}
              onInsertRow={(rowId) => setLines((current) => [...current.slice(0, current.findIndex((line) => line.id === rowId)), blankLine(crypto.randomUUID()), ...current.slice(current.findIndex((line) => line.id === rowId))])}
              onMoveRow={() => undefined}
              onRemoveRow={(rowId) => setLines((current) => current.filter((line) => line.id !== rowId))} />
            <label className="flex items-center gap-2"><input type="checkbox" checked={isFinal} onChange={(event) => setIsFinal(event.target.checked)} />Final liquidation</label>
            <input aria-label="Liquidation remarks" className="w-full rounded border p-2" placeholder="Remarks" value={remarks} onChange={(event) => setRemarks(event.target.value)} />
            <button type="button" className="rounded bg-darknavy px-3 py-2 text-white disabled:opacity-50" disabled={!canWriteLines || mutation.isPending} title={editingBatchId ? (!canUpdate ? "CA update permission required" : "") : createReason} onClick={() => run(async () => {
              const input = { isFinal, remarks, lines: lines.map(({ accountId, amount, entrySide, particulars, evidenceRef }) => ({ accountId, amount, entrySide, particulars, evidenceRef })) };
              if (editingBatchId) await updateCashAdvanceLiquidation(id, editingBatchId, input);
              else await createCashAdvanceLiquidation(id, input);
              setLines([blankLine()]); setRemarks(""); setIsFinal(false); setEditingBatchId(null);
            })}>{editingBatchId ? "Update liquidation draft" : "Save liquidation draft"}</button>
            {editingBatchId && <button type="button" className="ml-2 rounded border px-3 py-2" onClick={() => { setEditingBatchId(null); setLines([blankLine()]); setRemarks(""); setIsFinal(false); }}>Cancel edit</button>}
            {!editingBatchId && createReason && <span className="ml-2 text-xs text-slate-600">{createReason}</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input aria-label="Unreleased amount to cancel" className="rounded border p-2" placeholder="Unreleased amount to cancel" value={cancelAmount} onChange={(event) => setCancelAmount(event.target.value)} />
            <button type="button" className="rounded border px-3 py-2 disabled:opacity-50" disabled={!data.permissions.canCancel || !cancelAmount || mutation.isPending} title={!data.permissions.canCancel ? "CA cancel permission required" : ""} onClick={() => run(() => cancelCashAdvanceRelease(id, cancelAmount))}>Cancel release remainder</button>
            <button type="button" className="rounded bg-darknavy px-3 py-2 text-white disabled:opacity-50" disabled={!data.canClose || !canUpdate || mutation.isPending} title={!data.canClose ? "Final posting, release and settlement must reconcile" : !canUpdate ? "CA update permission required" : ""} onClick={() => run(() => closeCashAdvanceSettlement(id))}>Close Cash Advance</button>
            {data.needsReconciliation && <button type="button" className="rounded border px-3 py-2 disabled:opacity-50" disabled={!canUpdate || mutation.isPending} title={!canUpdate ? "CA update permission required" : ""} onClick={() => run(() => reopenCashAdvanceForReconciliation(id))}>Reopen for reconciliation</button>}
          </div>
        </> : <p>No settlement data available.</p>}
      </div>
    </TransactionSection>
  );
}
