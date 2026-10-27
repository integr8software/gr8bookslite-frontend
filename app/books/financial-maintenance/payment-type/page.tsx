import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PaymentTypeListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/payment-type/PaymentTypeListPage";

const PageTitle = "Payment Type";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceFinancialManagementPaymentTypePage() {
  return <PaymentTypeListPage />;
}
