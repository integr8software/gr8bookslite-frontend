import { RevolvingFundEntryTabs as RevolvingFundEntryTabsList } from "@/app/src/products/accounting/constants/cash-disbursement/revolving-fund/RevolvingFundConstants";
import type { RevolvingFundEntryTab } from "@/app/src/products/accounting/types/cash-disbursement/revolving-fund/RevolvingFundTypes";
import { ModuleEntryTabs } from "@/app/src/products/accounting/ui/editable-entry-tables/ModuleEntryTabs";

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
