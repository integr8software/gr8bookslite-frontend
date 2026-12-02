import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PaymentAndCheckReleaseListPage } from "@gr8books/frontend/products/books/ui/cash-disbursement/payment-and-check-release/PaymentAndCheckReleaseListPage";

const PageTitle = "Payment / Check Release";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPaymentAndCheckReleasePage() {
  return <PaymentAndCheckReleaseListPage />;
}
