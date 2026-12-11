'use client';

import { useState } from 'react';
import { ChartAccountImportFields, type ChartAccountImportField } from '@gr8books/frontend/products/books/constants/financial-maintenance/charts-of-accounts/ChartsOfAccountsImportConstants';
import type { ChartAccountImportRow } from '@gr8books/frontend/products/books/data/financial-maintenance/charts-of-accounts/ChartsOfAccountsImportData';
import type { ChartAccountImportResolvedRow } from '@gr8books/frontend/products/books/validations/financial-maintenance/charts-of-accounts/ChartsOfAccountsImportValidation';

const FieldOptions: Partial<Record<ChartAccountImportField, readonly string[]>> = {
  accountLevel: ['MAJOR', 'SUB1', 'SUB2', 'SUB3', 'SPECIFIC'],
  accountType: ['ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE'],
  normalBalance: ['DEBIT', 'CREDIT'],
  statementSection: ['Balance Sheet', 'Income Statement'],
  status: ['Active', 'Inactive'],
  isPostingAccount: ['Yes', 'No'],
  showInReports: ['Yes', 'No'],
  bankAccountType: ['Checking', 'Savings', 'Current', 'Time Deposit', 'Credit Card'],
};
const PageSize = 50;
const fieldWidth = (field: ChartAccountImportField) => {
  if (field === 'accountName' || field === 'description') return 180;
  if (field === 'parentAccount' || field === 'bankName') return 150;
  if (field === 'sourceAccountCode' || field === 'bankAccountNumber' || field === 'reportAlias') return 125;
  if (field === 'isPostingAccount' || field === 'showInReports' || field === 'status' || field === 'currency' || field === 'currencyExchangeRate') return 96;
  return 112;
};

export function ChartsOfAccountsImportPreviewGrid({ rows, reviews, fields, excludedRows, isBusy, onUpdateRow, onToggleRow }: {
  rows: ChartAccountImportRow[];
  reviews: ChartAccountImportResolvedRow[];
  fields: ReadonlyArray<(typeof ChartAccountImportFields)[number]>;
  excludedRows: ReadonlySet<number>;
  isBusy: boolean;
  onUpdateRow: (index: number, field: ChartAccountImportField, value: string) => void;
  onToggleRow: (index: number) => void;
}) {
  const [requestedPage, setRequestedPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / PageSize));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * PageSize;
  const gridWidth = 232 + fields.reduce((total, field) => total + fieldWidth(field.id), 0);

  return <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-darknavy/15 bg-white shadow-sm" aria-label="Chart of accounts import data grid">
    <div className="min-h-0 flex-1 overflow-auto">
    <table className="table-fixed border-separate border-spacing-0 text-left text-[11px] leading-tight text-darknavy" style={{ width: `max(100%, ${gridWidth}px)` }}>
      <colgroup>
        <col style={{ width: 48 }} />
        <col style={{ width: 112 }} />
        {fields.map((field) => <col key={field.id} style={{ width: fieldWidth(field.id) }} />)}
        <col style={{ width: 72 }} />
      </colgroup>
      <thead className="sticky top-0 z-20 bg-offwhite text-[10px] font-semibold uppercase text-darknavy/65">
        <tr>
          <th scope="col" className="sticky left-0 z-30 border-b border-r border-darknavy/10 bg-offwhite px-1.5 py-1.5">No.</th>
          <th scope="col" className="sticky left-12 z-30 border-b border-r border-darknavy/10 bg-offwhite px-1.5 py-1.5">Validation</th>
          {fields.map((field) => <th key={field.id} scope="col" className="border-b border-r border-darknavy/10 px-1.5 py-1.5">{field.label}{field.required ? ' *' : ''}</th>)}
          <th scope="col" className="sticky right-0 z-30 border-b border-l border-darknavy/10 bg-offwhite px-1 py-1.5 text-center">Action</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-darknavy/10">
        {rows.slice(start, start + PageSize).map((row, offset) => {
          const index = start + offset;
          const excluded = excludedRows.has(index);
          const invalid = Object.keys(reviews[index].errors).length > 0;
          const background = excluded ? 'bg-darknavy/5' : invalid ? 'bg-coralpink/5' : 'bg-white';
          return <tr key={index} className={background}>
            <th scope="row" className={`sticky left-0 z-10 border-r border-darknavy/10 px-1.5 py-1.5 align-top font-semibold ${background}`}>{index + 1}</th>
            <td className={`sticky left-12 z-10 border-r border-darknavy/10 px-1.5 py-1.5 align-top text-[10px] font-semibold ${background}`}>
              {excluded ? 'Removed by user' : invalid ? <span className="text-coralpink">Needs review</span> : <span className="text-emerald-700">Ready</span>}
            </td>
            {fields.map((field) => <td key={field.id} className="border-r border-darknavy/10 px-0.5 py-0.5 align-top">
              {FieldOptions[field.id]
                ? <select aria-label={`Row ${index + 1} ${field.label}`} className="h-7 w-full min-w-0 rounded border border-darknavy/15 bg-white px-1 text-[11px]" value={row[field.id]} disabled={excluded || isBusy} onChange={(event) => onUpdateRow(index, field.id, event.target.value)}><option value="">Select</option>{FieldOptions[field.id]?.map((option) => <option key={option} value={option}>{option}</option>)}</select>
                : <input aria-label={`Row ${index + 1} ${field.label}`} className="h-7 w-full min-w-0 rounded border border-darknavy/15 bg-white px-1 text-[11px]" value={row[field.id]} disabled={excluded || isBusy} onChange={(event) => onUpdateRow(index, field.id, event.target.value)} />}
              {reviews[index].errors[field.id] && <p className="mt-0.5 text-[10px] leading-tight text-coralpink" role="alert">{reviews[index].errors[field.id]}</p>}
            </td>)}
            <td className={`sticky right-0 z-10 border-l border-darknavy/10 px-1 py-0.5 text-center align-top ${background}`}><button type="button" className="rounded border border-darknavy/20 bg-white px-1.5 py-1 text-[10px] font-medium" disabled={isBusy} onClick={() => onToggleRow(index)}>{excluded ? 'Restore' : 'Remove'}</button></td>
          </tr>;
        })}
      </tbody>
    </table>
    </div>
    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-darknavy/10 px-3 py-2 text-xs">
      <span>{start + 1}–{Math.min(start + PageSize, rows.length)} of {rows.length} accounts</span>
      <div className="flex items-center gap-2">
        <button type="button" className="rounded border border-darknavy/20 px-2 py-1 disabled:opacity-45" disabled={page <= 1} onClick={() => setRequestedPage(page - 1)}>Previous</button>
        <span>Page {page} of {totalPages}</span>
        <button type="button" className="rounded border border-darknavy/20 px-2 py-1 disabled:opacity-45" disabled={page >= totalPages} onClick={() => setRequestedPage(page + 1)}>Next</button>
      </div>
    </div>
  </div>;
}
