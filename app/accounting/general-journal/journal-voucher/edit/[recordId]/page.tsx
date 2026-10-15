import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { JournalVoucherActionPage } from "@/app/src/products/accounting/ui/general-journal/journal-voucher/action/JournalVoucherActionPage";

const PageTitle = "Edit Journal Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalJournalVoucherEditPage() {
  return <JournalVoucherActionPage />;
}


