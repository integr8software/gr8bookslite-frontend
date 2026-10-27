import { Copy, FileSpreadsheet, FileText, Plus, Trash2 } from "lucide-react";
import {
  DefaultParticularAccountOptions,
  EwtCodeOptions,
  ResponsibilityCenterOptions,
  VatTypeOptions,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import type { RecurringTransactionEntryLine } from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

type RecurringTransactionsDefaultEntriesCardProps = {
  entries: RecurringTransactionEntryLine[];
  currency: string;
  handleAddLine: () => void;
  handleDuplicateLine: (id: string) => void;
  handleRemoveLine: (id: string) => void;
  handleUpdateLine: (id: string, field: keyof RecurringTransactionEntryLine, value: string | number) => void;
};

export function RecurringTransactionsDefaultEntriesCard({
  entries,
  currency,
  handleAddLine,
  handleDuplicateLine,
  handleRemoveLine,
  handleUpdateLine,
}: RecurringTransactionsDefaultEntriesCardProps) {
  return (
    <div className="rounded-md border border-darknavy/10 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-darknavy/10 pb-4">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-bold text-darknavy">Default Entries</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-md border border-darknavy/15 bg-white px-3 py-1.5 text-xs font-semibold text-darknavy hover:bg-darknavy/5"
          >
            <FileText className="h-3.5 w-3.5 text-darknavy/60" />
            <span>Import from Template</span>
          </button>
          <button
            type="button"
            onClick={handleAddLine}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Line</span>
          </button>
        </div>
      </div>

      {/* Entries Table */}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[950px] text-left text-xs">
          <thead>
            <tr className="border-b border-darknavy/10 text-[11px] font-semibold text-darknavy/60">
              <th className="pb-3 pr-2 w-8">#</th>
              <th className="pb-3 pr-3 min-w-[200px]">Particulars / Item / Account</th>
              <th className="pb-3 pr-3 min-w-[140px]">Account Title / Expense Type</th>
              <th className="pb-3 pr-3 w-16">Qty</th>
              <th className="pb-3 pr-3 w-28">Unit Price</th>
              <th className="pb-3 pr-3 w-28">Amount</th>
              <th className="pb-3 pr-3 w-32">VAT Type</th>
              <th className="pb-3 pr-3 w-32">EWT Code</th>
              <th className="pb-3 pr-3 min-w-[170px]">Responsibility Center</th>
              <th className="pb-3 w-16 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-darknavy/5 font-medium text-darknavy">
            {entries.map((line, index) => (
              <tr key={line.id} className="hover:bg-darknavy/[0.01]">
                {/* # */}
                <td className="py-2.5 pr-2 text-darknavy/50">{index + 1}</td>

                {/* Particulars / Item / Account */}
                <td className="py-2.5 pr-3">
                  <select
                    value={line.accountCode}
                    onChange={(e) => {
                      const val = e.target.value;
                      const matched = DefaultParticularAccountOptions.find(
                        (opt) => opt.value === val,
                      );
                      handleUpdateLine(line.id, "accountCode", val);
                      if (matched) {
                        handleUpdateLine(line.id, "accountTitle", matched.title);
                      }
                    }}
                    className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                  >
                    {DefaultParticularAccountOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>

                {/* Account Title */}
                <td className="py-2.5 pr-3 text-darknavy/80">{line.accountTitle}</td>

                {/* Qty */}
                <td className="py-2.5 pr-3">
                  <input
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(e) =>
                      handleUpdateLine(line.id, "quantity", Number(e.target.value))
                    }
                    className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                  />
                </td>

                {/* Unit Price */}
                <td className="py-2.5 pr-3">
                  <input
                    type="number"
                    step="0.01"
                    value={line.unitPrice}
                    onChange={(e) =>
                      handleUpdateLine(line.id, "unitPrice", Number(e.target.value))
                    }
                    className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                  />
                </td>

                {/* Amount */}
                <td className="py-2.5 pr-3 font-semibold text-darknavy">
                  {formatCurrency(line.amount, currency)}
                </td>

                {/* VAT Type */}
                <td className="py-2.5 pr-3">
                  <select
                    value={line.vatType}
                    onChange={(e) => handleUpdateLine(line.id, "vatType", e.target.value)}
                    className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                  >
                    {VatTypeOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>

                {/* EWT Code */}
                <td className="py-2.5 pr-3">
                  <select
                    value={line.ewtCode}
                    onChange={(e) => handleUpdateLine(line.id, "ewtCode", e.target.value)}
                    className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                  >
                    {EwtCodeOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>

                {/* Responsibility Center */}
                <td className="py-2.5 pr-3">
                  <select
                    value={line.responsibilityCenter}
                    onChange={(e) =>
                      handleUpdateLine(line.id, "responsibilityCenter", e.target.value)
                    }
                    className="h-9 w-full rounded-md border border-darknavy/15 bg-white px-2 text-xs font-medium text-darknavy outline-none focus:border-blue-500"
                  >
                    {ResponsibilityCenterOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>

                {/* Actions */}
                <td className="py-2.5 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      title="Duplicate row"
                      onClick={() => handleDuplicateLine(line.id)}
                      className="p-1 text-darknavy/50 hover:text-darknavy"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Delete row"
                      onClick={() => handleRemoveLine(line.id)}
                      className="p-1 text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
