import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { OfficialReceiptActionPage } from "@/app/src/products/accounting/ui/cash-receipt/official-receipt/form/OfficialReceiptActionPage";

const PageTitle = "View Official Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptOfficialReceiptViewPage() {
  return <OfficialReceiptActionPage />;
}


