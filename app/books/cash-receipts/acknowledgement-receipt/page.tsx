import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { AcknowledgementReceiptListPage } from "@gr8books/frontend/products/books/ui/cash-receipts/acknowledgement-receipt/overview/AcknowledgementReceiptListPage";

const PageTitle = "Acknowledgement Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptAcknowledgementReceiptPage() {
  return <AcknowledgementReceiptListPage />;
}


