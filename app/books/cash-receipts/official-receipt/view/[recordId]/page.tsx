import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { OfficialReceiptActionPage } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/form/OfficialReceiptActionPage";

const PageTitle = "View Official Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptOfficialReceiptViewPage() {
  return <OfficialReceiptActionPage />;
}


