import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { JournalVoucherActionPage } from "@/app/src/ui/modules/general-journal/journal-voucher/action/JournalVoucherActionPage";

const PageTitle = "View Journal Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalJournalVoucherViewPage() {
  return <JournalVoucherActionPage />;
}


