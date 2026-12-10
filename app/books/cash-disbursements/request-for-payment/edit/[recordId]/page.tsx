import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { RequestForPaymentActionPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/request-for-payment/action/RequestForPaymentActionPage";

const PageTitle = "Edit Request for Payment";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementRequestForPaymentEditPage() {
  return <RequestForPaymentActionPage mode="edit" />;
}
