"use client";

import { useEffect, useMemo, useState } from "react";
import { Upload } from "lucide-react";
import { createBlankDisbursementLineEntry, syncTaxDetailsAmount } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import { accountVoucherImportFields, suggestVoucherImportMapping, voucherImportFields, type VoucherImportField } from "@gr8books/frontend/products/books/data/transactions/imports/VoucherImportHeaderMappingData";
import { chooseVoucherImportParty, getVoucherImportPartyCandidates, getVoucherImportPartyIssue, resolveVoucherImportFormParty } from "@gr8books/frontend/products/books/data/transactions/imports/VoucherImportPartyData";
import { matchVoucherImportType } from "@gr8books/frontend/products/books/data/transactions/imports/VoucherImportTypeMatchData";
import type { DisbursementLineEntry, DisbursementVoucherPartyDropdownOption } from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { fetchPartyLookupOptions } from "@gr8books/frontend/products/books/services/party-management/PartyLookupApi";
import { ModuleResizableDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleResizableDialog";
import { ModuleDataEntryToolbarButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActions";
import { getPartyDefaultEwtCode, getPartyDefaultVatCode, getPartyDefaultVatTaxId } from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import { findEwtTaxId, getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode, parsePercentage } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";

type ImportField = VoucherImportField;
const fields = voucherImportFields;
const accountFields = accountVoucherImportFields;

type Props = {
  isReadonly: boolean;
  partyOptions: DisbursementVoucherPartyDropdownOption[];
  taxCodes: AlphanumericTaxCode[];
  defaultAccounts: Array<{ id: string; disbursementTypeName: string; status: string; type: string; accountCode?: string }>;
  accountMode?: boolean;
  formPartyCode?: string;
  formPartyName?: string;
  moduleCode?: "DV" | "CV" | "APV" | "PCV";
  supplierParty?: DisbursementVoucherPartyDropdownOption;
  storageKey?: string;
  detailLabel?: string;
  partyLabel?: string;
  title?: string;
  onImport: (entries: DisbursementLineEntry[]) => void;
};

type SavedMapping = {
  id: string;
  name: string;
  columns: Array<{ header: string; field: ImportField }>;
  rows?: string[][];
  hasHeader?: boolean;
};
type AccountOption = Props["defaultAccounts"][number];
type ImportPreviewRow = {
  row: number;
  type: string;
  matchedAccount?: string;
  accountSuggestions: AccountOption[];
  party: string;
  resolvedParty: string;
  partySuggestions: DisbursementVoucherPartyDropdownOption[];
  particulars: string;
  amount: string;
  reference: string;
  status: string;
};
const SavedMappingStorageKey = "gr8books:disbursement-voucher-import-mappings";

function readSavedMappings(storageKey: string): SavedMapping[] {
  if (typeof window === "undefined") return [];
  try {
    const saved = window.localStorage.getItem(storageKey);
    const parsed = saved ? JSON.parse(saved) as unknown : [];
    return Array.isArray(parsed) ? parsed as SavedMapping[] : [];
  } catch {
    return [];
  }
}

export function VoucherDetailImportPanel({ isReadonly, partyOptions, taxCodes, defaultAccounts, accountMode = false, formPartyCode = "", formPartyName = "", moduleCode, supplierParty, storageKey = SavedMappingStorageKey, detailLabel = "Disbursement Type", partyLabel = "Party", title = "Import Disbursement Details", onImport }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<Record<ImportField, number>>({ disbursementType: -1, party: -1, particulars: -1, amount: -1, reference: -1 });
  const [hasHeader, setHasHeader] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [savedMappings, setSavedMappings] = useState<SavedMapping[]>([]);
  const [mappingName, setMappingName] = useState("");
  const [selectedMappingId, setSelectedMappingId] = useState("");
  const [previewRows, setPreviewRows] = useState<ImportPreviewRow[]>([]);
  const [previewEntries, setPreviewEntries] = useState<DisbursementLineEntry[]>([]);
  const [isPreviewReady, setIsPreviewReady] = useState(false);
  const [confirmedPartyCodes, setConfirmedPartyCodes] = useState<Record<number, string>>({});
  const [confirmedAccountIds, setConfirmedAccountIds] = useState<Record<number, string>>({});
  const [excludedPreviewRows, setExcludedPreviewRows] = useState<number[]>([]);

  useEffect(() => {
    setSavedMappings(readSavedMappings(storageKey));
  }, [storageKey]);

  useEffect(() => {
    if (accountMode) setIsPreviewReady(false);
  }, [accountMode, supplierParty?.value, supplierParty?.defaultPurchaseInputVatTaxSourceKey, supplierParty?.defaultPurchaseEwtTaxSourceKey, supplierParty?.defaultTaxTreatment, taxCodes]);

  useEffect(() => {
    setIsPreviewReady(false);
  }, [formPartyCode, formPartyName]);

  const importFields = accountMode ? accountFields : fields;
  const activeTypes = useMemo(() => defaultAccounts.filter((item) => item.status === "Active" && item.type === "EXPENSE"), [defaultAccounts]);
  const parse = (source: string) => {
    setText(source);
    const parsed = source.split(/\r?\n/).filter((line) => line.trim()).map((line) => line.split("\t").length > 1 ? line.split("\t") : line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, "")));
    setRows(parsed);
    const header = parsed[0] ?? [];
    const suggested = suggestVoucherImportMapping(header, accountMode);
    setMapping(suggested);
    setHasHeader(header.length > 0);
    setErrors([]);
    setIsPreviewReady(false);
    setConfirmedPartyCodes({});
    setConfirmedAccountIds({});
    setExcludedPreviewRows([]);
  };

  const validate = async (confirmedCodes = confirmedPartyCodes, excludedRows = excludedPreviewRows, confirmedAccounts = confirmedAccountIds) => {
    const result = await createImportedRows(rows, mapping, hasHeader, activeTypes, partyOptions, confirmedCodes, excludedRows, confirmedAccounts);
    setErrors(result.errors);
    setPreviewRows(result.previewRows);
    setPreviewEntries(result.entries);
    setIsPreviewReady(true);
    setNotice(`Review ${detailLabel.toLowerCase()}${accountMode ? "" : ` and ${partyLabel.toLowerCase()}`} matches before importing.`);
    if (!result.previewRows.length) setErrors(["Paste or upload at least one data row."]);
  };

  const importPreview = () => {
    if (!isPreviewReady || errors.length || !previewEntries.length) return;
    onImport(previewEntries);
    setNotice(`Imported ${previewEntries.length} row${previewEntries.length === 1 ? "" : "s"}.`);
    setOpen(false);
  };

  const createImportedRows = async (
    sourceRows: string[][],
    columnMapping: Record<ImportField, number>,
    includesHeader: boolean,
    types: Props["defaultAccounts"],
    parties: DisbursementVoucherPartyDropdownOption[],
    confirmedParties: Record<number, string> = {},
    excludedRows: number[] = [],
    confirmedAccounts: Record<number, string> = {},
  ) => {
    const data = sourceRows.slice(includesHeader ? 1 : 0);
    const nextErrors: string[] = [];
    const imported: DisbursementLineEntry[] = [];
    const preview: ImportPreviewRow[] = [];
    const partyPool = [...parties];
    const partyKey = (value: string) => value.normalize("NFKC").replace(/\u00a0/g, " ").replace(/[.,]/g, " ").trim().replace(/\s+/g, " ").toLocaleLowerCase();
    const editDistance = (left: string, right: string) => {
      const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
      for (let i = 1; i <= left.length; i += 1) {
        let diagonal = previous[0];
        previous[0] = i;
        for (let j = 1; j <= right.length; j += 1) {
          const above = previous[j];
          previous[j] = Math.min(previous[j] + 1, previous[j - 1] + 1, diagonal + (left[i - 1] === right[j - 1] ? 0 : 1));
          diagonal = above;
        }
      }
      return previous[right.length];
    };
    const getValue = (row: string[], columnMapping: Record<ImportField, number>, field: ImportField) => columnMapping[field] >= 0 ? (row[columnMapping[field]] ?? "").trim() : "";
    const unmappedPartyNames = accountMode ? [] : [...new Set(data.map((row) => getValue(row, columnMapping, "party")).filter(Boolean))]
      .filter((name) => !partyPool.some((item) => [item.name, item.label, item.value].some((candidate) => Boolean(candidate) && partyKey(String(candidate)) === partyKey(name))));
    for (const name of unmappedPartyNames) {
      try {
        const found = await fetchPartyLookupOptions({ detail: "complete", search: name });
        for (const candidate of found) if (!partyPool.some((item) => item.value === candidate.value)) partyPool.push(candidate);
      } catch {
        // Use the loaded options if the targeted lookup is unavailable.
      }
    }
    const formParty = supplierParty ?? resolveVoucherImportFormParty(formPartyCode, formPartyName, partyPool);
    data.forEach((row, index) => {
      const get = (field: ImportField) => columnMapping[field] >= 0 ? (row[columnMapping[field]] ?? "").trim() : "";
      const typeText = get("disbursementType");
      const partyText = get("party");
      const particulars = get("particulars");
      const rowNumber = index + (includesHeader ? 2 : 1);
      if (excludedRows.includes(rowNumber)) {
        preview.push({ row: rowNumber, type: typeText, accountSuggestions: [], party: partyText, resolvedParty: "", partySuggestions: [], particulars, amount: get("amount"), reference: get("reference"), status: "Removed by user" });
        return;
      }
      const rawAmount = get("amount").replace(/[,$\s]/g, "").replace(/[()]/g, (v) => v === "(" ? "-" : "");
      const amount = Number(rawAmount);
      const typeMatch = matchVoucherImportType(typeText, types, confirmedAccounts[rowNumber]);
      const type = typeMatch.match;
      const accountSuggestions: AccountOption[] = typeMatch.suggestions;
      if (!type) nextErrors.push(types.length
        ? `Row ${rowNumber}: confirm an active ${detailLabel} match for “${typeText || "(blank)"}”.`
        : `Row ${rowNumber}: no active ${detailLabel} options are available.`);
      const exactParty = partyPool.find((item) =>
        [item.name, item.label, item.value].some((candidate) => Boolean(candidate) && partyKey(String(candidate)) === partyKey(partyText)),
      );
      let party = accountMode ? formParty : exactParty;
      let partySuggestions: DisbursementVoucherPartyDropdownOption[] = [];
      if (!accountMode && !party && partyKey(partyText)) {
        const normalizedInput = partyKey(partyText);
        const inputTokens = normalizedInput.split(" ").filter(Boolean);
        const matchesPhrase = (name: string) => {
          const candidateTokens = partyKey(name).split(" ").filter(Boolean);
          return inputTokens.length > 0 && candidateTokens.some((_, start) => inputTokens.every((token, offset) => candidateTokens[start + offset] === token));
        };
        const shortenedMatches = partyPool.filter((item) => matchesPhrase(item.name));
        const isStrongShortening = normalizedInput.split(" ").filter(Boolean).length >= 2;
        const uniqueLeadingShortening = shortenedMatches.length === 1 && partyKey(shortenedMatches[0].name).startsWith(normalizedInput);
        if (uniqueLeadingShortening && isStrongShortening) {
          party = shortenedMatches[0];
        } else if (shortenedMatches.length > 0) {
          partySuggestions = shortenedMatches.slice(0, 10);
        } else {
          const typoMatches = partyPool.filter((item) => {
            const candidate = partyKey(item.name);
            const candidatePrefix = candidate.slice(0, normalizedInput.length);
            return normalizedInput.length >= 6 && candidate.length >= 6 && editDistance(normalizedInput, candidatePrefix) <= 1;
          });
          if (typoMatches.length) {
            partySuggestions = typoMatches.slice(0, 10);
          } else {
            const genericTokens = new Set(["company", "group", "trading", "enterprise", "enterprises", "inc", "corp", "corporation", "limited", "ltd"]);
            const distinctiveTokens = inputTokens.filter((token) => token.length >= 5 && !genericTokens.has(token));
            const relatedMatches = partyPool.filter((item) => partyKey(item.name).split(" ").some((token) => distinctiveTokens.includes(token)));
            if (relatedMatches.length) partySuggestions = relatedMatches.slice(0, 10);
          }
        }
      }
      if (!accountMode && !party) partySuggestions = getVoucherImportPartyCandidates(partyText, partySuggestions, partyPool);
      if (!party && partySuggestions.length) {
        const confirmedCode = confirmedParties[index + (includesHeader ? 2 : 1)];
        party = partySuggestions.find((candidate) => candidate.value === confirmedCode);
      }
      party = chooseVoucherImportParty(partyText, party, formParty);
      const partyIssue = accountMode ? null : getVoucherImportPartyIssue(partyText, party, partySuggestions.length);
      if (partyIssue === "confirm") nextErrors.push(`Row ${rowNumber}: confirm the suggested ${partyLabel.toLowerCase()} match for “${partyText}”.`);
      if (accountMode && !party) nextErrors.push(`Row ${rowNumber}: select a supplier in Supplier Information before importing.`);
      if (partyIssue === "unmatched") nextErrors.push(`Row ${rowNumber}: ${partyLabel} “${partyText}” does not match an existing party.`);
      if (!Number.isFinite(amount) || amount <= 0) nextErrors.push(`Row ${index + (includesHeader ? 2 : 1)}: enter an amount greater than zero.`);
      const rowErrors = nextErrors.filter((error) => error.startsWith(`Row ${index + (includesHeader ? 2 : 1)}:`));
      preview.push({ row: rowNumber, type: typeText, matchedAccount: type?.disbursementTypeName, accountSuggestions, party: partyText, resolvedParty: party?.name ?? "", partySuggestions, particulars, amount: get("amount"), reference: get("reference"), status: rowErrors.length ? rowErrors.join(" ") : "Ready" });
      if (!type || (accountMode && !party) || partyIssue || !Number.isFinite(amount) || amount <= 0) return;
      const entry = createBlankDisbursementLineEntry({
        accountName: type.disbursementTypeName,
        disbursementType: type.disbursementTypeName,
        disbursementTypeId: type.id,
        partyName: party?.name ?? "",
        partyCode: party?.value ?? "",
        particulars,
        remarks: particulars,
        refId: get("reference"),
        debit: amount,
        status: "Pending",
      });
      if (!party) {
        entry.taxDetails = syncTaxDetailsAmount(entry.taxDetails, amount, "0%");
        imported.push(entry);
        return;
      }
      const vatCode = getPartyDefaultVatCode(party, taxCodes);
      const atcCode = getPartyDefaultEwtCode(party, taxCodes);
      const taxRate = vatCode ? getVatRateFromCode(vatCode, taxCodes) : "0%";
      const atcId = findEwtTaxId(taxCodes, atcCode, party.defaultPurchaseEwtTaxSourceKey);
      const atcTax = taxCodes.find((tax) => tax.id === atcId);
      const atcTreatment = atcCode
        ? party.defaultTaxTreatment && party.defaultTaxTreatment !== "None" ? party.defaultTaxTreatment : "Inclusive"
        : party.defaultTaxTreatment ?? "None";
      const taxDetails = syncTaxDetailsAmount({
        ...entry.taxDetails,
        vatCode,
        vatType: vatCode,
        vatPercent: vatCode ? getVatPercentFromRate(taxRate) : 0,
        atcCode,
        atcPercent: atcTax ? parsePercentage(atcTax.taxRate) : atcCode ? getEwtPercentFromCode(atcCode, taxCodes) : 0,
        atcTreatment,
      }, amount, taxRate);
      entry.vatType = vatCode;
      entry.vatTypeId = getPartyDefaultVatTaxId(party, taxCodes);
      entry.atcCode = atcCode;
      entry.atcId = atcId || undefined;
      entry.taxRate = taxRate;
      entry.taxDetails = taxDetails;
      imported.push(entry);
    });
    return { entries: imported, errors: nextErrors, previewRows: preview };
  };

  const suggestWithAssistant = async () => {
    const headers = rows[0] ?? [];
    if (!hasHeader || !headers.length) return;
    const suggested = suggestVoucherImportMapping(headers, accountMode);
    setIsSuggesting(true);
    try {
      const response = await ApiClient.post<{ assistance: "ai" | "rules"; mapping: Array<ImportField | null> }>(
        "/cash-disbursement/disbursement-voucher/import/analyze",
        { headers, moduleCode: moduleCode ?? (accountMode ? "APV" : "DV") },
      );
      const next = { ...suggested };
      const used = new Set(Object.values(next).filter((index) => index >= 0));
      response.data.mapping.forEach((field, index) => { if (field && next[field] === -1 && !used.has(index)) { next[field] = index; used.add(index); } });
      setMapping(next);
      setIsPreviewReady(false);
      setConfirmedAccountIds({});
      setHasHeader(true);
      setNotice(response.data.assistance === "ai" ? "AI assistant suggested mappings from the headers. Review them before importing." : "Suggested mappings from known header names. Review them before importing.");
    } catch {
      setMapping(suggested);
      setIsPreviewReady(false);
      setConfirmedAccountIds({});
      setNotice("Suggested mappings from known header names. Review them before importing.");
    } finally {
      setIsSuggesting(false);
    }
  };

  const saveCurrentMapping = () => {
    const name = mappingName.trim();
    const headers = rows[0] ?? [];
    if (!name || !hasHeader || !headers.length) return;
    const columns = importFields.flatMap(({ id }) => {
      const index = mapping[id];
      const header = index >= 0 ? headers[index]?.trim() : "";
      return header ? [{ header, field: id }] : [];
    });
    if (!columns.length) {
      setErrors(["Map at least one column before saving a reusable mapping."]);
      return;
    }
    const existing = savedMappings.find((item) => item.name.trim().toLowerCase() === name.toLowerCase());
    const next = existing
      ? savedMappings.map((item) => item.id === existing.id ? { ...item, columns, rows, hasHeader } : item)
      : [...savedMappings, { id: `mapping-${Date.now()}`, name, columns, rows, hasHeader }];
    setSavedMappings(next);
    setSelectedMappingId(existing?.id ?? next[next.length - 1].id);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setNotice(`Saved mapping “${name}” for reuse.`);
    } catch {
      setNotice("This browser could not save the mapping. Check its local storage settings.");
    }
  };

  const applySavedMapping = () => {
    const template = savedMappings.find((item) => item.id === selectedMappingId);
    const headers = rows[0] ?? [];
    if (!template || !headers.length) return;
    const normalize = (value: string) => value.normalize("NFKC").replace(/\u00a0/g, " ").trim().replace(/\s+/g, " ").toLocaleLowerCase();
    const next: Record<ImportField, number> = { disbursementType: -1, party: -1, particulars: -1, amount: -1, reference: -1 };
    template.columns.forEach(({ header, field }) => {
      const index = headers.findIndex((value) => normalize(value) === normalize(header));
      if (importFields.some((item) => item.id === field) && index >= 0 && next[field] < 0) next[field] = index;
    });
    setMapping(next);
    setHasHeader(true);
    setErrors([]);
    setConfirmedAccountIds({});
    setIsPreviewReady(false);
    setNotice(`Applied saved mapping “${template.name}”. Review the columns before importing.`);
  };

  const loadSavedData = async () => {
    const template = savedMappings.find((item) => item.id === selectedMappingId);
    if (!template?.rows?.length) return;
    const sourceRows = template.rows;
    const sourceHeaders = sourceRows[0] ?? [];
    const normalize = (value: string) => value.normalize("NFKC").replace(/\u00a0/g, " ").trim().replace(/\s+/g, " ").toLocaleLowerCase();
    const savedColumnMapping: Record<ImportField, number> = { disbursementType: -1, party: -1, particulars: -1, amount: -1, reference: -1 };
    template.columns.forEach(({ header, field }) => {
      const index = sourceHeaders.findIndex((value) => normalize(value) === normalize(header));
      if (importFields.some((item) => item.id === field) && index >= 0 && savedColumnMapping[field] < 0) savedColumnMapping[field] = index;
    });
    const includesHeader = template.hasHeader ?? true;
    const result = await createImportedRows(sourceRows, savedColumnMapping, includesHeader, activeTypes, partyOptions, {}, []);
    setErrors(result.errors);
    setText(sourceRows.map((row) => row.join("\t")).join("\n"));
    setRows(sourceRows);
    setHasHeader(includesHeader);
    setMapping(savedColumnMapping);
    setConfirmedPartyCodes({});
    setConfirmedAccountIds({});
    setExcludedPreviewRows([]);
    setPreviewRows(result.previewRows);
    setPreviewEntries(result.entries);
    setIsPreviewReady(true);
    if (!result.previewRows.length) {
      setErrors(["The saved upload does not contain any importable detail rows."]);
      return;
    }
    setNotice("Saved upload validated. Review the preview, then import.");
  };

  const typeChoiceCell = (row: ImportPreviewRow) => row.accountSuggestions.length
    ? <select aria-label={`Confirm ${detailLabel.toLowerCase()} match for row ${row.row}`} className="min-w-52 rounded border bg-white p-1 text-xs" value={confirmedAccountIds[row.row] ?? ""} onChange={(event) => { const next = { ...confirmedAccountIds, [row.row]: event.target.value }; setConfirmedAccountIds(next); void validate(confirmedPartyCodes, excludedPreviewRows, next); }}><option value="">Choose an active {detailLabel.toLowerCase()}</option>{row.accountSuggestions.map((option) => <option key={option.id} value={option.id}>{option.accountCode ? `${option.accountCode} — ` : ""}{option.disbursementTypeName}</option>)}</select>
    : row.matchedAccount || "—";

  if (isReadonly) return null;
  return <>
    <ModuleDataEntryToolbarButton icon={Upload} label="Import" onClick={() => setOpen(true)} />
    <ModuleResizableDialog
      isOpen={open}
      isBusy={isSuggesting}
      closeLabel={`Close ${title.toLowerCase()}`}
      title={title}
      titleId="disbursement-details-import-title"
      description="Paste spreadsheet cells or upload a CSV/TSV file, then map and validate columns."
      normalClassName="h-[calc(100dvh-2rem)] max-h-[48rem] max-w-[76rem]"
      bodyClassName="overflow-y-auto"
      onClose={() => setOpen(false)}
    >
      <div className="grid gap-3 p-2 text-xs">
        {notice && <p role="status" className="text-emerald-700">{notice}</p>}
        {accountMode && <p className={supplierParty || formPartyName.trim() ? "text-slate-600" : "text-red-700"}>{supplierParty || formPartyName.trim() ? `Tax defaults will use Supplier Information: ${supplierParty?.name ?? formPartyName.trim()}.` : "Select a supplier in Supplier Information before importing."}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <label className="font-medium">Upload CSV/TSV <input type="file" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values" onChange={async (event) => { const file = event.target.files?.[0]; if (file) parse(await file.text()); }} /></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={hasHeader} onChange={(event) => { setHasHeader(event.target.checked); setIsPreviewReady(false); setConfirmedAccountIds({}); setErrors([]); }} /> First row contains headers</label>
          <button type="button" disabled={!rows.length || !hasHeader || isSuggesting} className="rounded border px-2 py-1 disabled:opacity-50" onClick={() => void suggestWithAssistant()}>{isSuggesting ? "Mapping…" : "AI mapping assistant"}</button>
        </div>
        <div className="flex flex-wrap items-end gap-2 rounded-md border border-slate-200 bg-slate-50 p-3">
          <label className="grid min-w-48 flex-1 gap-1 font-medium">Save mapping and uploaded rows as<input className="rounded border bg-white px-2 py-1.5 text-xs" value={mappingName} onChange={(event) => setMappingName(event.target.value)} placeholder="e.g. Monthly vendor report" /></label>
          <button type="button" disabled={!rows.length || !hasHeader || !mappingName.trim()} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={saveCurrentMapping}>Save mapping</button>
          {savedMappings.length > 0 && <>
            <label className="grid min-w-48 flex-1 gap-1 font-medium">Saved mappings<select className="rounded border bg-white px-2 py-1.5 text-xs" value={selectedMappingId} onChange={(event) => setSelectedMappingId(event.target.value)}><option value="">Choose a saved mapping</option>{savedMappings.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <button type="button" disabled={!rows.length || !selectedMappingId} className="rounded border bg-white px-3 py-1.5 disabled:opacity-50" onClick={applySavedMapping}>Apply mapping to current upload</button>
            <button type="button" disabled={!selectedMappingId || !savedMappings.find((item) => item.id === selectedMappingId)?.rows?.length} className="rounded bg-blue-700 px-3 py-1.5 text-white disabled:opacity-50" onClick={loadSavedData}>Load saved data to details</button>
          </>}
        </div>
        <textarea aria-label={accountMode ? "Paste payable rows" : `Paste ${title.toLowerCase()} rows`} className="min-h-28 w-full rounded border p-2 font-mono text-xs" placeholder={accountMode ? "Paste Account Title, Amount, and Particulars columns here" : "Paste copied spreadsheet rows here (tab-separated)"} value={text} onChange={(event) => parse(event.target.value)} onPaste={(event) => { const pasted = event.clipboardData.getData("text"); if (pasted) { event.preventDefault(); parse(pasted); } }} />
        {rows.length > 0 && <div className={`grid grid-cols-2 gap-2 ${accountMode ? "md:grid-cols-3" : "md:grid-cols-5"}`}>{importFields.map((field) => <label key={field.id} className="grid gap-1 font-medium">{field.id === "disbursementType" ? detailLabel : field.id === "party" ? partyLabel : field.label}<select className="rounded border p-1.5 text-xs" value={mapping[field.id]} onChange={(event) => { setMapping((current) => ({ ...current, [field.id]: Number(event.target.value) })); setIsPreviewReady(false); setConfirmedAccountIds({}); setErrors([]); }}><option value={-1}>Not mapped</option>{(rows[0] ?? []).map((cell, index) => <option key={index} value={index}>{cell || `Column ${index + 1}`}</option>)}</select></label>)}</div>}
        {isPreviewReady && <section className="grid gap-2" aria-label="Import preview">
          <div className="flex items-center justify-between"><h3 className="font-semibold">{accountMode ? "Account matching and import preview" : `${detailLabel} and ${partyLabel} matching`}</h3><span className="text-xs text-slate-600">{previewRows.filter((row) => row.status !== "Ready" && row.status !== "Removed by user").length} needs review · {previewEntries.length} ready · {excludedPreviewRows.length} removed</span></div>
          <div className="max-h-72 overflow-auto rounded border border-slate-300">
            <table className="min-w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-slate-100"><tr>{(accountMode ? ["Row", "Uploaded Account", "Matched Account", "Amount", "Particulars", "Validation", "Action"] : ["Row", `Excel ${detailLabel}`, `Matched ${detailLabel}`, `Excel ${partyLabel}`, `Matched ${partyLabel}`, "Particulars", "Amount", "Reference", "Validation", "Action"]).map((label) => <th key={label} className="border-b px-2 py-1.5 font-semibold">{label}</th>)}</tr></thead>
              <tbody>{previewRows.map((row) => <tr key={row.row} className={row.status === "Ready" ? "" : "bg-red-50"}>
                {accountMode ? <>
                  <td className="border-b px-2 py-1.5">{row.row}</td><td className="border-b px-2 py-1.5">{row.type || "—"}</td><td className="border-b px-2 py-1.5">{typeChoiceCell(row)}</td><td className="border-b px-2 py-1.5">{row.amount || "—"}</td><td className="border-b px-2 py-1.5">{row.particulars || "—"}</td>
                </> : <>
                <td className="border-b px-2 py-1.5">{row.row}</td><td className="border-b px-2 py-1.5">{row.type || "—"}</td><td className="border-b px-2 py-1.5">{typeChoiceCell(row)}</td><td className="border-b px-2 py-1.5">{row.party || "—"}</td><td className="border-b px-2 py-1.5">
                  {row.partySuggestions.length ? <select aria-label={`Confirm ${partyLabel.toLowerCase()} match for row ${row.row}`} className="min-w-44 rounded border bg-white p-1 text-xs" value={confirmedPartyCodes[row.row] ?? ""} onChange={(event) => { const next = { ...confirmedPartyCodes, [row.row]: event.target.value }; setConfirmedPartyCodes(next); void validate(next); }}><option value="">Choose an existing {partyLabel.toLowerCase()}</option>{row.partySuggestions.map((candidate) => <option key={candidate.value} value={candidate.value}>{candidate.name} ({candidate.value})</option>)}</select> : row.resolvedParty || "—"}
                </td><td className="border-b px-2 py-1.5">{row.particulars || "—"}</td><td className="border-b px-2 py-1.5">{row.amount || "—"}</td><td className="border-b px-2 py-1.5">{row.reference || "—"}</td>
                </>}
                <td className="max-w-80 border-b px-2 py-1.5">{row.status}</td><td className="border-b px-2 py-1.5"><button type="button" className="rounded border bg-white px-2 py-1 text-xs font-medium" onClick={() => { const next = excludedPreviewRows.includes(row.row) ? excludedPreviewRows.filter((number) => number !== row.row) : [...excludedPreviewRows, row.row]; setExcludedPreviewRows(next); void validate(confirmedPartyCodes, next); }}>{excludedPreviewRows.includes(row.row) ? "Restore" : "Remove"}</button></td>
              </tr>)}</tbody>
            </table>
          </div>
        </section>}
        <div className="flex justify-end gap-2 border-t pt-3">
          <button type="button" disabled={!rows.length || isSuggesting} className="rounded border bg-white px-3 py-1.5 font-semibold disabled:opacity-50" onClick={() => void validate()}>Validate and preview</button>
          <button type="button" disabled={!isPreviewReady || !!errors.length || !previewEntries.length} className="rounded bg-blue-700 px-3 py-1.5 font-semibold text-white disabled:opacity-50" onClick={importPreview}>Import details</button>
        </div>
      </div>
    </ModuleResizableDialog>
  </>;
}
