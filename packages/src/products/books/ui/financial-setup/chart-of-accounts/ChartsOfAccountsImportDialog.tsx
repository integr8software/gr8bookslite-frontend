'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import type { SavedChartAccountImportMapping } from '@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartsOfAccountsImportTypes';
import { ChartAccountImportFields, ChartAccountImportRequiredFields, type ChartAccountImportField } from '@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartsOfAccountsImportConstants';
import { createChartAccountImportSource, downloadChartAccountImportTemplate, mapChartAccountImportSource, readChartAccountImportFile, setChartAccountImportHeader, type ChartAccountImportRow, type ChartAccountImportSource } from '@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartsOfAccountsImportData';
import { validateChartAccountImportRows } from '@gr8books/frontend/products/books/validations/financial-setup/chart-of-accounts/ChartsOfAccountsImportValidation';
import { ChartsOfAccountsImportPreviewGrid } from '@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartsOfAccountsImportPreviewGrid';
import { ApiClient } from '@gr8books/frontend/shared/services/api/ApiClient';
import { getApiErrorMessage } from '@gr8books/frontend/shared/utils/error.util';
import { parseClipboardRows } from '@gr8books/frontend/shared/utils/clipboard.util';
import { ModuleImportDialog } from '@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog';
import { ModuleImportHeaderActions } from '@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls';

const yes = (value: string) => /^(yes|true|1)$/i.test(value.trim());
const storageKey = 'gr8books:charts-of-accounts-import-mappings';
const normalizeHeader = (value: string) => value.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
const alwaysVisibleFields = new Set<ChartAccountImportField>([...ChartAccountImportRequiredFields, 'accountLevel', 'parentAccount', 'normalBalance', 'statementSection', 'status']);
const mappedOptionalFields = (mapping: (ChartAccountImportField | null)[]) => new Set(mapping.filter((field): field is ChartAccountImportField => field !== null && !alwaysVisibleFields.has(field)));

function readSavedMappings(): SavedChartAccountImportMapping[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string' && Array.isArray(item.columns) && Array.isArray(item.rows)) as SavedChartAccountImportMapping[] : [];
  } catch { return []; }
}

function applyMapping(source: ChartAccountImportSource, saved: SavedChartAccountImportMapping): ChartAccountImportSource {
  const used = new Set<ChartAccountImportField>();
  const mapping = source.headers.map((header) => {
    const match = saved.columns.find((column) => normalizeHeader(column.header) === normalizeHeader(header));
    if (!match || !ChartAccountImportFields.some((field) => field.id === match.field) || used.has(match.field)) return null;
    used.add(match.field);
    return match.field;
  });
  return { ...source, mapping, assistance: 'rules' };
}

export function ChartsOfAccountsImportDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [source, setSource] = useState<ChartAccountImportSource | null>(null);
  const [visibleOptionalFields, setVisibleOptionalFields] = useState<Set<ChartAccountImportField>>(new Set());
  const [hiddenPreviewFields, setHiddenPreviewFields] = useState<Set<ChartAccountImportField>>(new Set());
  const [isColumnMenuOpen, setIsColumnMenuOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [rows, setRows] = useState<ChartAccountImportRow[]>([]);
  const [excludedRows, setExcludedRows] = useState<Set<number>>(new Set());
  const [isPreviewReady, setIsPreviewReady] = useState(false);
  const [savedMappings, setSavedMappings] = useState<SavedChartAccountImportMapping[]>([]);
  const [mappingName, setMappingName] = useState('');
  const [selectedMappingId, setSelectedMappingId] = useState('');
  const [fileName, setFileName] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => { setSavedMappings(readSavedMappings()); }, []);
  const reviews = useMemo(() => validateChartAccountImportRows(rows, excludedRows), [rows, excludedRows]);
  const includedCount = rows.length - excludedRows.size;
  const errorCount = reviews.filter((review, index) => !excludedRows.has(index) && Object.keys(review.errors).length).length;
  const missingMappings = source ? ChartAccountImportRequiredFields.filter((field) => !source.mapping.includes(field)) : [];
  const selectedMapping = savedMappings.find((item) => item.id === selectedMappingId);
  const mappingFields = ChartAccountImportFields.filter((field) => alwaysVisibleFields.has(field.id) || visibleOptionalFields.has(field.id));
  const previewFields = ChartAccountImportFields.filter((field) =>
    (mappingFields.includes(field) || reviews.some((review) => Boolean(review.errors[field.id]))) &&
    (!hiddenPreviewFields.has(field.id) || reviews.some((review) => Boolean(review.errors[field.id]))));
  const hiddenOptionalFields = ChartAccountImportFields.filter((field) => !alwaysVisibleFields.has(field.id) && !visibleOptionalFields.has(field.id));

  function resetPreview() {
    setRows([]);
    setExcludedRows(new Set());
    setIsPreviewReady(false);
    setError('');
    setIsColumnMenuOpen(false);
  }

  function loadSource(parsed: ChartAccountImportSource, name = '') {
    if (parsed.headers.length > 100) throw new Error('The file has more than 100 columns.');
    setSource(parsed);
    setVisibleOptionalFields(mappedOptionalFields(parsed.mapping));
    setHiddenPreviewFields(new Set());
    setFileName(name);
    resetPreview();
    setNotice('Review the column mapping, then validate and preview.');
  }

  async function upload(file?: File) {
    if (!file || isBusy || isSuggesting) return;
    setIsBusy(true);
    setError('');
    try { loadSource(await readChartAccountImportFile(file), file.name); setPasteText(''); }
    catch (cause) { setError(getApiErrorMessage(cause, 'Could not read the file.')); }
    finally { setIsBusy(false); }
  }

  function paste(text: string) {
    setPasteText(text);
    if (!text.trim()) { setSource(null); resetPreview(); return; }
    try { loadSource(createChartAccountImportSource(parseClipboardRows(text))); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not read pasted rows.'); }
  }

  function setFieldMapping(field: ChartAccountImportField, columnIndex: number) {
    setSource((current) => current ? {
      ...current,
      mapping: current.mapping.map((mapped, index) => index === columnIndex ? field : mapped === field ? null : mapped),
    } : null);
    resetPreview();
  }

  function removeOptionalField(field: ChartAccountImportField) {
    setFieldMapping(field, -1);
    setVisibleOptionalFields((current) => { const next = new Set(current); next.delete(field); return next; });
  }

  async function suggestWithAssistant() {
    if (!source?.hasHeader || !source.headers.length || isSuggesting) return;
    setIsSuggesting(true);
    resetPreview();
    try {
      const response = await ApiClient.post<{ assistance: 'ai' | 'rules'; mapping: (ChartAccountImportField | null)[] }>('/api/v1/financial-setup/chart-of-accounts/import/analyze', { headers: source.headers });
      if (response.data.mapping.length !== source.headers.length) throw new Error('Invalid mapping response.');
      const used = new Set(source.mapping.filter((field): field is ChartAccountImportField => field !== null));
      const mapping = source.mapping.map((field, index) => {
        if (field) return field;
        const suggestion = response.data.mapping[index];
        if (!suggestion || !ChartAccountImportFields.some((option) => option.id === suggestion) || used.has(suggestion)) return null;
        used.add(suggestion);
        return suggestion;
      });
      setSource({ ...source, mapping, assistance: response.data.assistance });
      setVisibleOptionalFields((current) => new Set([...current, ...mappedOptionalFields(mapping)]));
      setNotice(response.data.assistance === 'ai' ? 'AI assistant suggested mappings from the headers. Review them before importing.' : 'Suggested mappings from known header names. Review them before importing.');
    } catch { setNotice('Known header matches remain available. Review them before importing.'); }
    finally { setIsSuggesting(false); }
  }

  function saveCurrentMapping() {
    if (!source?.hasHeader || !mappingName.trim()) return;
    const columns = source.mapping.flatMap((field, index) => field ? [{ header: source.headers[index], field }] : []);
    if (!columns.length) { setError('Map at least one column before saving.'); return; }
    const name = mappingName.trim();
    const existing = savedMappings.find((item) => item.name.toLowerCase() === name.toLowerCase());
    const saved: SavedChartAccountImportMapping = { id: existing?.id ?? crypto.randomUUID(), name, columns, rows: source.originalRows, hasHeader: source.hasHeader };
    const next = existing ? savedMappings.map((item) => item.id === existing.id ? saved : item) : [...savedMappings, saved];
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setSavedMappings(next);
      setSelectedMappingId(saved.id);
      setError('');
      setNotice(`Saved mapping “${name}” and uploaded rows for reuse.`);
    } catch { setError('Could not save this mapping in browser storage.'); }
  }

  function applySavedMapping() {
    if (!source || !selectedMapping) return;
    const mapped = applyMapping(source, selectedMapping);
    setSource(mapped);
    setVisibleOptionalFields(mappedOptionalFields(mapped.mapping));
    resetPreview();
    setNotice(`Applied saved mapping “${selectedMapping.name}”. Review the columns before importing.`);
  }

  function loadSavedData() {
    if (!selectedMapping?.rows.length) return;
    try {
      const raw = createChartAccountImportSource(selectedMapping.rows);
      const parsed = applyMapping(selectedMapping.hasHeader ? raw : setChartAccountImportHeader(raw, false), selectedMapping);
      loadSource(parsed, selectedMapping.name);
      setPasteText(selectedMapping.rows.map((row) => row.join('\t')).join('\n'));
      validateAndPreview(parsed);
      setNotice('Saved upload validated. Review the preview, then import.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load saved rows.'); }
  }

  function validateAndPreview(current = source) {
    if (!current) { setError('Paste or upload at least one data row.'); return; }
    const missing = ChartAccountImportRequiredFields.filter((field) => !current.mapping.includes(field));
    if (missing.length) { setError(`Map required fields: ${missing.map((field) => ChartAccountImportFields.find((item) => item.id === field)?.label).join(', ')}.`); return; }
    const mapped = mapChartAccountImportSource(current);
    if (!mapped.length) { setError('No account rows were found below the header.'); return; }
    setRows(mapped);
    setIsPreviewReady(true);
    setError('');
    const skippedDuplicates = current.rows.filter((row) => row.some((cell) => cell?.trim())).length - mapped.length;
    setNotice(`Review the uploaded account hierarchy before importing. Correct invalid cells or remove rows.${skippedDuplicates ? ` Skipped ${skippedDuplicates} later row${skippedDuplicates === 1 ? '' : 's'} with a duplicate Account Code or Account Name; the first account was retained.` : ''}`);
  }

  function updateRow(index: number, field: ChartAccountImportField, value: string) {
    setRows((current) => current.map((row, rowIndex) => {
      if (rowIndex !== index) return row;
      const next = { ...row, [field]: value };
      if (field === 'accountType') {
        next.parentAccount = '';
        next.normalBalance = ['ASSET', 'EXPENSE'].includes(value) ? 'DEBIT' : value ? 'CREDIT' : '';
        next.statementSection = ['REVENUE', 'EXPENSE'].includes(value) ? 'Income Statement' : value ? 'Balance Sheet' : '';
      }
      if (field === 'accountLevel') next.isPostingAccount = value === 'SPECIFIC' ? 'Yes' : 'No';
      return next;
    }));
  }

  function addBlankRow(statementSection: string) {
    setRows((current) => [...current, {
      ...Object.fromEntries(ChartAccountImportFields.map((field) => [field.id, ''])) as ChartAccountImportRow,
      statementSection, status: 'Active', isPostingAccount: 'No', showInReports: 'Yes',
    }]);
  }

  function removeRows(indexes: number[]) {
    setExcludedRows((current) => new Set([...current, ...indexes]));
  }

  function toggleRow(index: number) {
    setExcludedRows((current) => { const next = new Set(current); if (next.has(index)) next.delete(index); else next.add(index); return next; });
  }

  async function importRows() {
    if (isBusy || !isPreviewReady || !includedCount || errorCount) return;
    const indexes = rows.flatMap((_, index) => excludedRows.has(index) ? [] : [index]);
    const replacementIndexes = new Map(indexes.map((index, position) => [index, position]));
    const replacementRows = indexes.map((index) => {
      const row = rows[index];
      const parentIndex = reviews[index].parentRowIndex;
      return {
        accountName: row.accountName.trim(), accountCode: row.sourceAccountCode.trim(), accountLevel: row.accountLevel, parentRowIndex: parentIndex === null ? null : replacementIndexes.get(parentIndex),
        accountType: row.accountType, accountNature: row.normalBalance, statementSection: row.statementSection.trim(),
        reportAlias: row.reportAlias.trim(), description: row.description.trim(), status: /^inactive$/i.test(row.status.trim()) ? 'INACTIVE' : 'ACTIVE',
        isPostingAccount: yes(row.isPostingAccount), showTotal: yes(row.showInReports),
      };
    });
    setIsBusy(true);
    setError('');
    setProgress(`Replacing the chart with ${replacementRows.length} accounts...`);
    try {
      const response = await ApiClient.post<{ importedCount: number; backupId: string }>('/api/v1/financial-setup/chart-of-accounts/import/replace', { rows: replacementRows }, { timeout: 180000 });
      toast.success(`${response.data.importedCount} chart accounts imported. The previous chart can be restored from this page.`);
      await queryClient.invalidateQueries({ queryKey: ['maintenance', 'financial-management', 'chart-of-accounts'] });
      await queryClient.invalidateQueries({ queryKey: ['chart-of-accounts-replacement'] });
      onClose();
    } catch (cause) {
      setError(getApiErrorMessage(cause, 'Could not replace the chart. No accounts were changed.'));
    } finally {
      setProgress('');
      setIsBusy(false);
    }
  }

  const footer = <div className="flex items-center justify-between gap-3">
    <span aria-live="polite" className="text-xs">{progress || (isPreviewReady ? `${includedCount - errorCount} ready · ${errorCount} need review · ${excludedRows.size} removed` : 'Map columns, then validate and preview')}</span>
    <div className="flex gap-2">
      <button type="button" className="rounded border border-darknavy/20 px-3 py-2" disabled={isBusy || isSuggesting} onClick={onClose}>Cancel</button>
      {isPreviewReady
        ? source && <button type="button" className="rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold disabled:opacity-50" disabled={isBusy || isSuggesting} onClick={() => { resetPreview(); setNotice('Review the mapping, then validate and preview.'); }}>Back to mapping</button>
        : <button type="button" className="rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold disabled:opacity-50" disabled={!source || isBusy || isSuggesting} onClick={() => validateAndPreview()}>Validate and preview</button>}
      <button type="button" className="rounded bg-darknavy px-3 py-2 font-semibold text-white disabled:opacity-50" disabled={!isPreviewReady || isBusy || isSuggesting || !includedCount || errorCount > 0} onClick={() => void importRows()}>Replace chart of accounts</button>
    </div>
  </div>;

  return <ModuleImportDialog isOpen={isOpen} isBusy={isBusy || isSuggesting} title="Import Chart of Accounts" titleId="chart-account-import-title" description="Paste spreadsheet cells or upload a file, map columns, validate and preview, then import. Uploaded account codes are kept." footer={footer} onClose={onClose}
    actions={isPreviewReady ? <div className="flex items-center gap-2">
      <div className="relative">
        <button type="button" className="h-9 rounded-md border border-darknavy/12 bg-white px-3 text-xs font-semibold" aria-expanded={isColumnMenuOpen} disabled={isBusy} onClick={() => setIsColumnMenuOpen((open) => !open)}>Column ▾</button>
        {isColumnMenuOpen && <div className="absolute right-0 top-10 z-50 max-h-80 w-56 overflow-auto rounded-md border border-darknavy/15 bg-white p-2 shadow-lg">
          <p className="px-2 pb-1 text-xs font-semibold">Show columns</p>
          {mappingFields.map((field) => <label key={field.id} className="flex items-center gap-2 rounded px-2 py-1 text-xs hover:bg-darknavy/5">
            <input type="checkbox" checked={!hiddenPreviewFields.has(field.id)} disabled={field.required || field.id === 'accountLevel' || Boolean(reviews.some((review) => review.errors[field.id]))} onChange={(event) => setHiddenPreviewFields((current) => { const next = new Set(current); if (event.target.checked) next.delete(field.id); else next.add(field.id); return next; })} />{field.label}
          </label>)}
        </div>}
      </div>
      <ModuleImportHeaderActions disabled={isBusy || isSuggesting} onFileSelect={(file) => void upload(file)} onDownloadTemplate={downloadChartAccountImportTemplate} />
    </div> : null}>
    <div className="flex h-full min-h-0 flex-col gap-3 text-sm text-darknavy">
      {notice && <p role="status" className="text-xs text-emerald-700">{notice}</p>}
      {error && <p role="alert" className="rounded border border-coralpink/30 bg-coralpink/10 p-2 text-xs text-coralpink">{error}</p>}
      {!isPreviewReady && <>
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="cursor-pointer rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold">Upload spreadsheet<input className="sr-only" type="file" accept=".xlsx,.csv,.tsv,.txt" disabled={isBusy || isSuggesting} onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = ''; }} /></label>
        <span>.xlsx, .csv, .tsv, .txt · {fileName || 'No file selected'}</span>
        <label className="flex items-center gap-2"><input type="checkbox" checked={source?.hasHeader ?? true} disabled={!source || isBusy || isSuggesting} onChange={(event) => { if (source) { const next = setChartAccountImportHeader(source, event.target.checked); setSource(next); setVisibleOptionalFields(mappedOptionalFields(next.mapping)); resetPreview(); } }} />First row contains headers</label>
        <button type="button" className="rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold disabled:opacity-50" disabled={!source?.hasHeader || isBusy || isSuggesting} onClick={() => void suggestWithAssistant()}>{isSuggesting ? 'Mapping…' : 'AI mapping assistant'}</button>
      </div>
      <textarea aria-label="Paste chart of accounts rows" className="min-h-24 w-full rounded border border-darknavy/20 p-2 font-mono text-xs" placeholder="Paste copied spreadsheet rows here (tab or comma separated)" value={pasteText} disabled={isBusy || isSuggesting} onChange={(event) => paste(event.target.value)} onPaste={(event) => { const pasted = event.clipboardData.getData('text'); if (pasted) { event.preventDefault(); paste(pasted); } }} />
      <div className="flex flex-wrap items-end gap-2 rounded-md border border-darknavy/10 bg-offwhite p-3 text-xs">
        <label className="grid min-w-44 flex-1 gap-1 font-medium">Save mapping and uploaded rows as<input className="rounded border border-darknavy/20 bg-white p-2" value={mappingName} onChange={(event) => setMappingName(event.target.value)} placeholder="e.g. Legacy chart export" /></label>
        <button type="button" className="rounded border border-darknavy/20 bg-white px-3 py-2 disabled:opacity-50" disabled={!source?.hasHeader || !mappingName.trim() || isBusy} onClick={saveCurrentMapping}>Save mapping</button>
        {savedMappings.length > 0 && <><label className="grid min-w-44 flex-1 gap-1 font-medium">Saved mappings<select className="rounded border border-darknavy/20 bg-white p-2" value={selectedMappingId} onChange={(event) => setSelectedMappingId(event.target.value)}><option value="">Choose a saved mapping</option>{savedMappings.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button type="button" className="rounded border border-darknavy/20 bg-white px-3 py-2 disabled:opacity-50" disabled={!source || !selectedMapping} onClick={applySavedMapping}>Apply mapping to current upload</button><button type="button" className="rounded bg-skyblue px-3 py-2 font-semibold text-white disabled:opacity-50" disabled={!selectedMapping?.rows.length} onClick={loadSavedData}>Load saved data to accounts</button></>}
      </div>
      {source && <section className="rounded border border-skyblue/30 bg-skyblue/5 p-3 text-xs" aria-label="Map uploaded columns">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div><h3 className="font-semibold">Match account fields to uploaded columns</h3><p className="mt-1 text-darknavy/65">{source.assistance === 'ai' ? 'AI suggested columns from header names.' : 'Known header names are suggested.'} Required fields, Account Level, and Parent Account stay visible; add optional fields as needed.</p></div>
          {hiddenOptionalFields.length > 0 && <label className="grid min-w-40 gap-1 font-medium">Add optional field<select aria-label="Add optional account field" className="rounded border border-darknavy/20 bg-white px-2 py-1.5" value="" onChange={(event) => { const field = event.target.value as ChartAccountImportField; if (field) setVisibleOptionalFields((current) => new Set([...current, field])); }}><option value="">Choose a field</option>{hiddenOptionalFields.map((field) => <option key={field.id} value={field.id}>{field.label}</option>)}</select></label>}
        </div>
        <div className="mt-3 grid max-h-44 gap-x-3 gap-y-2 overflow-auto sm:grid-cols-2 lg:grid-cols-3">
          {mappingFields.map((field) => (
            <div key={field.id} className="grid gap-1 font-medium">
              <div className="flex items-center justify-between gap-2"><label htmlFor={`chart-import-${field.id}`}>{field.label}{field.required ? ' *' : ''}</label>{!alwaysVisibleFields.has(field.id) && <button type="button" className="font-normal text-coralpink hover:underline" onClick={() => removeOptionalField(field.id)}>Hide field</button>}</div>
              <select
                id={`chart-import-${field.id}`}
                aria-label={`Source column for ${field.label}`}
                className="rounded border border-darknavy/20 bg-white p-2"
                value={source.mapping.findIndex((mapped) => mapped === field.id)}
                onChange={(event) => setFieldMapping(field.id, Number(event.target.value))}
              >
                <option value={-1}>Not mapped</option>
                {source.headers.map((header, index) => <option key={index} value={index}>{header || `Column ${index + 1}`}</option>)}
              </select>
            </div>
          ))}
        </div>
        <p className="mt-2 text-darknavy/65">Account Code is required and saved exactly as uploaded. Account Level is optional; Main Account maps to Sub Account 1, and blank levels are inferred from account codes, Posting Account, and parent references. Unrecognized or blank Account Type values inherit the previous retained row&apos;s type. Unmapped Account Nature and Statement Section follow Account Type. Status defaults to Active, Show in Reports to Yes, and Posting Account to Yes only for Specific accounts.</p>
        <p className="mt-2 text-darknavy/65">{missingMappings.length ? `Map required fields: ${missingMappings.map((field) => ChartAccountImportFields.find((item) => item.id === field)?.label).join(', ')}` : `${source.rows.length} data rows found. Validate and preview to check every field.`}</p>
      </section>}
      </>}
      {isPreviewReady && <section className="flex min-h-0 flex-1 flex-col gap-2" aria-label="Chart of accounts import preview">
        <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Chart of Accounts data grid</h3><span className="text-xs">{rows.length} rows · {errorCount} need review · {includedCount - errorCount} ready · {excludedRows.size} removed</span></div>
        <p className="text-xs text-darknavy/65">Preview checks only the uploaded rows. Parent Account accepts a unique earlier uploaded row title or account code. Account Codes are saved from the upload. Import replaces the current chart in one transaction and saves a restore point for the previous chart and linked setup records.</p>
        <ChartsOfAccountsImportPreviewGrid rows={rows} reviews={reviews} fields={previewFields} accounts={[]} excludedRows={excludedRows} isBusy={isBusy} onUpdateRow={updateRow} onToggleRow={toggleRow} onRemoveRows={removeRows} onAddRow={addBlankRow} />
      </section>}
    </div>
  </ModuleImportDialog>;
}
