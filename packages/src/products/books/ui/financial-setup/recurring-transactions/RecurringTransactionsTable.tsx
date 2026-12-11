"use client";

import { useState } from "react";
import { Check, Copy, Edit2, MoreVertical, Trash2 } from "lucide-react";
import Link from "next/link";
import { RecurringTransactionStatuses, RecurringTransactionsEditHref, RecurringTransactionsViewHref } from "@gr8books/frontend/products/books/constants/financial-setup/recurring-transactions/RecurringTransactionsConstants";
import type { RecurringTransactionTemplate } from "@gr8books/frontend/products/books/types/financial-setup/recurring-transactions/RecurringTransactionsTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

interface RecurringTransactionsTableProps {
  templates: RecurringTransactionTemplate[];
  selectedTemplateId: string;
  selectedIds: Set<string>;
  onSelectPreview: (template: RecurringTransactionTemplate) => void;
  onToggleSelectRow: (id: string) => void;
  onToggleSelectAll: () => void;
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  rowsPerPage: number;
  onRowsPerPageChange: (val: number) => void;
  currentPage: number;
  onPageChange: (val: number) => void;
}

export function RecurringTransactionsTable({
  templates,
  selectedTemplateId,
  selectedIds,
  onSelectPreview,
  onToggleSelectRow,
  onToggleSelectAll,
  onEdit,
  onDuplicate,
  onToggleStatus,
  onDelete,
  rowsPerPage,
  onRowsPerPageChange,
  currentPage,
  onPageChange,
}: RecurringTransactionsTableProps) {
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: "name" | "nextRun" | "amount"; direction: 1 | -1 }>({ key: "name", direction: 1 });
  const changeSort = (key: typeof sort.key) => setSort((current) => ({ key, direction: current.key === key && current.direction === 1 ? -1 : 1 }));

  const selectedInView = templates.filter((template) => selectedIds.has(template.id)).length;
  const isAllSelected = templates.length > 0 && selectedInView === templates.length;
  const isIndeterminate = selectedInView > 0 && selectedInView < templates.length;

  const totalEntries = templates.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalEntries);
  const currentItems = [...templates].sort((a, b) => {
    if (sort.key === "name") return a.templateName.localeCompare(b.templateName) * sort.direction;
    if (sort.key === "amount") return (a.amount - b.amount) * sort.direction;
    const first = Date.parse(a.nextRunDate);
    const second = Date.parse(b.nextRunDate);
    return ((Number.isNaN(first) ? Number.MAX_SAFE_INTEGER : first) - (Number.isNaN(second) ? Number.MAX_SAFE_INTEGER : second)) * sort.direction;
  }).slice(startIndex, endIndex);

  return (
    <div className="w-full min-w-0 max-w-full overflow-hidden border-t border-darknavy/10 bg-white">
      <div className="w-full min-w-0 overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-track]:bg-transparent">
        <table className="w-full min-w-[1100px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-darknavy/10 bg-slate-50/60 text-xs font-semibold text-darknavy/70">
              <th className="w-10 px-2 py-2">
                <input
                  type="checkbox"
                  aria-label="Select all visible templates"
                  checked={isAllSelected}
                  ref={(input) => {
                    if (input) {
                      input.indeterminate = isIndeterminate;
                    }
                  }}
                  onChange={onToggleSelectAll}
                  className="h-4 w-4 rounded border-darknavy/20 text-blue-600 focus:ring-blue-500"
                />
              </th>
              <th className="px-2 py-2"><button type="button" onClick={() => changeSort("name")}>Template Name â†•</button></th>
              <th className="px-2 py-2">Transaction Type</th>
              <th className="px-2 py-2">Party</th>
              <th className="px-2 py-2">Frequency</th>
              <th className="px-2 py-2"><button type="button" onClick={() => changeSort("nextRun")}>Next Run â†•</button></th>
              <th className="px-2 py-2">Generation Mode</th>
              <th className="px-2 py-2"><button type="button" onClick={() => changeSort("amount")}>Amount â†•</button></th>
              <th className="px-2 py-2">Status</th>
              <th className="px-2 py-2">Last Generated</th>
              <th className="w-24 px-2 py-2 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-darknavy/5 font-medium text-darknavy">
            {currentItems.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-12 text-center text-sm text-darknavy/50">
                  No recurring transaction templates match your criteria.
                </td>
              </tr>
            ) : (
              currentItems.map((item) => {
                const isSelected = selectedTemplateId === item.id;
                const isChecked = selectedIds.has(item.id);

                return (
                  <tr
                    key={item.id}
                    tabIndex={0}
                    aria-selected={isSelected}
                    onClick={() => onSelectPreview(item)}
                    onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onSelectPreview(item); } }}
                    className={`cursor-pointer transition hover:bg-sky-50/30 ${
                      isSelected ? "bg-sky-50/50" : "bg-white"
                    }`}
                  >
                    {/* Checkbox */}
                    <td
                      className="px-2 py-2"
                  onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        aria-label={`Select ${item.templateName}`}
                        checked={isChecked}
                        onChange={() => onToggleSelectRow(item.id)}
                        className="h-4 w-4 rounded border-darknavy/20 text-blue-600 focus:ring-blue-500"
                      />
                    </td>

                    {/* Template Name */}
                    <td className="px-2 py-2 font-semibold text-blue-600 hover:underline">
                      <Link
                        href={RecurringTransactionsViewHref(item.id)}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {item.templateName}
                      </Link>
                    </td>

                    {/* Transaction Type */}
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center rounded bg-sky-100 px-1.5 py-0.5 text-[11px] font-bold text-sky-800">
                          {item.typeCode}
                        </span>
                        <span className="text-darknavy/80">{item.transactionType}</span>
                      </div>
                    </td>

                    {/* Party */}
                    <td className="px-2 py-2 text-darknavy/80">{item.party}</td>

                    {/* Frequency */}
                    <td className="px-2 py-2">
                      <div>
                        <div className="font-semibold text-darknavy">{item.frequency}</div>
                        <div className="text-[11px] text-darknavy/50">Day {item.dayOfMonth}</div>
                      </div>
                    </td>

                    {/* Next Run */}
                    <td className="px-2 py-2 text-darknavy/80">{item.nextRunDate}</td>

                    {/* Generation Mode */}
                    <td className="px-2 py-2">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                          item.generationMode === "Automatic"
                            ? "bg-[#e0f2fe] text-[#0284c7]"
                            : item.generationMode === "Manual"
                              ? "bg-[#f3e8ff] text-[#9333ea]"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {item.generationMode}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="px-2 py-2 font-semibold text-darknavy">
                      {formatCurrency(item.amount, item.currency)}
                    </td>

                    {/* Status */}
                    <td className="px-2 py-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.status === RecurringTransactionStatuses.Active
                            ? "bg-[#dcfce7] text-[#16a34a]"
                            : item.status === RecurringTransactionStatuses.Paused
                              ? "bg-[#ffe4e6] text-[#e11d48]"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            item.status === RecurringTransactionStatuses.Active
                              ? "bg-emerald-500"
                              : item.status === RecurringTransactionStatuses.Paused
                                ? "bg-rose-500"
                                : "bg-slate-400"
                          }`}
                        />
                        {item.status}
                      </span>
                    </td>

                    {/* Last Generated */}
                    <td className="px-2 py-2">
                      <div>
                        <div className="text-darknavy">{item.lastGeneratedDate || "â€”"}</div>
                        {item.lastGeneratedStatus ? (
                          <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                            <span>{item.lastGeneratedStatus}</span>
                          </div>
                        ) : null}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-2 py-2" onClick={(e) => e.stopPropagation()}>
                      <div className="relative flex items-center justify-center gap-1.5 text-darknavy/40">
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => onEdit(item.id)}
                          className="rounded p-1 transition hover:bg-darknavy/5 hover:text-darknavy"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Duplicate"
                          onClick={() => onDuplicate(item.id)}
                          className="rounded p-1 transition hover:bg-darknavy/5 hover:text-darknavy"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          title="More options"
                          onClick={() =>
                            setActiveMenuId(activeMenuId === item.id ? null : item.id)
                          }
                          className="rounded p-1 transition hover:bg-darknavy/5 hover:text-darknavy"
                        >
                          <MoreVertical className="h-3.5 w-3.5" />
                        </button>

                        {/* Dropdown menu */}
                        {activeMenuId === item.id ? (
                          <div className="absolute right-0 top-8 z-20 w-44 rounded-md border border-darknavy/10 bg-white py-1 shadow-lg">
                            {(item.status === RecurringTransactionStatuses.Active || item.status === RecurringTransactionStatuses.Paused) && <button
                              type="button"
                              onClick={() => {
                                onToggleStatus(item.id);
                                setActiveMenuId(null);
                              }}
                              className="flex w-full items-center px-3 py-1.5 text-xs text-darknavy hover:bg-darknavy/5"
                            >
                              {item.status === RecurringTransactionStatuses.Active ? "Pause Template" : "Resume Template"}
                            </button>
                            }
                            <button
                              type="button"
                              onClick={() => {
                                onDelete(item.id);
                                setActiveMenuId(null);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-darknavy/10 bg-white px-4 py-2 sm:flex-row text-xs text-darknavy/60">
        <div>
          Showing {totalEntries === 0 ? 0 : startIndex + 1} to {endIndex} of {totalEntries} entries
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => onRowsPerPageChange(Number(e.target.value))}
              className="h-7 rounded-md border border-darknavy/15 bg-white px-2 text-xs font-semibold text-darknavy outline-none"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="flex h-6 w-6 items-center justify-center rounded-md border border-darknavy/15 bg-white font-bold text-darknavy/60 hover:bg-darknavy/5 disabled:opacity-30"
            >
              â€¹
            </button>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-xs font-bold text-white shadow-sm">
              {currentPage}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              className="flex h-6 w-6 items-center justify-center rounded-md border border-darknavy/15 bg-white font-bold text-darknavy/60 hover:bg-darknavy/5 disabled:opacity-30"
            >
              â€º
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
