"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { BankDepositApi } from "@gr8books/frontend/products/books/services/cash-receipts/bank-deposit/BankDepositApi";
import { matchStatementDeposits, suggestStatementChecks, type BankStatementLine } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankStatementPreviewData";
import { formatBankReconciliationAmount } from "@gr8books/frontend/products/books/data/cash-receipts/bank-reconciliation/BankReconciliationData";
import { readBankStatementPreview } from "@gr8books/frontend/products/books/services/cash-receipts/bank-reconciliation/BankStatementPreviewApi";
import { BankReconciliationPersistenceApi, type ReleasedCheckCandidate, type SavedReconciliation, type SavedReconciliationLine } from "@gr8books/frontend/products/books/services/cash-receipts/bank-reconciliation/BankReconciliationPersistenceApi";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { BankReconciliationQueryKeys } from "@gr8books/frontend/products/books/constants/cash-receipts/bank-reconciliation/BankReconciliationQueryKeys";

type Props = { bankId: string; endingDate: string; bankBalance: number; isBankBalanceEntered: boolean; isReadonly: boolean; number: number; onSaveStateChange?: (canSave: boolean, isSaving: boolean, requestSave: () => void) => void };

export function BankReconciliationStatementPreview({ bankId, endingDate, bankBalance, isBankBalanceEntered, isReadonly, number, onSaveStateChange }: Props) {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const branchUnitId = Number(activeBranchId);
  const [preview, setPreview] = useState<{
    key: string;
    fileName: string;
    lines: BankStatementLine[];
  } | null>(null);
  const [error, setError] = useState("");
  const [isReading, setIsReading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [pendingCheck, setPendingCheck] = useState<{ line: SavedReconciliationLine; check: ReleasedCheckCandidate } | null>(null);
  const [isConfirmingCheck, setIsConfirmingCheck] = useState(false);
  const [savedRecord, setSavedRecord] = useState<SavedReconciliation | null>(null);
  const [manualDepositIds, setManualDepositIds] = useState<Record<string, string>>({});
  const previewKey = `${activeCompanyId}:${activeBranchId}:${bankId}:${endingDate}`;
  const currentPreview = preview?.key === previewKey ? preview : null;
  const depositsQuery = useQuery({
    queryKey: BankReconciliationQueryKeys.postedDeposits(activeCompanyId, branchUnitId),
    queryFn: () => BankDepositApi.list(branchUnitId),
    enabled: Boolean(activeCompanyId && activeBranchId && bankId),
  });
  const checksQuery = useQuery({
    queryKey: BankReconciliationQueryKeys.releasedChecks(activeCompanyId, branchUnitId, bankId, endingDate),
    queryFn: () => BankReconciliationPersistenceApi.releasedChecks(branchUnitId, bankId, endingDate),
    enabled: Boolean(activeCompanyId && activeBranchId && bankId && endingDate),
  });
  const savedQueryKey = BankReconciliationQueryKeys.savedStatements(activeCompanyId, branchUnitId);
  const savedQuery = useQuery({
    queryKey: savedQueryKey,
    queryFn: () => BankReconciliationPersistenceApi.list(branchUnitId),
    enabled: Boolean(activeCompanyId && activeBranchId),
  });
  const deposits = useMemo(() => (depositsQuery.data ?? []).filter((deposit) =>
    deposit.status === "POSTED" && deposit.bankAccountId === bankId && deposit.depositDate <= endingDate,
  ), [depositsQuery.data, bankId, endingDate]);
  const matches = useMemo(() => currentPreview
    ? matchStatementDeposits(currentPreview.lines, deposits, endingDate)
    : [], [currentPreview, deposits, endingDate]);
  const checkSuggestions = useMemo(() => suggestStatementChecks(currentPreview?.lines ?? [], checksQuery.data ?? [], endingDate), [currentPreview, checksQuery.data, endingDate]);
  const checkSuggestionByRow = new Map(checkSuggestions.map((suggestion) => [suggestion.row, suggestion]));
  const exactCount = matches.filter((match) => match.status === "exact").length;
  const reviewCount = matches.filter((match) => match.status !== "exact").length;
  const canSave = Boolean(currentPreview && !isReadonly && bankId && activeBranchId && isBankBalanceEntered && !depositsQuery.isPending && !depositsQuery.isError &&
    currentPreview.lines.length > 0 && matches.every((match) => match.status !== "invalid" && match.status !== "after-cutoff"));
  useEffect(() => {
    onSaveStateChange?.(canSave && !isSaving, isSaving, () => setIsSaveDialogOpen(true));
  }, [canSave, isSaving, onSaveStateChange]);
  const currentSavedRecord = savedRecord?.bankAccountId === bankId && savedRecord.branchUnitId === branchUnitId
    ? savedRecord : null;
  const savedChecksQuery = useQuery({
    queryKey: BankReconciliationQueryKeys.releasedChecks(activeCompanyId, branchUnitId, bankId, currentSavedRecord?.endingDate),
    queryFn: () => BankReconciliationPersistenceApi.releasedChecks(branchUnitId, bankId, currentSavedRecord!.endingDate),
    enabled: Boolean(activeCompanyId && activeBranchId && bankId && currentSavedRecord),
  });
  const savedDepositChoices = (depositsQuery.data ?? []).filter((deposit) =>
    currentSavedRecord && deposit.status === "POSTED" && deposit.bankAccountId === bankId && deposit.depositDate <= currentSavedRecord.endingDate,
  );
  const savedCheckSuggestions = currentSavedRecord ? suggestStatementChecks(
    currentSavedRecord.lines.map((line) => ({ row: line.row, date: line.date, reference: line.reference, description: line.description, debit: line.debit, credit: line.credit, error: "" })),
    savedChecksQuery.data ?? [], currentSavedRecord.endingDate,
  ) : [];
  const savedCheckByRow = new Map(savedCheckSuggestions.map((suggestion) => [suggestion.row, suggestion]));

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setPreview(null);
    setIsReading(true);
    try {
      const lines = await readBankStatementPreview(file);
      setPreview({ key: previewKey, fileName: file.name, lines });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not read the statement file.");
    } finally {
      setIsReading(false);
    }
  }

  async function handleSave() {
    if (!currentPreview || !canSave) return;
    setIsSaveDialogOpen(false);
    setIsSaving(true);
    setError("");
    try {
      const saved = await BankReconciliationPersistenceApi.saveStatement({
        branchUnitId,
        bankAccountId: bankId,
        endingDate,
        statementEndingBalance: Number(bankBalance),
        statementFileName: currentPreview.fileName,
        lines: currentPreview.lines,
      });
      setSavedRecord(saved);
      setPreview(null);
      await queryClient.invalidateQueries({ queryKey: BankReconciliationQueryKeys.all });
    } catch (caught) {
      setError(getApiErrorMessage(caught, "Could not save the statement."));
    } finally {
      setIsSaving(false);
    }
  }

  async function openSaved(id: string) {
    setError("");
    try {
      setSavedRecord(await BankReconciliationPersistenceApi.one(id));
    } catch (caught) {
      setError(getApiErrorMessage(caught, "Could not load the saved statement."));
    }
  }

  async function changeClearance(lineId: string, depositId?: string) {
    if (!currentSavedRecord) return;
    setError("");
    try {
      const updated = depositId
        ? await BankReconciliationPersistenceApi.clear(currentSavedRecord.id, lineId, depositId)
        : await BankReconciliationPersistenceApi.unclear(currentSavedRecord.id, lineId);
      setSavedRecord(updated);
      await queryClient.invalidateQueries({ queryKey: BankReconciliationQueryKeys.all });
    } catch (caught) {
      setError(getApiErrorMessage(caught, "Could not update clearance."));
    }
  }

  async function confirmCheck() {
    if (!currentSavedRecord || !pendingCheck) return;
    setIsConfirmingCheck(true);
    setError("");
    try {
      const updated = await BankReconciliationPersistenceApi.confirmCheck(currentSavedRecord.id, pendingCheck.line.id, pendingCheck.check.voucherId, pendingCheck.check.checkNo);
      setSavedRecord(updated);
      setPendingCheck(null);
      await queryClient.invalidateQueries({ queryKey: BankReconciliationQueryKeys.all });
    } catch (caught) {
      setError(getApiErrorMessage(caught, "Could not confirm check clearance."));
    } finally {
      setIsConfirmingCheck(false);
    }
  }

  return (
    <>
    <TransactionSection number={number} title="Bank Statement Match Preview">
      <p className="text-sm text-darknavy/60">
        Upload a standard CSV or XLSX with Date, Reference, Debit, and Credit columns. Dates must be YYYY-MM-DD. Exact deposit matches are rechecked and cleared by the server; check matches are suggestions only.
      </p>
      <div className="mt-4 grid gap-1 sm:max-w-xl">
        <label htmlFor="bank-recon-statement-preview" className="text-sm font-semibold text-darknavy">Bank Statement</label>
        <input
          id="bank-recon-statement-preview"
          type="file"
          accept=".csv,.xlsx"
          disabled={isReadonly || !bankId || !activeBranchId || isReading}
          onChange={(event) => {
            void handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
          className="block w-full rounded-md border border-darknavy/15 bg-white px-3 py-2 text-sm text-darknavy file:mr-3 file:rounded-md file:border-0 file:bg-skyblue file:px-3 file:py-1 file:font-semibold file:text-white disabled:opacity-50"
        />
        {isReading && <p className="text-xs text-darknavy/60">Reading statement...</p>}
        {error && <p role="alert" className="text-xs font-semibold text-coralpink">{error}</p>}
      </div>
      {currentPreview && (
        <>
          <p className="mt-4 text-xs font-semibold text-darknavy">
            {currentPreview.fileName}: {exactCount} exact candidate{exactCount === 1 ? "" : "s"}, {reviewCount} for review
          </p>
          <p className="mt-3 text-xs font-medium text-darknavy/65">Review the matches below, then use Save SOA at the top of the page to persist this statement and clear unique exact deposit matches.</p>
          {!canSave && <p className="mt-2 text-xs text-coralpink">Resolve invalid or after-cutoff rows and load posted deposits before saving.</p>}
          {depositsQuery.isPending ? (
            <p className="mt-2 text-xs text-darknavy/60">Loading posted deposits for comparison...</p>
          ) : depositsQuery.isError ? (
            <p role="alert" className="mt-2 text-xs font-semibold text-coralpink">Could not load posted deposits. Matching is unavailable.</p>
          ) : (
            <div className="mt-3 overflow-x-auto rounded-md border border-darknavy/10">
              <table className="w-full min-w-[850px] text-left text-sm text-darknavy">
                <thead className="bg-offwhite text-xs font-semibold">
                  <tr>
                    <th className="px-3 py-2">Row</th>
                    <th className="px-3 py-2">Date</th>
                    <th className="px-3 py-2">Reference</th>
                    <th className="px-3 py-2 text-right">Debit</th>
                    <th className="px-3 py-2 text-right">Credit</th>
                    <th className="px-3 py-2">Result</th>
                    <th className="px-3 py-2">Matched Source</th>
                  </tr>
                </thead>
                <tbody>
                  {matches.map((match) => (
                    <tr key={match.line.row} className="border-t border-darknavy/10">
                      <td className="px-3 py-2">{match.line.row}</td>
                      <td className="px-3 py-2">{match.line.date || "—"}</td>
                      <td className="px-3 py-2">{match.line.reference || "—"}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{match.line.debit ? formatBankReconciliationAmount(match.line.debit) : "—"}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{match.line.credit ? formatBankReconciliationAmount(match.line.credit) : "—"}</td>
                      <td className="px-3 py-2">
                        <span className={match.status === "exact" ? "font-semibold text-emerald-700" : "font-semibold text-coralpink"}>
                          {match.line.debit > 0 && checkSuggestionByRow.get(match.line.row)?.status === "suggested" ? "Suggested check" : match.status === "exact" ? "Exact deposit candidate" : "Review"}
                        </span>
                        <span className="block text-[11px] text-darknavy/60">{match.line.debit > 0 && checksQuery.isPending ? "Loading released checks..." : match.line.debit > 0 && checksQuery.isError ? "Released checks unavailable." : match.line.debit > 0 ? checkSuggestionByRow.get(match.line.row)?.reason ?? match.reason : match.reason}</span>
                      </td>
                      <td className="px-3 py-2">
                        {match.depositId ? <Link className="font-semibold text-skyblue hover:underline" href={`/books/cash-receipts/bank-deposit/view/${match.depositId}`}>{match.depositNo}</Link>
                          : checkSuggestionByRow.get(match.line.row)?.voucherId ? <Link className="font-semibold text-skyblue hover:underline" href={`/books/cash-disbursements/disbursement-voucher/view/${checkSuggestionByRow.get(match.line.row)?.voucherId}`}>{checkSuggestionByRow.get(match.line.row)?.voucherNo}</Link>
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      <div className="mt-5 border-t border-darknavy/10 pt-4">
        <h3 className="text-xs font-bold text-darknavy">Saved SOA Imports</h3>
        {savedQuery.isPending ? <p className="mt-2 text-xs text-darknavy/60">Loading saved statements...</p>
          : savedQuery.isError ? <p role="alert" className="mt-2 text-xs font-semibold text-coralpink">Could not load saved statements.</p>
          : (savedQuery.data ?? []).filter((record) => record.bankAccountId === bankId).length === 0
            ? <p className="mt-2 text-xs text-darknavy/60">No saved SOA for this bank and branch yet.</p>
            : <div className="mt-2 flex flex-wrap gap-2">
                {(savedQuery.data ?? []).filter((record) => record.bankAccountId === bankId).map((record) => (
                  <button key={record.id} type="button" onClick={() => void openSaved(record.id)} className="rounded-md border border-darknavy/15 bg-offwhite px-3 py-2 text-left text-xs text-darknavy hover:border-skyblue/50">
                    <span className="block font-semibold">{record.statementFileName}</span>
                    <span className="text-darknavy/60">BR date {record.endingDate} · {record.lineCount} lines</span>
                  </button>
                ))}
              </div>}
      </div>
      {currentSavedRecord && (
        <div className="mt-5 border-t border-darknavy/10 pt-4">
          <h3 className="text-xs font-bold text-darknavy">Saved: {currentSavedRecord.statementFileName}</h3>
          <p className="mt-1 text-xs text-darknavy/60">Deposit clearance and confirmed check clearance are saved with an audit trail. Check clearance is final.</p>
          <div className="mt-3 overflow-x-auto rounded-md border border-darknavy/10">
            <table className="w-full min-w-[850px] text-left text-sm text-darknavy">
              <thead className="bg-offwhite text-[11px] font-semibold"><tr>
                <th className="px-3 py-2">Row</th><th className="px-3 py-2">Date</th><th className="px-3 py-2">Reference</th>
                <th className="px-3 py-2 text-right">Debit</th><th className="px-3 py-2 text-right">Credit</th>
                <th className="px-3 py-2">Status</th><th className="px-3 py-2">Matched Source / Action</th>
              </tr></thead>
              <tbody>{currentSavedRecord.lines.map((line) => {
                const occupied = new Set(currentSavedRecord.lines.map((item) => item.bankDepositId).filter(Boolean));
                const choices = savedDepositChoices.filter((deposit) => deposit.totalAmount === line.credit && !occupied.has(deposit.id));
                const suggestion = savedCheckByRow.get(line.row);
                const suggestedCheck = suggestion?.status === "suggested" ? (savedChecksQuery.data ?? []).find((check) => check.id === suggestion.checkId) : undefined;
                const validCheck = suggestedCheck && suggestedCheck.releasedAt <= new Date(`${line.date}T23:59:59.999+08:00`).toISOString() && (!suggestedCheck.checkDate || suggestedCheck.checkDate <= line.date)
                  ? suggestedCheck : undefined;
                return <tr key={line.id} className="border-t border-darknavy/10">
                  <td className="px-3 py-2">{line.row}</td><td className="px-3 py-2">{line.date}</td><td className="px-3 py-2">{line.reference || "—"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{line.debit ? formatBankReconciliationAmount(line.debit) : "—"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{line.credit ? formatBankReconciliationAmount(line.credit) : "—"}</td>
                  <td className="px-3 py-2 font-semibold">{line.status}</td>
                  <td className="px-3 py-2">
                    {line.bankDepositId ? <div className="flex items-center gap-2">
                      <Link className="font-semibold text-skyblue hover:underline" href={`/books/cash-receipts/bank-deposit/view/${line.bankDepositId}`}>{line.depositNo}</Link>
                      {!isReadonly && <button type="button" className="font-semibold text-coralpink hover:underline" onClick={() => void changeClearance(line.id)}>Unclear</button>}
                    </div> : line.checkVoucherId ? <Link className="font-semibold text-skyblue hover:underline" href={`/books/cash-disbursements/disbursement-voucher/view/${line.checkVoucherId}`}>{line.checkVoucherNo} · Check {line.checkNo}</Link>
                    : line.debit > 0 && line.status === "UNSUPPORTED" ? validCheck ? <div className="flex items-center gap-2">
                      <Link className="font-semibold text-skyblue hover:underline" href={`/books/cash-disbursements/disbursement-voucher/view/${validCheck.voucherId}`}>{validCheck.voucherNo} · {validCheck.checkNo}</Link>
                      {!isReadonly && <button type="button" className="font-semibold text-skyblue hover:underline" onClick={() => setPendingCheck({ line, check: validCheck })}>Confirm Check Clear</button>}
                    </div> : <span className="text-darknavy/60">{savedChecksQuery.isPending ? "Loading checks..." : savedChecksQuery.isError ? "Checks unavailable" : suggestion?.reason ?? "No eligible check"}</span>
                    : line.credit > 0 && !isReadonly ? <div className="flex items-center gap-2">
                      <select aria-label={`Deposit for statement row ${line.row}`} value={manualDepositIds[line.id] ?? ""} onChange={(event) => setManualDepositIds((current) => ({ ...current, [line.id]: event.target.value }))} className="h-8 max-w-48 rounded-md border border-darknavy/15 bg-white px-2 text-xs">
                        <option value="">Select deposit</option>
                        {choices.map((deposit) => <option key={deposit.id} value={deposit.id}>{deposit.depositNo} · {deposit.depositSlipNo || "No slip"}</option>)}
                      </select>
                      <button type="button" disabled={!manualDepositIds[line.id]} onClick={() => void changeClearance(line.id, manualDepositIds[line.id])} className="font-semibold text-skyblue hover:underline disabled:opacity-50">Clear</button>
                    </div> : "—"}
                  </td>
                </tr>;
              })}</tbody>
            </table>
          </div>
          <details className="mt-3 text-xs text-darknavy/70">
            <summary className="cursor-pointer font-semibold">Audit history ({currentSavedRecord.events.length})</summary>
            <ul className="mt-2 grid gap-1">{currentSavedRecord.events.map((event) => <li key={event.id}>{event.createdAt} · {event.action} · User {event.actorUserId}{event.lineId ? ` · line ${event.lineId}` : ""}</li>)}</ul>
          </details>
        </div>
      )}
    </TransactionSection>
    <AppDialog
      isOpen={isSaveDialogOpen}
      isPending={isSaving}
      title="Save Bank Statement?"
      description={`The server will recheck the statement and clear only unique exact deposit matches. ${exactCount} current candidate${exactCount === 1 ? "" : "s"} will be checked.`}
      confirmLabel="Save and Clear"
      tone="question"
      onCancel={() => setIsSaveDialogOpen(false)}
      onConfirm={() => void handleSave()}
    />
    <AppDialog
      isOpen={Boolean(pendingCheck)}
      isPending={isConfirmingCheck}
      title="Confirm Check Clearance?"
      description={pendingCheck ? `SOA row ${pendingCheck.line.row}: ${pendingCheck.line.date}, check ${pendingCheck.check.checkNo}, ${formatBankReconciliationAmount(pendingCheck.line.debit)}. Confirming will mark ${pendingCheck.check.voucherNo} check as Cleared in Cash and Check Release and link it to this SOA row. This action is final.` : ""}
      confirmLabel="Confirm and Clear Check"
      tone="warning"
      onCancel={() => setPendingCheck(null)}
      onConfirm={() => confirmCheck()}
    />
    </>
  );
}
