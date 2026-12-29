'use client';

import { Fragment, useState } from 'react';
import type { ChartAccount } from '@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes';
import { ChartAccountImportFields, type ChartAccountImportField } from '@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartsOfAccountsImportConstants';
import type { ChartAccountImportRow } from '@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartsOfAccountsImportData';
import { canParentChartAccountImportLevel } from '@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartAccountImportHierarchy';
import type { ChartAccountImportResolvedRow } from '@gr8books/frontend/products/books/validations/financial-setup/chart-of-accounts/ChartsOfAccountsImportValidation';
import { getModuleImportDataColumnWidth, ModuleImportFixedColumnsWidth, ModuleImportRowNumberColumnWidth, ModuleImportSelectionColumnWidth } from '@gr8books/frontend/shared/constants/module/ModuleImportConstants';
import { ModuleImportEditableCell, ModuleImportEditableSelect, ModuleImportRowNumberCell, ModuleImportRowNumberHeader, ModuleImportSelectionHeader } from '@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls';
import { ModuleImportResizableColumnHeader } from '@gr8books/frontend/shared/ui/modules/imports/ModuleImportResizableColumnHeader';
import { joinClasses } from '@gr8books/frontend/shared/ui/modules/record-list-tables/utils';

const FieldOptions: Partial<Record<ChartAccountImportField, readonly string[]>> = {
  accountLevel: ['MAJOR', 'SUB1', 'SUB2', 'SUB3', 'SPECIFIC'],
  accountType: ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'],
  normalBalance: ['DEBIT', 'CREDIT'],
  statementSection: ['Balance Sheet', 'Income Statement'],
  status: ['Active', 'Inactive'], isPostingAccount: ['Yes', 'No'], showInReports: ['Yes', 'No'],
};
type StatementTab = 'Balance Sheet' | 'Income Statement' | 'Unassigned';
const statementTab = (row: ChartAccountImportRow): StatementTab => row.statementSection === 'Balance Sheet' || row.statementSection === 'Income Statement' ? row.statementSection : 'Unassigned';
const fieldWidth = (field: ChartAccountImportField) => field === 'accountTitle' || field === 'description' ? 280
  : field === 'parentAccount' || field === 'reportAlias' ? 220
  : field === 'sourceAccountCode' ? 170
  : field === 'status' || field === 'isPostingAccount' || field === 'showInReports' ? 145 : 180;
const flattenAccounts = (accounts: ChartAccount[]): ChartAccount[] => accounts.flatMap((account) => [account, ...flattenAccounts(account.children ?? [])]);

