"use client";

import { Edit2 } from "lucide-react";
import Link from "next/link";
import { RecurringTransactionsEditHref } from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";
import type { RecurringTransactionTemplate } from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

interface RecurringTransactionsPreviewCardProps {
  template: RecurringTransactionTemplate | null;
  onEdit?: (id: string) => void;
}

function formatPhpAmount(amount: number): string {
  return `PHP ${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function RecurringTransactionsPreviewCard({
  template,
  onEdit,
}: RecurringTransactionsPreviewCardProps) {
  if (!template) {
    return (
      <div className="flex h-full min-h-[260px] items-center justify-center rounded-md border border-darknavy/10 bg-white p-6 text-sm text-darknavy/50 shadow-sm">
        Select a template from the list to preview details.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-md border border-darknavy/10 bg-white p-4 shadow-xs">
      <div>
        {/* Header */}
        <div className="flex h-9 items-center justify-between border-b border-darknavy/10 pb-2">
          <h2 className="text-sm font-bold text-darknavy">Template Preview</h2>
          {onEdit ? (
            <button
              type="button"
              onClick={() => onEdit(template.id)}
              className="inline-flex items-center gap-1.5 rounded-md border border-darknavy/15 bg-white px-2.5 py-1 text-xs font-semibold text-darknavy hover:bg-darknavy/5 shadow-2xs"
            >
              <Edit2 className="h-3 w-3 text-blue-600" />
              <span>Edit Template</span>
            </button>
          ) : (
            <Link
              href={RecurringTransactionsEditHref(template.id)}
              className="inline-flex items-center gap-1.5 rounded-md border border-darknavy/15 bg-white px-2.5 py-1 text-xs font-semibold text-darknavy hover:bg-darknavy/5 shadow-2xs"
            >
              <Edit2 className="h-3 w-3 text-blue-600" />
              <span>Edit Template</span>
            </Link>
          )}
        </div>

        {/* Template Title & Status Badge */}
        <div className="mt-2.5 flex items-center gap-2">
          <h3 className="text-sm font-bold text-darknavy">{template.templateName}</h3>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.2 text-[11px] font-semibold ${
              template.status === "Active"
                ? "bg-[#dcfce7] text-[#16a34a]"
                : template.status === "Paused"
                  ? "bg-[#ffe4e6] text-[#e11d48]"
                  : "bg-slate-100 text-slate-700"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                template.status === "Active"
                  ? "bg-emerald-500"
                  : template.status === "Paused"
                    ? "bg-rose-500"
                    : "bg-slate-400"
              }`}
            />
            {template.status}
          </span>
        </div>

        {/* 2-column key-value grid matching screenshot columns */}
        <div className="mt-2.5 grid grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2 text-xs">
          {/* Row 1 */}
          <div>
            <span className="text-darknavy/50 font-medium">Transaction Type</span>
            <p className="mt-0.5 font-semibold text-darknavy">
              {template.transactionType} ({template.typeCode})
            </p>
          </div>
          <div>
            <span className="text-darknavy/50 font-medium">Frequency</span>
            <p className="mt-0.5 font-semibold text-darknavy">{template.frequencyDetail}</p>
          </div>

          {/* Row 2 */}
          <div>
            <span className="text-darknavy/50 font-medium">Party</span>
            <p className="mt-0.5 font-semibold text-darknavy">{template.party}</p>
          </div>
          <div>
            <span className="text-darknavy/50 font-medium">Generation Mode</span>
            <p className="mt-0.5 font-semibold text-darknavy">{template.generationMode}</p>
          </div>

          {/* Row 3 */}
          <div>
            <span className="text-darknavy/50 font-medium">Amount</span>
            <p className="mt-0.5 font-bold text-darknavy">
              {formatPhpAmount(template.amount)}
            </p>
          </div>
          <div>
            <span className="text-darknavy/50 font-medium">Default Account</span>
            <p className="mt-0.5 font-semibold text-darknavy">{template.defaultAccount}</p>
          </div>

          {/* Row 4 */}
          <div>
            <span className="text-darknavy/50 font-medium">Description</span>
            <p className="mt-0.5 font-medium text-darknavy">{template.referenceDescription}</p>
          </div>
          <div>
            <span className="text-darknavy/50 font-medium">Remarks</span>
            <p className="mt-0.5 font-medium text-darknavy">{template.remarks || "Auto-generated from recurring template"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
