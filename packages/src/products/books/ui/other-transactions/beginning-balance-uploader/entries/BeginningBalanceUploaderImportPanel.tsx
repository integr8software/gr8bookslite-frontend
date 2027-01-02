"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Upload } from "lucide-react";
import { BeginningBalanceUploaderAccountingColumnLabels } from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import {
  BeginningBalanceImportFields,
  createBeginningBalanceImportMapping,
  getBeginningBalanceImportAccounts,
  previewBeginningBalanceImport,
  suggestBeginningBalanceImportMapping,
  type BeginningBalanceImportField,
  type BeginningBalanceImportMapping,
} from "@gr8books/frontend/products/books/data/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderImportData";
import type { BeginningBalanceUploaderAccountingColumnId, BeginningBalanceUploaderRow } from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import { ModuleDataEntryToolbarButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions";
import { AppMaxFileUploadSizeBytes, AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";
import { addImportTemplateSelections } from "@gr8books/frontend/shared/data/imports/ImportTemplateSelections";
import { downloadBlob } from "@gr8books/frontend/shared/services/export/ModuleTableExportDownload";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";

type SavedMapping = {
  id: string;
  name: string;
  hasHeader: boolean;
  columns: Array<{ field: BeginningBalanceUploaderAccountingColumnId; header: string; index: number }>;
  rows: string[][];
};

const storageKey = "gr8books:beginning-balance-import-mappings";
const fields = BeginningBalanceImportFields;
const positionalMapping = (length: number): BeginningBalanceImportMapping => Object.fromEntries(
  fields.map((field, index) => [field, index < length ? index : -1]),
) as BeginningBalanceImportMapping;
const headerKey = (value: string) => value.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase();

export function BeginningBalanceUploaderImportPanel({
  isReadonly,
  postingAccounts,
  onImport,
}: {
  isReadonly: boolean;
  postingAccounts: ModuleChartAccount[];
  onImport: (rows: BeginningBalanceUploaderRow[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<string[][]>([]);
  const [text, setText] = useState("");
  const [hasHeader, setHasHeader] = useState(true);
  const [mapping, setMapping] = useState<BeginningBalanceImportMapping>(createBeginningBalanceImportMapping);
  const [accountChoices, setAccountChoices] = useState<Record<number, string>>({});
  const [excluded, setExcluded] = useState<number[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isReading, setIsReading] = useState(false);
  const [savedMappings, setSavedMappings] = useState<SavedMapping[]>([]);
  const [mappingName, setMappingName] = useState("");
  const [selectedMappingId, setSelectedMappingId] = useState("");
  const accounts = useMemo(() => getBeginningBalanceImportAccounts(postingAccounts), [postingAccounts]);
  const preview = useMemo(() => showPreview
    ? previewBeginningBalanceImport(rows, mapping, hasHeader, postingAccounts, accountChoices, excluded)
    : null, [accountChoices, excluded, hasHeader, mapping, postingAccounts, rows, showPreview]);
  const ready = preview?.filter((item) => !item.excluded) ?? [];
  const needsReview = ready.filter((item) => item.errors.length > 0).length;

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(stored)) setSavedMappings(stored as SavedMapping[]);
    } catch { setSavedMappings([]); }
  }, []);

  function loadRows(nextRows: string[][], sourceText = "") {
    const populated = nextRows.filter((row) => row.some((cell) => cell.trim()));
    const suggested = suggestBeginningBalanceImportMapping(populated[0] ?? []);
    const headerDetected = Object.values(suggested).filter((index) => index >= 0).length >= 2;
    setRows(populated);
    setText(sourceText);
    setHasHeader(headerDetected);
    setMapping(headerDetected ? suggested : positionalMapping(populated[0]?.length ?? 0));
    setAccountChoices({});
    setExcluded([]);
    setShowPreview(false);
    setError("");
    setNotice("");
  }

  async function downloadTemplate() {
    try {
      const ExcelJS = await import("exceljs");
      const workbook = new ExcelJS.default.Workbook();
      const worksheet = workbook.addWorksheet("Beginning Balances");
      const headers = fields.map((field) => BeginningBalanceUploaderAccountingColumnLabels[field]);
      worksheet.addRow(headers);
      worksheet.columns = headers.map(() => ({ width: 25 }));
      const accountHeader = BeginningBalanceUploaderAccountingColumnLabels.accountTitle;
      addImportTemplateSelections(workbook, worksheet, headers, { [accountHeader]: accounts.map((account) => account.accountNumber) });
      const reference = workbook.addWorksheet("Account Reference");
      reference.addRow(["Account Code", "Account Title"]);
      reference.getRow(1).font = { bold: true };
      reference.columns = [{ width: 24 }, { width: 40 }];
      accounts.forEach((account) => reference.addRow([account.accountNumber, account.accountName]));
      const buffer = await workbook.xlsx.writeBuffer();
      downloadBlob(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "beginning-balances-import-template.xlsx");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not download the template.");
    }
  }

  async function upload(file: File) {
    if (file.size > AppMaxFileUploadSizeBytes) {
      setError(`File exceeds ${AppMaxFileUploadSizeLabel}.`);
      return;
    }
    setIsReading(true);
    try {
      if (/\.xlsx$/i.test(file.name)) {
        const ExcelJS = await import("exceljs");
        const workbook = new ExcelJS.default.Workbook();
        await workbook.xlsx.load(await file.arrayBuffer());
        const sheet = workbook.worksheets[0];
        if (!sheet) throw new Error("The workbook has no worksheet.");
        const imported: string[][] = [];
        sheet.eachRow((row) => {
          const cells = Array.from({ length: sheet.columnCount }, (_, index) => row.getCell(index + 1).text.trim());
          if (cells.some(Boolean)) imported.push(cells);
        });
        loadRows(imported);
      } else if (/\.(csv|tsv|txt)$/i.test(file.name)) {
        loadRows(parseClipboardRows(await file.text()));
      } else {
        throw new Error("Upload an XLSX, CSV, TSV, or TXT file.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read the file.");
    } finally { setIsReading(false); }
  }

  function changeHeader(value: boolean) {
    setHasHeader(value);
    setMapping(value ? suggestBeginningBalanceImportMapping(rows[0] ?? []) : positionalMapping(rows[0]?.length ?? 0));
    setAccountChoices({});
    setShowPreview(false);
    setError("");
  }

  function updateMapping(field: BeginningBalanceImportField, index: number) {
    setMapping((current) => {
      const next = { ...current };
      if (index >= 0) for (const other of fields) if (other !== field && next[other] === index) next[other] = -1;
      next[field] = index;
      return next;
    });
    setShowPreview(false);
    setAccountChoices({});
    setError("");
  }

  function validatePreview() {
    if (mapping.accountTitle < 0) {
      setError("Map Account Title before previewing. Its values may be account codes or titles.");
      setShowPreview(false);
      return;
    }
    if (mapping.debit < 0 && mapping.credit < 0) {
      setError("Map Debit or Credit before previewing.");
      setShowPreview(false);
      return;
    }
    if (rows.length <= (hasHeader ? 1 : 0)) {
      setError("Upload or paste at least one entry row.");
      setShowPreview(false);
      return;
    }
    setError("");
    setNotice("Review account suggestions and amounts before importing.");
    setShowPreview(true);
  }

  function saveMapping() {
    const name = mappingName.trim();
    if (!name || !rows.length) return;
    const columns = fields.flatMap((field) => mapping[field] >= 0 ? [{ field, header: hasHeader ? rows[0][mapping[field]] ?? "" : "", index: mapping[field] }] : []);
    if (!columns.length) return;
    const existing = savedMappings.find((item) => headerKey(item.name) === headerKey(name));
    const item: SavedMapping = { id: existing?.id ?? `mapping-${Date.now()}`, name, hasHeader, columns, rows };
    const next = existing ? savedMappings.map((saved) => saved.id === existing.id ? item : saved) : [...savedMappings, item];
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setSavedMappings(next);
      setSelectedMappingId(item.id);
      setNotice(`Saved mapping “${name}”.`);
      setError("");
    } catch { setError("This browser could not save the mapping and rows."); }
  }

  function mappingFromSaved(item: SavedMapping, sourceRows: string[][]) {
    const next = createBeginningBalanceImportMapping();
    for (const column of [...item.columns].sort((left, right) => Number(left.field === "accountCode") - Number(right.field === "accountCode"))) {
      const field: BeginningBalanceImportField = column.field === "accountCode" ? "accountTitle" : column.field;
      if (field === "accountTitle" && next.accountTitle >= 0) continue;
      const index = item.hasHeader && column.header
        ? (sourceRows[0] ?? []).findIndex((header) => headerKey(header) === headerKey(column.header))
        : column.index;
      if (index >= 0 && index < (sourceRows[0]?.length ?? 0)) next[field] = index;
    }
    return next;
  }

  function applySavedMapping(loadData: boolean) {
    const item = savedMappings.find((saved) => saved.id === selectedMappingId);
    if (!item || (!loadData && !rows.length)) return;
    const sourceRows = loadData ? item.rows : rows;
    setRows(sourceRows);
    if (loadData) setText(sourceRows.map((row) => row.join("\t")).join("\n"));
    setHasHeader(item.hasHeader);
    setMapping(mappingFromSaved(item, sourceRows));
    setAccountChoices({}); setExcluded([]); setShowPreview(false); setError("");
    setNotice(`Applied mapping “${item.name}”. Validate the rows before importing.`);
  }

  function importRows() {
    if (!ready.length || needsReview) return;
    onImport(ready.map((item) => item.values));
    setOpen(false);
  }

  if (isReadonly) return null;
  return <>
    <ModuleDataEntryToolbarButton icon={Upload} label="Import" onClick={() => setOpen(true)} />
    <ModuleResizableDialog
      isOpen={open} isBusy={isReading} title="Import Beginning Balances"
      titleId="beginning-balance-import-title" closeLabel="Close import"
      description="Upload or paste accounting rows. Map codes or names to Account Title, then review account matches and amounts."
      normalClassName="h-[calc(100dvh-2rem)] max-h-[48rem] max-w-[76rem]"
      bodyClassName="overflow-y-auto" onClose={() => setOpen(false)}
    >
      <div className="grid gap-3 p-2 text-xs">
        {notice && <p role="status" className="text-emerald-700">{notice}</p>}
        {error && <p role="alert" className="text-coralpink">{error}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={isReading} className="inline-flex items-center gap-2 rounded border px-3 py-2 font-semibold" onClick={() => void downloadTemplate()}><Download className="h-4 w-4" aria-hidden="true" /> Download Template</button>
          <label className="font-medium">Upload XLSX/CSV/TSV/TXT <input type="file" accept=".xlsx,.csv,.tsv,.txt" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); event.target.value = ""; }} /></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={hasHeader} onChange={(event) => changeHeader(event.target.checked)} /> First row contains headers</label>
          <button type="button" disabled={!rows.length} className="rounded border px-2 py-1 disabled:opacity-50" onClick={() => { setMapping(suggestBeginningBalanceImportMapping(rows[0] ?? [])); setHasHeader(true); setShowPreview(false); }}>Suggest columns</button>
        </div>
        <div className="flex flex-wrap items-end gap-2 rounded-md border border-slate-200 bg-slate-50 p-3">
          <label className="grid min-w-48 flex-1 gap-1 font-medium">Save mapping and uploaded rows as<input className="rounded border bg-white px-2 py-1.5 text-xs" value={mappingName} onChange={(event) => setMappingName(event.target.value)} placeholder="e.g. Opening balances" /></label>
          <button type="button" disabled={!rows.length || !mappingName.trim()} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={saveMapping}>Save mapping</button>
          {savedMappings.length > 0 && <>
            <label className="grid min-w-48 flex-1 gap-1 font-medium">Saved mappings<select className="rounded border bg-white px-2 py-1.5 text-xs" value={selectedMappingId} onChange={(event) => setSelectedMappingId(event.target.value)}><option value="">Choose a saved mapping</option>{savedMappings.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <button type="button" disabled={!rows.length || !selectedMappingId} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={() => applySavedMapping(false)}>Apply mapping</button>
            <button type="button" disabled={!selectedMappingId} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={() => applySavedMapping(true)}>Load saved rows</button>
          </>}
        </div>
        <textarea aria-label="Paste beginning balance rows" className="min-h-28 w-full rounded border p-2 font-mono text-xs" placeholder="Paste spreadsheet rows here (tab separated)" value={text} onChange={(event) => loadRows(parseClipboardRows(event.target.value), event.target.value)} onPaste={(event) => { const pasted = event.clipboardData.getData("text"); if (pasted) { event.preventDefault(); loadRows(parseClipboardRows(pasted), pasted); } }} />
        {rows.length > 0 && <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{fields.map((field) => <label key={field} className="grid gap-1 font-medium">{BeginningBalanceUploaderAccountingColumnLabels[field]}<select className="rounded border p-1.5 text-xs" value={mapping[field]} onChange={(event) => updateMapping(field, Number(event.target.value))}><option value={-1}>Not mapped</option>{(rows[0] ?? []).map((cell, index) => <option key={index} value={index}>{hasHeader ? cell || `Column ${index + 1}` : `Column ${index + 1}`}</option>)}</select></label>)}</div>}
        {preview && <section className="grid gap-2" aria-label="Import preview">
          <div className="flex items-center justify-between"><h3 className="font-semibold">Account and amount review</h3><span className="text-slate-600">{needsReview} needs review · {ready.length - needsReview} ready · {excluded.length} removed</span></div>
          <div className="max-h-72 overflow-auto rounded border border-slate-300"><table className="min-w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-100"><tr>{["Row", "Uploaded Account", "Matched Account", "Debit", "Credit", "Validation", "Action"].map((label) => <th key={label} className="border-b px-2 py-1.5 font-semibold">{label}</th>)}</tr></thead>
            <tbody>{preview.map((item) => <tr key={item.sourceRow} className={item.errors.length && !item.excluded ? "bg-red-50" : ""}>
              <td className="border-b px-2 py-1.5">{item.sourceRow}</td>
              <td className="border-b px-2 py-1.5">{item.accountText || "—"}</td>
              <td className="border-b px-2 py-1.5"><select aria-label={`Select account for row ${item.sourceRow}`} className="min-w-60 rounded border bg-white p-1" value={item.account?.id ?? ""} onChange={(event) => setAccountChoices((current) => ({ ...current, [item.sourceRow]: event.target.value }))}><option value="">Choose an account</option>{[...item.accountCandidates, ...accounts.filter((account) => !item.accountCandidates.some((candidate) => candidate.id === account.id))].map((account) => <option key={account.id} value={account.id}>{account.accountNumber} · {account.accountName}</option>)}</select></td>
              <td className="border-b px-2 py-1.5">{item.debit || "—"}</td><td className="border-b px-2 py-1.5">{item.credit || "—"}</td>
              <td className="max-w-80 border-b px-2 py-1.5">{item.excluded ? "Removed by user" : item.errors.join("; ") || "Ready"}</td>
              <td className="border-b px-2 py-1.5"><button type="button" className="rounded border bg-white px-2 py-1" onClick={() => setExcluded((current) => current.includes(item.sourceRow) ? current.filter((row) => row !== item.sourceRow) : [...current, item.sourceRow])}>{item.excluded ? "Restore" : "Remove"}</button></td>
            </tr>)}</tbody>
          </table></div>
        </section>}
        <div className="flex justify-end gap-2 border-t pt-3"><button type="button" disabled={!rows.length || isReading} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={validatePreview}>Validate and preview</button><button type="button" disabled={!ready.length || needsReview > 0} className="rounded bg-darknavy px-3 py-1.5 font-semibold text-white disabled:opacity-50" onClick={importRows}>Import entries</button></div>
      </div>
    </ModuleResizableDialog>
  </>;
}
