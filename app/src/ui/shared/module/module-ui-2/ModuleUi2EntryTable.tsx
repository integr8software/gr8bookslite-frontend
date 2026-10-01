"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { ModuleDataEntryCellContext, ModuleDataEntryColumn } from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";
import type { AppCopyFromRecord } from "@/app/src/types/shared/transaction-setup/AppCopyFromTypes";
import { AppCopyFromDropdown } from "@/app/src/ui/shared/transaction-setup/AppCopyFromDropdown";
import { moduleAccentClassNames } from "@/app/src/ui/shared/module/module-table/utils";

export function ModuleUi2EntryTable<TRow extends { id: string }>({
  columns,
  rows,
  isReadonly,
  error,
  onAddRows,
  debitTotal,
  creditTotal,
  variance,
  onRemoveRows,
  summaryItems,
  tableTitle = "Accounting Entries",
  copyFromRecords,
  onCopyFrom,
  remarks,
  onRemarksChange,
}: {
  columns: ModuleDataEntryColumn<TRow>[];
  rows: TRow[];
  isReadonly: boolean;
  error?: string;
  onAddRows: (count: number) => void;
  debitTotal: string;
  creditTotal: string;
  variance: string;
  onRemoveRows?: (ids: string[]) => void;
  summaryItems?: { label: string; value: string }[];
  tableTitle?: string;
  copyFromRecords?: AppCopyFromRecord[];
  onCopyFrom?: (recordIds: string[]) => void;
  remarks?: string;
  onRemarksChange?: (remarks: string) => void;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const canDelete = selectedIds.length > 0 && Boolean(onRemoveRows);

  return (
    <div className="overflow-hidden border border-[#adb5bf] bg-white">
      <div className="flex min-h-10 items-center justify-between gap-3 border-b border-[#c7ccd4] px-2.5 py-1.5">
        <div className="text-[13px] font-semibold text-black">{tableTitle}</div>
        {!isReadonly ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAddRows(1)}
              className={`inline-flex h-7 items-center gap-1 px-2.5 text-xs font-semibold ${moduleAccentClassNames.button}`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Item
            </button>
            <button
              type="button"
              disabled={selectedIds.length !== 1}
              onClick={() => {
                const row = document.querySelector(`[data-entry-row="${selectedIds[0]}"]`);
                row?.querySelector<HTMLElement>("input:not([type=checkbox]), select, textarea, button")?.focus();
              }}
              className="h-7 border border-[#9ca8b8] bg-white px-2.5 text-xs text-black disabled:cursor-not-allowed disabled:opacity-45"
            >
              Edit
            </button>
            <button
              type="button"
              disabled={!canDelete}
              onClick={() => {
                onRemoveRows?.(selectedIds);
                setSelectedIds([]);
              }}
              className="h-7 border border-[#9ca8b8] bg-white px-2.5 text-xs text-black disabled:cursor-not-allowed disabled:opacity-45"
            >
              Delete
            </button>
            {copyFromRecords && onCopyFrom ? (
              <AppCopyFromDropdown
                lockedPartyName=""
                records={copyFromRecords.filter((record) => record.source === "Journal Voucher")}
                restrictToSameParty
                sources={["Journal Voucher"]}
                triggerLabel="Import from JV"
                triggerClassName="!h-7 !rounded-none !px-2.5 !text-xs !shadow-none"
                openSingleSourceDirectly
                onApply={onCopyFrom}
              />
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[13px] text-black [&_input:not([type=checkbox])]:!h-8 [&_input:not([type=checkbox])]:!px-2 [&_input:not([type=checkbox])]:!text-[13px] [&_.app-advanced-dropdown-control]:!h-8 [&_.app-advanced-dropdown-control]:!px-2 [&_.app-advanced-dropdown-control]:!text-[13px] [&_td>div]:!h-8 [&_td>div]:!px-2 [&_td>div]:!text-[13px] [&_td>div>button]:!h-8">
          <thead>
            <tr className={`text-left ${moduleAccentClassNames.navigationActiveBackground}`}>
              <th className="w-9 border border-[#bdc3cc] px-1.5 py-1.5 text-center">
                <input
                  type="checkbox"
                  aria-label="Select all entries"
                  disabled={isReadonly}
                  checked={rows.length > 0 && selectedIds.length === rows.length}
                  onChange={(event) => setSelectedIds(event.target.checked ? rows.map((row) => row.id) : [])}
                />
              </th>
              <th className="w-9 border border-[#bdc3cc] px-1.5 py-1.5 text-center font-semibold">#</th>
              {columns.map((column) => (
                <th
                  key={column.id}
                  className="whitespace-nowrap border border-[#bdc3cc] px-2 py-1.5 font-semibold"
                  style={column.width ? { width: `${column.width}px` } : undefined}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row, index) => (
                <tr key={row.id} data-entry-row={row.id} className="bg-white">
                  <td className="border border-[#c7ccd4] px-1.5 py-1.5 text-center">
                    <input
                      type="checkbox"
                      aria-label={`Select entry ${index + 1}`}
                      disabled={isReadonly}
                      checked={selectedIds.includes(row.id)}
                      onChange={(event) =>
                        setSelectedIds((current) => (event.target.checked ? [...current, row.id] : current.filter((id) => id !== row.id)))
                      }
                    />
                  </td>
                  <td className="border border-[#c7ccd4] px-1.5 py-1.5 text-center">{index + 1}</td>
                  {columns.map((column) => {
                    const context: ModuleDataEntryCellContext = {
                      fieldId: `dv-${row.id}-${column.id}`,
                      fieldName: `disbursementVoucher.${row.id}.${column.id}`,
                      focusableTabIndex: 0,
                    };
                    return (
                      <td
                        key={column.id}
                        className="border border-[#c7ccd4] px-2 py-1 align-middle"
                        style={column.width ? { width: `${column.width}px` } : undefined}
                      >
                        {column.renderCell(row, index, context)}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + 2} className="border border-[#c7ccd4] px-4 py-6 text-center text-black">
                  No accounting entries. Add an item to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {remarks !== undefined ? (
        <div className="grid gap-4 border-t border-[#c7ccd4] bg-[#f7f8fa] p-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(20rem,1fr)] lg:items-stretch">
          <div className="grid min-w-0 grid-cols-[3rem_minmax(0,1fr)] items-start gap-3.5">
            <label htmlFor="disbursement-voucher-accounting-remarks" className="pt-1 text-[13px] font-medium text-black">
              Remarks
            </label>
            <div className="grid min-w-0">
              <textarea
                id="disbursement-voucher-accounting-remarks"
                value={remarks}
                readOnly={isReadonly}
                onChange={(event) => onRemarksChange?.(event.target.value)}
                className="min-h-20 w-full resize-y border border-[#aeb5bf] bg-white px-2 py-1.5 text-[13px] text-black placeholder:text-black outline-none transition focus:border-[#2865a8] focus:ring-2 focus:ring-[#2865a8]/15 read-only:bg-white"
              />
              {error ? <span className="pt-1 text-[12px] text-[#b42335]">{error}</span> : null}
            </div>
          </div>
          <div className="grid content-start">
            <AccountingSummaryRow label="Total Debit" value={debitTotal} />
            <AccountingSummaryRow label="Total Credit" value={creditTotal} />
            <AccountingSummaryRow label="Variance" value={variance} emphasized />
          </div>
        </div>
      ) : (
        <div className="grid gap-2 border-t border-[#c7ccd4] p-2 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center">
          <div className="text-[13px] text-black">
            {rows.length} {rows.length === 1 ? "row" : "rows"}
            {error ? <span className="ml-3 text-[#b42335]">{error}</span> : null}
          </div>
          {(
            summaryItems ?? [
              { label: "Total Debit", value: debitTotal },
              { label: "Total Credit", value: creditTotal },
              { label: "Variance", value: variance },
            ]
          ).map((item, index, items) => (
            <Summary key={item.label} label={item.label} value={item.value} emphasized={index === items.length - 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function AccountingSummaryRow({ label, value, emphasized = false }: { label: string; value: string; emphasized?: boolean }) {
  return (
    <div
      className={`grid min-h-7 grid-cols-[1.05fr_1fr] items-stretch border border-[#b9c1cb] text-[13px] font-semibold ${emphasized ? "bg-[#d7eafa]" : "bg-white"}`}
    >
      <span className="flex items-center px-2.5 py-1">{label}</span>
      <span
        className={`flex items-center justify-end border-l border-[#b9c1cb] px-2.5 py-1 text-right tabular-nums ${emphasized && value.startsWith("(") ? "text-[#b42335]" : "text-black"}`}
      >
        {value}
      </span>
    </div>
  );
}

function Summary({ label, value, emphasized = false }: { label: string; value: string; emphasized?: boolean }) {
  return (
    <div className="min-w-28 border border-[#b9c1cb] bg-white px-2 py-1">
      <div className="text-[10px] text-black">{label}</div>
      <div className={`text-right text-[13px] font-bold ${emphasized && value.startsWith("(") ? "text-[#b42335]" : "text-black"}`}>
        {value}
      </div>
    </div>
  );
}
