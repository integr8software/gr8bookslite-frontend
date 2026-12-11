import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { RequestForPaymentOverviewPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/request-for-payment/overview/RequestForPaymentOverviewPage";

const PageTitle = "Request for Payment";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementRequestForPaymentPage() {
  return <RequestForPaymentOverviewPage />;
}
