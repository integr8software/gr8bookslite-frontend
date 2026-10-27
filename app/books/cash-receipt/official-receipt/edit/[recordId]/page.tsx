import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { OfficialReceiptActionPage } from "@gr8books/frontend/products/books/ui/cash-receipt/official-receipt/form/OfficialReceiptActionPage";

const PageTitle = "Edit Official Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptOfficialReceiptEditPage() {
  return <OfficialReceiptActionPage />;
}


