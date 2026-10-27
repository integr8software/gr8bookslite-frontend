"use client";

import type { RecurringTransactionsTab } from "@gr8books/frontend/products/books/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";
import { ModuleTabs, type ModuleTabItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";

interface RecurringTransactionsTabsProps {
  activeTab: RecurringTransactionsTab;
  onTabChange: (tab: RecurringTransactionsTab) => void;
}

const tabs: readonly ModuleTabItem<RecurringTransactionsTab>[] = [
  { id: "templates", label: "Recurring Templates" },
  { id: "scheduled", label: "Scheduled Transactions" },
  { id: "generated", label: "Generated Transactions" },
  { id: "exceptions", label: "Exceptions & Alerts" },
];

export function RecurringTransactionsTabs({ activeTab, onTabChange }: RecurringTransactionsTabsProps) {
  return (
    <div className="w-full min-w-0 border-b border-darknavy/10 bg-white px-3">
      <ModuleTabs
        activeTab={activeTab}
        ariaLabel="Recurring transactions navigation tabs"
        onTabChange={onTabChange}
        tabs={tabs}
        variant="underline"
      />
    </div>
  );
}
