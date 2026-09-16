import {
  RevolvingFundReplenishmentAccountingEntryView,
  RevolvingFundReplenishmentEntryTabs as RevolvingFundReplenishmentEntryTabsList,
  RevolvingFundReplenishmentSummaryEntryView,
  RevolvingFundReplenishmentVoucherEntryView,
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type { RevolvingFundReplenishmentEntryTabsProps } from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { ModuleEntryTabs } from "@/app/src/ui/shared/module/module-data-entry/ModuleEntryTabs";

export {
  RevolvingFundReplenishmentAccountingEntryView,
  RevolvingFundReplenishmentSummaryEntryView,
  RevolvingFundReplenishmentVoucherEntryView,
};

export function RevolvingFundReplenishmentEntryTabs({
  activeTab,
  onTabChange,
}: RevolvingFundReplenishmentEntryTabsProps) {
  return (
    <ModuleEntryTabs
      activeTab={activeTab}
      onTabChange={onTabChange}
      tabs={RevolvingFundReplenishmentEntryTabsList}
      ariaLabel="Revolving fund replenishment entry sections"
    />
  );
}
