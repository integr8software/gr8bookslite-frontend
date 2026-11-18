"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
  RecurringTransactionsAddHref,
  RecurringTransactionsDescription,
  RecurringTransactionsTitle,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/recurring-transactions/RecurringTransactionsConstants";

export function RecurringTransactionsHeader({ onAddNew }: { onAddNew?: () => void }) {
  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={RecurringTransactionsTitle}
      description={RecurringTransactionsDescription}
      eyebrow="Accounting / Transactions"
      actions={onAddNew ? (
          <button
            type="button"
            onClick={onAddNew}
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>New Template</span>
          </button>
        ) : (
          <Link
            href={RecurringTransactionsAddHref}
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>New Template</span>
          </Link>
        )}
    />
  );
}
