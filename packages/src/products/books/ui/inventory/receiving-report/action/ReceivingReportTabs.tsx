import { useMemo } from "react";
import { ModuleTabs, type ModuleTabItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import type { ReceivingReportActionTab } from "@gr8books/frontend/products/books/types/inventory/receiving-report/ReceivingReportTypes";

export function ReceivingReportTabs({
  activeTab,
  attachmentCount,
  onTabChange,
}: {
  activeTab: ReceivingReportActionTab;
  attachmentCount: number;
  onTabChange: (tab: ReceivingReportActionTab) => void;
}) {
  const tabs = useMemo<ModuleTabItem<ReceivingReportActionTab>[]>(
    () => [
      { id: "details", label: "Details" },
      { badge: attachmentCount, id: "attachments", label: "Attachments" },
    ],
    [attachmentCount],
  );

  return (
    <ModuleTabs
      activeTab={activeTab}
      ariaLabel="Receiving report sections"
      tabs={tabs}
      onTabChange={onTabChange}
    />
  );
}
