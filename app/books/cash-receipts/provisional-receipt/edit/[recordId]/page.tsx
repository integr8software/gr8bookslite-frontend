import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ProvisionalReceiptActionPage } from "@gr8books/frontend/products/books/ui/cash-receipts/provisional-receipt/form/ProvisionalReceiptActionPage";

const PageTitle = "Edit Provisional Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptProvisionalReceiptEditPage() {
  return <ProvisionalReceiptActionPage />;
}
