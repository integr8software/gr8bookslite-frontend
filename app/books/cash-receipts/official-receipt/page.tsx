import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { OfficialReceiptListPage } from "@gr8books/frontend/products/books/ui/cash-receipts/official-receipt/overview/OfficialReceiptListPage";

const PageTitle = "Official Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptOfficialReceiptPage() {
  return <OfficialReceiptListPage />;
}


