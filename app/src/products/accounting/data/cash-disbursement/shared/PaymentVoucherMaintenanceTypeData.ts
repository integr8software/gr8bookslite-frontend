import type { ModuleChartAccount } from "@/app/src/shared/data/accounts/ModuleChartAccountsData";
import type { JournalVoucherMaintenanceType } from "@/app/src/products/accounting/types/general-journal/journal-voucher/JournalVoucherTypes";

export function createPaymentVoucherMaintenanceTypeAccountOptions(options: JournalVoucherMaintenanceType[]): ModuleChartAccount[] {
  return options.map((option) => ({
    accountCategory: option.source,
    accountName: option.name,
    accountNumber: option.accountCode,
    accountType: option.source,
    accountTitle: option.accountTitle,
    description: option.accountTitle.toLowerCase() !== option.name.toLowerCase() ? option.accountTitle : "",
    id: option.accountId,
    maintenanceTypeId: option.source === "SERVICE" ? undefined : option.id,
    normalBalance: option.source === "DISBURSEMENT" ? "Debit" : "Credit",
    statementGroup: "Income Statement",
    statementSection: option.source,
    status: "Active",
  }));
}
