import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { AcknowledgementReceiptActionPage } from "@gr8books/frontend/products/books/ui/cash-receipts/acknowledgement-receipt/form/AcknowledgementReceiptActionPage";

const PageTitle = "Edit Acknowledgement Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptAcknowledgementReceiptEditPage() {
  return <AcknowledgementReceiptActionPage />;
}


