import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { AcknowledgementReceiptListPage } from "@/app/src/products/accounting/ui/cash-receipt/acknowledgement-receipt/overview/AcknowledgementReceiptListPage";

const PageTitle = "Acknowledgement Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptAcknowledgementReceiptPage() {
  return <AcknowledgementReceiptListPage />;
}


