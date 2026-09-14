import {
  PettyCashReplenishmentAccountingEntryView,
  PettyCashReplenishmentEntryTabs as PettyCashReplenishmentEntryTabsList,
  PettyCashReplenishmentVoucherEntryView,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import type { PettyCashReplenishmentEntryTabsProps } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { ModuleEntryTabs } from "@/app/src/ui/shared/module/module-data-entry/ModuleEntryTabs";

export { PettyCashReplenishmentAccountingEntryView, PettyCashReplenishmentVoucherEntryView };

export function PettyCashReplenishmentEntryTabs({
  activeTab,
  onTabChange,
}: PettyCashReplenishmentEntryTabsProps) {
  return (
    <ModuleEntryTabs
      activeTab={activeTab}
      onTabChange={onTabChange}
      tabs={PettyCashReplenishmentEntryTabsList}
      ariaLabel="Petty cash replenishment entry sections"
    />
  );
}
