import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { JournalVoucherOverviewPage } from "@/app/src/products/accounting/ui/general-journal/journal-voucher/overview/JournalVoucherOverviewPage";

const PageTitle = "Journal Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalJournalVoucherPage() {
  return <JournalVoucherOverviewPage />;
}


