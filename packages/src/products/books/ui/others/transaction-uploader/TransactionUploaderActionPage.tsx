"use client";

import { addImportTemplateSelections, type ImportTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { fetchPartyLookupOptions } from "@gr8books/frontend/products/books/services/parties/PartyLookupApi";
import { fetchProjectOptions } from "@gr8books/frontend/products/books/services/financial-setup/project-maintenance/ProjectMaintenanceApi";
import { fetchPaymentTypeLookupOptions } from "@gr8books/frontend/products/books/services/financial-setup/payment-methods/PaymentTypeLookupApi";
import { fetchBankAccountLookupOptions } from "@gr8books/frontend/products/books/services/financial-setup/bank-accounts/BankAccountsLookupApi";
import { fetchFundOptions } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { fetchTermLookupOptions } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/TermsLookupApi";
import { fetchCreditDebitTypeOptions } from "@gr8books/frontend/products/books/services/financial-setup/credit-debit-types/CreditDebitTypesApi";
import { fetchPostingAccountLookupOptions } from "@gr8books/frontend/products/books/services/financial-setup/chart-of-accounts/ChartOfAccountsLookupApi";


import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Download, FileUp, Upload } from "lucide-react";
import {
  TransactionUploadTargets,
  TransactionUploaderHref,
  type TransactionUploadCode,
} from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploaderConstants";
import {
  readTransactionUploadTableFile,
} from "@gr8books/frontend/products/books/data/others/transaction-uploader/TransactionUploaderImportData";
import { TransactionUploadProfiles } from "@gr8books/frontend/products/books/constants/others/transaction-uploader/TransactionUploadProfiles";
import { completeCashVoucherUpload, completeDisbursementVoucherUpload, getDisbursementVoucherUploadMatches, getVoucherUploadReviewValue, type DisbursementVoucherUploadConfirmations } from "@gr8books/frontend/products/books/data/others/transaction-uploader/DisbursementVoucherUploadData";
import { mapTransactionUploadRows, parsePastedTransactionTable, suggestTransactionUploadMapping, type TransactionUploadColumnMapping } from "@gr8books/frontend/products/books/data/others/transaction-uploader/TransactionUploadHeaderMappingData";
import {
  createUploadedTransaction,
  loadDisbursementVoucherUploadLookups,
  recordTransactionUploadHistory,
  suggestTransactionUploadHeaders,
} from "@gr8books/frontend/products/books/services/others/transaction-uploader/TransactionUploaderApi";
import {
  type TransactionUploadRow,
} from "@gr8books/frontend/products/books/validations/others/transaction-uploader/TransactionUploaderValidation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

type VoucherMatches = ReturnType<typeof getDisbursementVoucherUploadMatches>;
const FailedUploadStatus = "failed" as const;
type ReviewRow = TransactionUploadRow & {
  status: "ready" | "invalid" | "creating" | "created" | "failed";
  result: string;
  mappedValues: Record<string, string>;
  computedPayload?: Record<string, unknown>;
  voucherMatches?: VoucherMatches;
};

const voucherCalculatedFields = [
  ["grossAmount", "Gross Amount"], ["vatType", "VAT Type"], ["vatCode", "VAT Code"],
  ["vatPercent", "VAT %"], ["vatAmount", "VAT Amount"], ["netOfVatAmount", "Net of VAT"],
  ["atcTreatment", "EWT Treatment"], ["atcCode", "EWT Code"], ["atcRate", "EWT %"],
  ["atcAmount", "EWT Amount"], ["netPayableAmount", "Net Disbursement"],
] as const;

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

