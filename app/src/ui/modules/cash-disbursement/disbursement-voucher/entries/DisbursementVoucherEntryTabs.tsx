import type { DisbursementEntryView } from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import { DisbursementVoucherExpenseEntryView } from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import { moduleAccentClassNames } from "@/app/src/ui/shared/module/module-table/utils";

type DisbursementVoucherEntryTabsProps = {
  activeTab: DisbursementEntryView;
  onTabChange: (tab: DisbursementEntryView) => void;
};

export const DisbursementVoucherAccountingEntryView: DisbursementEntryView = "accounting";

export const DisbursementVoucherEntryTabsList = [
  { id: DisbursementVoucherExpenseEntryView, label: "Disbursement Details" },
  { id: DisbursementVoucherAccountingEntryView, label: "Accounting Entries" },
] as const;

export function DisbursementVoucherEntryTabs({ activeTab, onTabChange }: DisbursementVoucherEntryTabsProps) {
  return (
    <div className={`inline-flex p-1 shadow-sm`} role="tablist" aria-label="Disbursement voucher line entry sections">
      {DisbursementVoucherEntryTabsList.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`h-8 border border-[#c7ccd4] px-3 text-sm font-semibold shadow-sm transition ${activeTab === tab.id ? `${moduleAccentClassNames.navigationActiveBackground} text-black shadow-md ring-1 ring-[rgb(var(--skyblue-rgb)/0.25)]` : "bg-white text-black hover:bg-white/80"}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
