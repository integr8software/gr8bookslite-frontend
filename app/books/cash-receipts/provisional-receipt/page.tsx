import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ProvisionalReceiptListPage } from "@gr8books/frontend/products/books/ui/cash-receipts/provisional-receipt/overview/ProvisionalReceiptListPage";

const PageTitle = "Provisional Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptProvisionalReceiptPage() {
  return <ProvisionalReceiptListPage />;
}