async function downloadTemplate(moduleCode: TransactionUploadCode, currencies: string[]) {
  const headers = TransactionUploadProfiles[moduleCode].columns;
  const has = (...fields: string[]) => fields.some((field) => headers.includes(field));
  const selections: ImportTemplateSelections = {
    Currency: currencies, currency: currencies, currencyCode: currencies,
    fundType: ["PETTY_CASH", "REVOLVING_FUND"], purchaseType: ["Goods", "Services", "Assets"],
    payableType: ["Trade Payable", "Non-Trade Payable", "Employee Payable", "Tax Payable", "Accrued Payable"],
  };
  const [parties, projects, payments, banks, funds, terms, memoTypes, accounts, voucherLookups] = await Promise.all([
    has("Party Code", "Party Name", "partyCode", "partyName", "customerCode", "customerName") ? fetchPartyLookupOptions({ detail: "complete" }) : [],
    has("Project Name") ? fetchProjectOptions() : [],
    has("Payment Method", "paymentMethod") ? fetchPaymentTypeLookupOptions() : [],
    has("Bank Account No.", "bankAccountId") ? fetchBankAccountLookupOptions() : [],
    has("fundId") ? fetchFundOptions({}) : [],
    has("termId") ? fetchTermLookupOptions() : [],
    has("creditMemoType", "debitMemoType") ? fetchCreditDebitTypeOptions() : [],
    has("creditAccountCode", "creditAccountTitle", "receivableAccountCode", "receivableAccountTitle") ? fetchPostingAccountLookupOptions({}) : [],
    has("Line 1 Disbursement Type") ? loadDisbursementVoucherUploadLookups() : undefined,
  ]);
  const activeParties = parties.filter((party) => party.status?.toUpperCase() !== "INACTIVE");
  const customers = activeParties.filter((party) => party.partyTypes?.some((type) => type.toUpperCase() === "CUSTOMER"));
  Object.assign(selections, {
    "Party Code": activeParties.map((party) => party.partyCode), partyCode: activeParties.map((party) => party.partyCode),
    "Party Name": activeParties.map((party) => party.partyName), partyName: activeParties.map((party) => party.partyName),
    customerCode: customers.map((party) => party.partyCode), customerName: customers.map((party) => party.partyName),
    "Project Name": projects.filter((project) => project.status === "Active").map((project) => project.projectName),
    "Payment Method": payments.map((payment) => payment.name), paymentMethod: payments.map((payment) => payment.name),
    "Bank Account No.": banks.map((bank) => bank.accountNumber ?? ""), bankAccountId: banks.map((bank) => bank.bankId),
    fundId: funds.map((fund) => fund.id), termId: terms.map((term) => term.termId),
    creditMemoType: memoTypes.filter((memo) => memo.memoKind === "Credit" && memo.status === "Active").map((memo) => memo.name),
    debitMemoType: memoTypes.filter((memo) => memo.memoKind === "Debit" && memo.status === "Active").map((memo) => memo.name),
    creditAccountCode: accounts.map((account) => account.accountCode), creditAccountTitle: accounts.map((account) => account.accountTitle),
    receivableAccountCode: accounts.map((account) => account.accountCode), receivableAccountTitle: accounts.map((account) => account.accountTitle),
    "Line 1 Disbursement Type": (voucherLookups?.types ?? []).filter((type) => type.status === "Active").map((type) => type.disbursementTypeName),
  });
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.default.Workbook();
  const sheet = workbook.addWorksheet(moduleCode);
  sheet.addRow([...headers]);
  sheet.columns = headers.map(() => ({ width: 24 }));
  addImportTemplateSelections(workbook, sheet, headers, selections);
  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), moduleCode.toLowerCase() + "-transaction-upload-template.xlsx");
}