export function ChartsOfAccountsImportPreviewGrid({ rows, reviews, fields, accounts, excludedRows, isBusy, onUpdateRow, onToggleRow, onRemoveRows, onAddRow }: {
  rows: ChartAccountImportRow[];
  reviews: ChartAccountImportResolvedRow[];
  fields: ReadonlyArray<(typeof ChartAccountImportFields)[number]>;
  accounts: ChartAccount[];
  excludedRows: ReadonlySet<number>;
  isBusy: boolean;
  onUpdateRow: (index: number, field: ChartAccountImportField, value: string) => void;
  onToggleRow: (index: number) => void;
  onRemoveRows: (indexes: number[]) => void;
  onAddRow: (statementSection: string) => void;
}) {
  const [requestedTab, setRequestedTab] = useState<StatementTab | null>(null);
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [columnWidths, setColumnWidths] = useState<Partial<Record<ChartAccountImportField, number>>>({});
  const tabs: StatementTab[] = ['Balance Sheet', 'Income Statement', ...(rows.some((row) => statementTab(row) === 'Unassigned') ? ['Unassigned' as const] : [])];
  const activeTab = requestedTab && tabs.includes(requestedTab) ? requestedTab : (rows.some((row) => statementTab(row) === 'Balance Sheet') ? 'Balance Sheet' : rows.some((row) => statementTab(row) === 'Income Statement') ? 'Income Statement' : 'Unassigned');
  const visibleIndexes = rows.flatMap((row, index) => statementTab(row) === activeTab ? [index] : []);
  const widthOf = (field: ChartAccountImportField) => columnWidths[field] ?? fieldWidth(field);
  const fieldsWidth = fields.reduce((total, field) => total + widthOf(field.id), 0);
  const gridWidth = ModuleImportFixedColumnsWidth + fieldsWidth + 105;
  const invalidCount = reviews.filter((review, index) => !excludedRows.has(index) && Object.keys(review.errors).length > 0).length;
  const possibleParents = flattenAccounts(accounts).filter((account) => account.accountLevel !== 'SPECIFIC' && account.status === 'Active');

  function select(scope: 'page' | 'all') {
    setSelectedRows(new Set(scope === 'page' ? visibleIndexes : rows.map((_, index) => index)));
    setIsSelectionMenuOpen(false);
  }

  return <div className="module-import-reference-preview coa-import-preview flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-darknavy/15 bg-white shadow-sm" aria-label="Chart of accounts import data grid">
    <div className="flex shrink-0 items-center gap-1 border-b border-darknavy/10 bg-white px-2 pt-1" role="tablist" aria-label="Financial statement section">
      {tabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} className={joinClasses('rounded-t px-3 py-1.5 text-xs font-semibold', activeTab === tab ? 'bg-purple-500 text-white' : 'text-darknavy/65 hover:bg-darknavy/5')} onClick={() => setRequestedTab(tab)}>
        {tab} ({rows.filter((row) => statementTab(row) === tab).length})
      </button>)}
    </div>
    <div className="min-h-0 flex-1 overflow-auto">
      <table className="module-import-preview-table table-fixed text-left text-sm text-darknavy" style={{ width: `max(100%, ${gridWidth}px)` }}>
        <colgroup>
          <col style={{ width: ModuleImportSelectionColumnWidth }} /><col style={{ width: ModuleImportRowNumberColumnWidth }} />
          {fields.map((field) => <col key={field.id} style={{ width: getModuleImportDataColumnWidth(widthOf(field.id), fieldsWidth) }} />)}
          <col style={{ width: 105 }} />
        </colgroup>
        <thead className="text-xs uppercase text-white"><tr>
          <ModuleImportSelectionHeader checked={selectedRows.size > 0} disabled={!rows.length || isBusy} isOpen={isSelectionMenuOpen}
            onClearSelection={() => { setSelectedRows(new Set()); setIsSelectionMenuOpen(false); }}
            onSelectAll={() => select('all')} onSelectPage={() => select('page')} onToggleOpen={() => setIsSelectionMenuOpen((open) => !open)} />
          <ModuleImportRowNumberHeader />
          {fields.map((field, fieldIndex) => <ModuleImportResizableColumnHeader key={field.id}
            className={fieldIndex === 0 ? 'z-40' : undefined} left={fieldIndex === 0 ? ModuleImportFixedColumnsWidth : undefined}
            width={widthOf(field.id)} onResize={(width) => setColumnWidths((current) => ({ ...current, [field.id]: width }))}>
            {field.label}{field.required ? ' *' : ''}
          </ModuleImportResizableColumnHeader>)}
          <th className="module-import-preview-header sticky right-0 top-0 z-40 h-12 px-2 text-center">Action</th>
        </tr></thead>
        <tbody className="divide-y divide-darknavy/8 bg-white">
          {visibleIndexes.map((index) => {
            const row = rows[index];
            const excluded = excludedRows.has(index);
            const errors = reviews[index].errors;
            const background = selectedRows.has(index) ? 'bg-skyblue/10' : excluded ? 'bg-darknavy/5' : Object.keys(errors).length ? 'bg-coralpink/[0.025]' : 'bg-white';
            const parentSuggestions = [...possibleParents.filter((account) => account.accountType === row.accountType && canParentChartAccountImportLevel(account.accountLevel, row.accountLevel)).map((account) => ({ value: account.accountNumber, label: `${account.accountNumber} — ${account.accountTitle}` })),
              ...rows.slice(0, index).filter((candidate, candidateIndex) => !excludedRows.has(candidateIndex) && candidate.accountType === row.accountType && canParentChartAccountImportLevel(candidate.accountLevel, row.accountLevel)).flatMap((candidate) => [
              { value: candidate.sourceAccountCode, label: `${candidate.sourceAccountCode} — ${candidate.accountTitle}` },
              { value: candidate.accountTitle, label: candidate.accountTitle },
            ]).filter((item) => item.value.trim())];
            return <Fragment key={index}>
              <tr className={background}>
              <td className={joinClasses('module-import-selection-column sticky left-0 z-20 text-center', background)}>
                <input type="checkbox" checked={selectedRows.has(index)} disabled={isBusy} aria-label={`Select row ${index + 1}`}
                  onChange={(event) => setSelectedRows((current) => { const next = new Set(current); if (event.target.checked) next.add(index); else next.delete(index); return next; })} />
              </td>
              <ModuleImportRowNumberCell rowId={String(index)} rowNumber={index + 1} disabled={isBusy} />
              {fields.map((field, fieldIndex) => <td key={field.id}
                className={joinClasses('px-1 py-0.5 align-middle', fieldIndex === 0 && 'module-import-first-data-column sticky z-10', fieldIndex === 0 && background)}
                style={fieldIndex === 0 ? { left: ModuleImportFixedColumnsWidth } : undefined}>
                <fieldset disabled={excluded || isBusy} aria-label={`Row ${index + 1} ${field.label}`}>
                  {FieldOptions[field.id]
                    ? <ModuleImportEditableSelect value={row[field.id]} options={['', ...(FieldOptions[field.id] ?? [])]}
                      getOptionLabel={(option) => option || 'Select'} errors={errors[field.id] ? [errors[field.id]!] : undefined}
                      onChange={(value) => onUpdateRow(index, field.id, value)} />
                    : <ModuleImportEditableCell value={row[field.id]} suggestions={field.id === 'parentAccount' ? parentSuggestions : undefined}
                      errors={errors[field.id] ? [errors[field.id]!] : undefined} onChange={(value) => onUpdateRow(index, field.id, value)} />}
                </fieldset>
              </td>)}
              <td className={joinClasses('sticky right-0 z-10 px-1 py-0.5 text-center', background)}>
                <button type="button" className="rounded border border-darknavy/20 bg-white px-2 py-1 text-xs" disabled={isBusy}
                  onClick={() => onToggleRow(index)}>{excluded ? 'Restore' : 'Remove'}</button>
              </td>
              </tr>
              {!excluded && Object.keys(errors).length > 0 ? <tr className={joinClasses('coa-import-error-row', background)}>
                <td /><td /><td colSpan={fields.length + 1} className="px-1 py-0.5 text-[10px] leading-tight font-semibold text-coralpink">
                  {Object.entries(errors).map(([field, message]) => `${ChartAccountImportFields.find((item) => item.id === field)?.label ?? field}: ${message}`).join(' ')}
                </td>
              </tr> : null}
            </Fragment>;
          })}
        </tbody>
      </table>
    </div>
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-darknavy/10 px-2 py-1 text-xs">
      <span>{visibleIndexes.length} in {activeTab} · {rows.length} total · {selectedRows.size} selected · {invalidCount} need review</span>
      <div className="flex gap-2">
        <button type="button" className="rounded border border-coralpink/25 px-2 py-1 text-coralpink disabled:opacity-40" disabled={isBusy || !selectedRows.size} onClick={() => { onRemoveRows([...selectedRows].filter((index) => !excludedRows.has(index))); setSelectedRows(new Set()); }}>Remove selected</button>
        <button type="button" className="rounded bg-darknavy px-2 py-1 font-semibold text-white disabled:opacity-40" disabled={isBusy} onClick={() => onAddRow(activeTab === 'Unassigned' ? '' : activeTab)}>+ Add Row</button>
      </div>
    </div>
  </div>;
}
