import { RevolvingFundEntryTabs as RevolvingFundEntryTabsList } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import type { RevolvingFundEntryTab } from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import { ModuleEntryTabs } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleEntryTabs";

type RevolvingFundEntryTabsProps = {
  activeTab: RevolvingFundEntryTab;
  onTabChange: (tab: RevolvingFundEntryTab) => void;
};

export const RevolvingFundAccountingEntryView: RevolvingFundEntryTab = "accounting";
export const RevolvingFundItemEntryView: RevolvingFundEntryTab = "items";

export function RevolvingFundEntryTabs({ activeTab, onTabChange }: RevolvingFundEntryTabsProps) {
  return (
    <ModuleEntryTabs
      activeTab={activeTab}
      onTabChange={onTabChange}
      tabs={RevolvingFundEntryTabsList}
      ariaLabel="Revolving fund entry sections"
    />
  );
}
