"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import {
  RecurringTransactionsAddHref,
  RecurringTransactionsDescription,
  RecurringTransactionsTitle,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";

export function RecurringTransactionsHeader({ onAddNew }: { onAddNew?: () => void }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-darknavy">
          {RecurringTransactionsTitle}
        </h1>
        <p className="mt-1 text-sm text-darknavy/60">{RecurringTransactionsDescription}</p>
      </div>

      <div className="flex items-center gap-2">
        {onAddNew ? (
          <button
            type="button"
            onClick={onAddNew}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>New Template</span>
          </button>
        ) : (
          <Link
            href={RecurringTransactionsAddHref}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>New Template</span>
          </Link>
        )}
      </div>
    </div>
  );
}
