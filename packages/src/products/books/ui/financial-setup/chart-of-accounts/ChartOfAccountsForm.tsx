"use client";

import type { ChartOfAccountsFormProps } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";
import { ChartOfAccountsAccountFields } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsAccountFields";

export function ChartOfAccountsForm(props: ChartOfAccountsFormProps) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-5 pt-5">
        <ChartOfAccountsAccountFields {...props} />
      </div>
    </div>
  );
}