export function TransactionUploaderActionPage() {
  const currency = useTransactionCurrency();
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const [selectedModule, setSelectedModule] = useState<TransactionUploadCode | "">("");
  const [fileName, setFileName] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [sourceRows, setSourceRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<TransactionUploadColumnMapping>({});
  const [hasHeader, setHasHeader] = useState(true);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [mappingNotice, setMappingNotice] = useState("");
  const [rows, setRows] = useState<ReviewRow[]>([]);
  const [confirmedParties, setConfirmedParties] = useState<Record<string, string>>({});
  const [confirmedTypes, setConfirmedTypes] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [finished, setFinished] = useState(false);

  const counts = useMemo(
    () => ({
      ready: rows.filter((row) => row.status === "ready" || row.status === FailedUploadStatus).length,
      created: rows.filter((row) => row.status === "created").length,
      invalid: rows.filter((row) => row.status === "invalid").length,
    }),
    [rows],
  );
  const selectedProfile = selectedModule ? TransactionUploadProfiles[selectedModule] : null;
  const mappingFields = selectedProfile ? [
    ...selectedProfile.columns,
    ...((hasHeader ? sourceRows[0] ?? [] : []).filter((header) => (selectedModule === "DV" || selectedModule === "CV") && /^Line\s+[2-9]\d*\s+(Party Name|Disbursement Type|Amount|Particulars)$/i.test(header) && !selectedProfile.columns.includes(header))),
  ] : [];
  const reviewFields = mappingFields.filter((field) => (mapping[field] ?? -1) >= 0);
  const calculatedLineCount = selectedModule === "DV" || selectedModule === "CV" ? Math.max(0, ...rows.map((row) => Array.isArray(row.payload?.details) ? row.payload.details.length : 0)) : 0;
  const calculatedColumns = Array.from({ length: calculatedLineCount }, (_, index) => voucherCalculatedFields.map(([key, label]) => ({ key, label: `Line ${index + 1} ${label}`, index }))).flat();

  const prepareTable = (table: string[][], name: string) => {
    if (!table.length) throw new Error("Paste or upload rows with a header and at least one transaction.");
    const fields = [...(selectedProfile?.columns ?? []), ...((table[0] ?? []).filter((header) => (selectedModule === "DV" || selectedModule === "CV") && /^Line\s+[2-9]\d*\s+(Party Name|Disbursement Type|Amount|Particulars)$/i.test(header)))];
    setSourceRows(table);
    setMapping(suggestTransactionUploadMapping(table[0] ?? [], fields));
    setFileName(name);
    setRows([]);
    setConfirmedParties({});
    setConfirmedTypes({});
    setFinished(false);
    setMappingNotice("Review the suggested columns, then validate and preview the rows.");
  };

  const loadFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setHistoryError("");
    setFinished(false);
    setRows([]);
    try {
      prepareTable(await readTransactionUploadTableFile(file), file.name);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read this file.");
    }
  };

  const usePastedRows = () => {
    setError("");
    setHistoryError("");
    setFinished(false);
    setRows([]);
    try {
      prepareTable(parsePastedTransactionTable(pasteText), "Pasted spreadsheet rows");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read pasted rows.");
    }
  };

  const previewMapping = async (partySelections = confirmedParties, typeSelections = confirmedTypes) => {
    if (!selectedModule || !selectedProfile) return;
    setError("");
    setRows([]);
    const required = selectedProfile.required.filter((field) => (mapping[field] ?? -1) < 0);
    if (required.length) { setError(`Map the required columns: ${required.join(", ")}.`); setRows([]); return; }
    const mappedColumns = Object.values(mapping).filter((column) => column >= 0);
    if (new Set(mappedColumns).size !== mappedColumns.length) { setError("Each uploaded column can map to only one field."); setRows([]); return; }
    setIsValidating(true);
    try {
      const parsed = mapTransactionUploadRows(sourceRows, mappingFields, mapping, selectedModule, hasHeader);
      const lookups = parsed.some((row) => row.voucherSheet && !row.error) ? await loadDisbursementVoucherUploadLookups() : null;
      const dataRows = sourceRows.slice(hasHeader ? 1 : 0).filter((source) => source.some((value) => value.trim()));
      const checked: ReviewRow[] = parsed.map((row, rowIndex) => {
        const source = dataRows[rowIndex] ?? [];
        const mappedValues = Object.fromEntries(reviewFields.map((field) => [field, source[mapping[field]] ?? ""]));
        const review: ReviewRow = { ...row, mappedValues, status: row.error ? "invalid" : "ready", result: "" };
        if (!row.voucherSheet || row.error || !row.payload || !lookups) return review;
        const confirmations: DisbursementVoucherUploadConfirmations = {
          parties: Object.fromEntries((row.payload.details as unknown[]).map((_, index) => [index, partySelections[`${row.rowNumber}:${index}`] ?? ""])),
          types: Object.fromEntries((row.payload.details as unknown[]).map((_, index) => [index, typeSelections[`${row.rowNumber}:${index}`] ?? ""])),
        };
        review.voucherMatches = getDisbursementVoucherUploadMatches(row.payload, lookups, confirmations);
        try { review.computedPayload = selectedModule === "CV"
          ? completeCashVoucherUpload(row.payload, lookups, confirmations)
          : completeDisbursementVoucherUpload(row.payload, lookups, confirmations); }
        catch (cause) { review.error = cause instanceof Error ? cause.message : "Could not match the voucher detail."; review.status = "invalid"; }
        return review;
      });
      setRows(checked);
      setMappingNotice(`${parsed.length} transaction row${parsed.length === 1 ? "" : "s"} reviewed. Confirm suggested party and expense type matches where needed.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not validate mapped rows.");
      setRows([]);
    } finally { setIsValidating(false); }
  };

  const suggestWithAssistant = async () => {
    if (!selectedModule || !sourceRows.length || !hasHeader) return;
    setIsSuggesting(true);
    setError("");
    try {
      const result = await suggestTransactionUploadHeaders({ moduleCode: selectedModule, headers: sourceRows[0], fields: mappingFields });
      const next = { ...mapping };
      const used = new Set(Object.values(next).filter((index) => index >= 0));
      result.mapping.forEach((field, index) => {
        if (field && mappingFields.includes(field) && (next[field] ?? -1) < 0 && !used.has(index)) { next[field] = index; used.add(index); }
      });
      setMapping(next);
      setConfirmedParties({});
      setConfirmedTypes({});
      setRows([]);
      setMappingNotice(result.assistance === "ai" ? "AI suggested additional header matches. Review each mapping before preview." : "Header rules suggested the available matches. Review each mapping before preview.");
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Header suggestions are unavailable. Map the columns manually."));
    } finally { setIsSuggesting(false); }
  };

  const startNewUpload = () => {
    setRows([]);
    setSourceRows([]);
    setMapping({});
    setConfirmedParties({});
    setConfirmedTypes({});
    setPasteText("");
    setFileName("");
    setError("");
    setHistoryError("");
    setMappingNotice("");
    setFinished(false);
  };

  const createTransactions = async () => {
    setConfirmOpen(false);
    if (creating || isValidating || counts.invalid) return;
    const attempt = rows.filter((row) => row.status === "ready" || row.status === FailedUploadStatus);
    if (!attempt.length) return;
    setCreating(true);
    setError("");
    setHistoryError("");
    const created: string[] = [];
    const failures: string[] = [];
    const voucherLookups = attempt.some((row) => row.voucherSheet && !row.computedPayload) ? loadDisbursementVoucherUploadLookups() : undefined;
    for (const row of attempt) {
      setRows((current) => current.map((item) => (item.rowNumber === row.rowNumber ? { ...item, status: "creating" } : item)));
      try {
        const identity = await createUploadedTransaction(row.moduleCode as TransactionUploadCode, row.computedPayload ?? row.payload!, row.voucherSheet && !row.computedPayload, voucherLookups);
        created.push(`${row.moduleCode}: ${identity}`);
        setRows((current) =>
          current.map((item) => (item.rowNumber === row.rowNumber ? { ...item, status: "created", result: identity, error: "" } : item)),
        );
      } catch (cause) {
        const message = getApiErrorMessage(cause, "The target module rejected this record.");
        failures.push(`Row ${row.rowNumber}: ${message}`);
        setRows((current) =>
          current.map((item) => (item.rowNumber === row.rowNumber ? { ...item, status: FailedUploadStatus, result: message } : item)),
        );
      }
    }
    try {
      await recordTransactionUploadHistory({
        fileName: fileName || "Manual entry",
        attemptedCount: attempt.length,
        records: created,
        failureReason: failures.length ? `${failures.length} failed. ${failures[0]}`.slice(0, 1000) : undefined,
      });
    } catch (cause) {
      setHistoryError(`Transactions were processed, but the upload history could not be saved: ${getApiErrorMessage(cause)}`);
    }
    setFinished(true);
    setCreating(false);
  };

  return (
    <section className="grid gap-4 pb-8">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Add Transaction Upload"
        description="Choose a module, upload one transaction per row, then review the batch before creation."
        eyebrow={
          <>
            <FileUp className="h-3.5 w-3.5" /> Transaction Uploader
          </>
        }
        actions={
          <>
            <Link href={TransactionUploaderHref} className={moduleHeaderActionClassNames.secondary}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Link>
            <button
              type="button"
              className={moduleHeaderActionClassNames.primary}
              disabled={!counts.ready || counts.invalid > 0 || creating || isValidating}
              onClick={() => setConfirmOpen(true)}
            >
              {creating ? "Creating…" : finished ? "Retry Failed Records" : "Create Transactions"}
            </button>
          </>
        }
      />
      <section className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm">
        <label htmlFor="transaction-upload-module" className="mb-2 block text-sm font-bold text-darknavy">1. Transaction module *</label>
        <select id="transaction-upload-module" value={selectedModule} disabled={creating || isSuggesting || isValidating || counts.created > 0}
          onChange={(event) => { setSelectedModule(event.target.value as TransactionUploadCode | ""); setRows([]); setSourceRows([]); setMapping({}); setConfirmedParties({}); setConfirmedTypes({}); setFileName(""); setError(""); setMappingNotice(""); setFinished(false); }}
          className="h-10 w-full max-w-lg rounded-md border border-darknavy/20 px-3 text-sm text-darknavy">
          <option value="">Select a module</option>
          {TransactionUploadTargets.map(([code, name]) => <option key={code} value={code}>{code} · {name}</option>)}
        </select>
        {counts.created > 0 && <button type="button" onClick={startNewUpload} className="ml-3 rounded-md border border-darknavy/20 px-3 py-2 text-xs font-semibold text-darknavy">Start new upload</button>}
        {selectedProfile && <p className="mt-2 text-xs leading-5 text-darknavy/60">
          Required: {selectedProfile.required.join(", ")}. {selectedProfile.note ?? "Use JSON in cells for array or object fields such as details, lines, items, or formValues."}
        </p>}
      </section>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-darknavy">2. Upload Excel or CSV</h2>
            {selectedModule && <button type="button" disabled={downloadingTemplate} onClick={() => {
              setDownloadingTemplate(true);
              void downloadTemplate(selectedModule, currency.currencyOptions.map((option) => String(option.value)))
                .catch((cause) => setError(getApiErrorMessage(cause, "Could not download the template.")))
                .finally(() => setDownloadingTemplate(false));
            }} className="inline-flex items-center gap-1 text-xs font-semibold text-darknavy underline">
              <Download className="h-3.5 w-3.5" /> Download {selectedModule} template
            </button>}
          </div>
          <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-darknavy/20 bg-darknavy/[0.02] p-4 text-center text-sm text-darknavy hover:border-coralpink">
            <Upload className="h-5 w-5" />
            <span>{fileName || (selectedModule ? "Choose an XLSX, CSV, or TSV file" : "Select a module first")}</span>
            <span className="text-xs text-darknavy/50">Up to 500 transactions per upload</span>
            <input
              type="file"
              accept=".xlsx,.csv,.tsv,.txt"
              className="sr-only"
              disabled={creating || isSuggesting || isValidating || !selectedModule || counts.created > 0}
              onChange={(event) => void loadFile(event.target.files?.[0])}
            />
          </label>
          <p className="mt-3 text-xs leading-5 text-darknavy/60">
            One spreadsheet row creates one transaction in the selected module. Use its template columns; nested details, lines, items, or form values use JSON cells.
            For DV and CV, Party Name supplies the first detail party (and DV Payee). Line N columns supply Disbursement Type, gross Amount, and Particulars; later lines may name a different party. VAT, EWT, and net payable are calculated automatically.
          </p>
        </section>
        <section className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-darknavy">Or paste spreadsheet cells</h2>
          <textarea
            className="h-32 w-full rounded-md border border-darknavy/15 p-3 font-mono text-xs text-darknavy outline-none focus:border-coralpink"
            placeholder="Copy cells from Excel, including the header row, and paste them here."
            value={pasteText}
            disabled={creating || isSuggesting || isValidating || counts.created > 0}
            onChange={(event) => setPasteText(event.target.value)}
          />
          <button
            type="button"
            className="mt-2 rounded-md border border-darknavy/15 px-4 py-2 text-sm font-semibold text-darknavy hover:bg-darknavy/5"
            onClick={usePastedRows}
            disabled={!selectedModule || !pasteText.trim() || creating || isSuggesting || isValidating || counts.created > 0}
          >
            Map pasted rows
          </button>
        </section>
      </div>
      {sourceRows.length > 0 && selectedProfile && (
        <section className="rounded-lg border border-darknavy/10 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-darknavy">3. Map columns</h2>
              <p className="mt-1 text-xs text-darknavy/60">{sourceRows.length - (hasHeader ? 1 : 0)} data rows · Match the uploaded columns to {selectedModule} fields.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <label className="flex items-center gap-1 text-xs text-darknavy"><input type="checkbox" checked={hasHeader} disabled={creating || isValidating || counts.created > 0} onChange={(event) => { setHasHeader(event.target.checked); setRows([]); setConfirmedParties({}); setConfirmedTypes({}); setMapping(event.target.checked ? suggestTransactionUploadMapping(sourceRows[0] ?? [], mappingFields) : {}); }} /> First row has headers</label>
              <button type="button" disabled={!hasHeader || isSuggesting || isValidating || creating || counts.created > 0} onClick={() => void suggestWithAssistant()} className="rounded-md border border-darknavy/20 px-3 py-2 text-xs font-semibold text-darknavy disabled:opacity-50">{isSuggesting ? "Suggesting…" : "AI header suggestions"}</button>
            </div>
          </div>
          {mappingNotice && <p role="status" className="mt-2 text-xs text-emerald-700">{mappingNotice}</p>}
          <div className="mt-4 grid max-h-72 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-5">
            {mappingFields.map((field) => <label key={field} className="grid gap-1 text-xs font-medium text-darknavy">
              <span>{field}{selectedProfile.required.includes(field) ? " *" : ""}</span>
              <select value={mapping[field] ?? -1} disabled={creating || isValidating || counts.created > 0} onChange={(event) => { setMapping((current) => ({ ...current, [field]: Number(event.target.value) })); setRows([]); setConfirmedParties({}); setConfirmedTypes({}); }} className="h-9 rounded-md border border-darknavy/15 bg-white px-2 text-xs">
                <option value={-1}>Not mapped</option>
                {(sourceRows[0] ?? []).map((header, index) => <option key={index} value={index}>{hasHeader ? header || `Column ${index + 1}` : `Column ${index + 1}`}</option>)}
              </select>
            </label>)}
          </div>
          <button type="button" disabled={creating || isSuggesting || isValidating || counts.created > 0} onClick={() => void previewMapping()} className="mt-4 rounded-md bg-darknavy px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{isValidating ? "Validating…" : "Validate and preview"}</button>
        </section>
      )}
      <section className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-darknavy/10 p-4">
          <div>
            <h2 className="text-sm font-bold text-darknavy">4. Review records</h2>
            <p className="mt-1 text-xs text-darknavy/55">
              {rows.length} rows · {counts.created} created · {counts.ready} ready or retryable · {counts.invalid} invalid
            </p>
          </div>
        </div>
        {error && (
          <p role="alert" className="m-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {historyError && (
          <p role="alert" className="m-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
            {historyError}
          </p>
        )}
        {finished && !historyError && (
          <p role="status" className="m-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
            Upload processed. Created records appear in their target modules and the upload history.
          </p>
        )}
        {!rows.length ? (
          <p className="p-10 text-center text-sm text-darknavy/55">Upload or paste spreadsheet rows, map columns, then validate and preview.</p>
        ) : (
          <div className="max-h-[40rem] overflow-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="sticky top-0 bg-darknavy/5 text-xs uppercase tracking-wide text-darknavy/60">
                <tr>
                  <th className="px-4 py-3">Row</th>
                  <th className="px-4 py-3">Module</th>
                  {reviewFields.map((field) => <th key={field} className="min-w-32 px-3 py-3">{field}</th>)}
                  {calculatedColumns.map((column) => <th key={column.label} className="min-w-32 px-3 py-3">{column.label}</th>)}
                  {(selectedModule === "DV" || selectedModule === "CV") && <th className="min-w-32 px-3 py-3">Voucher Amount</th>}
                  {(selectedModule === "DV" || selectedModule === "CV") && <th className="min-w-64 px-3 py-3">Match suggestions</th>}
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.rowNumber} className="border-t border-darknavy/10 align-top text-darknavy">
                    <td className="px-4 py-3">{row.rowNumber}</td>
                    <td className="px-4 py-3 font-medium">
                      {row.moduleCode}
                    </td>
                    {reviewFields.map((field) => <td key={field} className="max-w-48 px-3 py-3 text-xs break-words" title={row.mappedValues[field]}>{displayValue(row.mappedValues[field])}</td>)}
                    {calculatedColumns.map((column) => {
                      return <td key={column.label} className="px-3 py-3 text-xs">{displayValue(getVoucherUploadReviewValue(row.payload, row.computedPayload, column.index, column.key))}</td>;
                    })}
                    {(selectedModule === "DV" || selectedModule === "CV") && <td className="px-3 py-3 text-xs font-semibold">{displayValue(row.computedPayload?.amount)}</td>}
                    {(selectedModule === "DV" || selectedModule === "CV") && <td className="px-3 py-3 text-xs">
                      {row.voucherMatches?.map((match, index) => <div key={index} className="mb-2 grid gap-1">
                        {match.party && !match.partySuggestions.length ? <span>Line {index + 1} party: {match.party.name}</span> : <label className="grid gap-1">Line {index + 1} party for “{match.partyName}”
                          <select aria-label={`Row ${row.rowNumber} line ${index + 1} party suggestion`} value={confirmedParties[`${row.rowNumber}:${index}`] ?? ""} disabled={creating || row.status === "created"} onChange={(event) => {
                            const next = { ...confirmedParties, [`${row.rowNumber}:${index}`]: event.target.value };
                            setConfirmedParties(next); void previewMapping(next, confirmedTypes);
                          }} className="max-w-60 rounded border border-darknavy/20 bg-white px-2 py-1">
                            <option value="">Select existing party</option>
                            {match.partySuggestions.map((party) => <option key={party.value} value={party.value}>{party.name} ({party.value})</option>)}
                          </select>
                        </label>}
                        {match.type && !match.typeSuggestions.length ? <span>Line {index + 1} type: {match.type.disbursementTypeName}</span> : <label className="grid gap-1">Line {index + 1} expense type for “{match.typeName}”
                          <select aria-label={`Row ${row.rowNumber} line ${index + 1} expense type suggestion`} value={confirmedTypes[`${row.rowNumber}:${index}`] ?? ""} disabled={creating || row.status === "created"} onChange={(event) => {
                            const next = { ...confirmedTypes, [`${row.rowNumber}:${index}`]: event.target.value };
                            setConfirmedTypes(next); void previewMapping(confirmedParties, next);
                          }} className="max-w-60 rounded border border-darknavy/20 bg-white px-2 py-1">
                            <option value="">Select expense type</option>
                            {match.typeSuggestions.map((type) => <option key={type.id} value={type.id}>{type.disbursementTypeName}</option>)}
                          </select>
                        </label>}
                      </div>)}
                    </td>}
                    <td className="px-4 py-3 capitalize">{row.status}</td>
                    <td
                      className={`max-w-xs px-4 py-3 text-xs ${row.error || row.status === FailedUploadStatus ? "text-red-700" : "text-darknavy/65"}`}
                    >
                      {row.error || row.result || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={creating || row.status === "created"}
                        onClick={() => setRows((current) => current.filter((item) => item.rowNumber !== row.rowNumber))}
                        className="text-xs font-semibold text-darknavy underline disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <AppDialog
        isOpen={confirmOpen}
        title="Create Transactions?"
        description={`Create ${counts.ready} complete transaction${counts.ready === 1 ? "" : "s"} in their target modules? Existing successes are excluded from retries.`}
        confirmLabel="Create Transactions"
        iconTone="save"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={createTransactions}
      />
    </section>
  );
}
