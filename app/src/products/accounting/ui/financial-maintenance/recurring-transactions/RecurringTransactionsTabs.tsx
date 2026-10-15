"use client";

import type { RecurringTransactionsTab } from "@/app/src/products/accounting/types/financial-maintenance/recurring-transactions/RecurringTransactionsTypes";

interface RecurringTransactionsTabsProps {
  activeTab: RecurringTransactionsTab;
  onTabChange: (tab: RecurringTransactionsTab) => void;
}

const TABS: { id: RecurringTransactionsTab; label: string }[] = [
  { id: "templates", label: "Recurring Templates" },
  { id: "scheduled", label: "Scheduled Transactions" },
  { id: "generated", label: "Generated Transactions" },
  { id: "exceptions", label: "Exceptions & Alerts" },
];

export function RecurringTransactionsTabs({
  activeTab,
  onTabChange,
}: RecurringTransactionsTabsProps) {
  return (
    <div className="w-full min-w-0 max-w-full rounded-md border border-slate-200 bg-white shadow-xs overflow-hidden">
      <nav
        className="flex w-full min-w-0 items-center overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Tabs"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative flex shrink-0 items-center justify-center px-4 pt-3 pb-2.5 sm:px-5 sm:pt-3 sm:pb-2.5 text-xs sm:text-sm whitespace-nowrap transition-colors ${
                isActive
                  ? "font-semibold text-blue-600 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-blue-600"
                  : "font-medium text-slate-600 hover:text-darknavy"
              }`}
            >
              <span
                className="inline-flex flex-col items-center justify-center before:block before:h-0 before:font-semibold before:invisible before:overflow-hidden before:content-[attr(data-text)]"
                data-text={tab.label}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
